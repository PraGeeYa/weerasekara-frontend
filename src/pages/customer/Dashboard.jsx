import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Empty, Notice, OrderTimeline, StatusBadge } from '../../components/ui';
import { errorMessage, formatDate, formatRs, orderRef } from '../../utils/format';
import { ArrowRight, FileText, MessageCircle, Package, RotateCcw } from 'lucide-react';

const ACTIVE = ['Pending', 'Confirmed', 'Awaiting Payment', 'Processing', 'Ready for Dispatch', 'Out for Delivery', 'Manufacturing', 'Loaded to Truck'];

const Dashboard = () => {
  const [orders, setOrders] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/orders/my'), api.get('/quotations/my')])
      .then(([o, q]) => {
        setOrders(o.data);
        setQuotes(q.data);
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const active = orders.filter((o) => ACTIVE.includes(o.orderStatus));
  const latest = active[0] || orders[0];
  const waitingQuotes = quotes.filter((q) => q.status === 'Quoted').length;

  const stats = [
    { label: 'Total orders', value: orders.length },
    { label: 'Active orders', value: active.length },
    { label: 'Quotations', value: quotes.length },
  ];

  if (loading) return <p className="text-slate-500">Loading your dashboard…</p>;

  return (
    <div className="space-y-6">
      {error && <Notice type="error">{error}</Notice>}
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <p className="font-heading text-4xl font-black text-slate-900">{String(s.value).padStart(2, '0')}</p>
            <p className="text-sm text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      {waitingQuotes > 0 && (
        <Notice type="warn">
          You have {waitingQuotes} quotation{waitingQuotes > 1 ? 's' : ''} waiting for your answer. <Link to="/account/quotations" className="font-bold underline">Review now</Link>
        </Notice>
      )}

      {latest ? (
        <div className="card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-slate-500">Track your latest order</p>
              <p className="font-heading text-xl font-bold text-slate-900">{orderRef(latest)}</p>
              <p className="text-sm text-slate-500">
                {latest.items.map((i) => `${i.quantity} × ${i.name || 'item'}`).join(', ')} · {formatDate(latest.createdAt)}
              </p>
            </div>
            <StatusBadge status={latest.orderStatus} />
          </div>
          <OrderTimeline status={latest.orderStatus} pickup={latest.deliveryType === 'Factory Pickup'} />
          <Link to={`/account/orders/${latest._id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-gold-dark">View order details <ArrowRight className="h-4 w-4" /></Link>
        </div>
      ) : (
        <Empty icon={Package} title="No orders yet">
          <Link to="/products" className="btn-gold mt-4">Start shopping</Link>
        </Empty>
      )}

      <div>
        <h2 className="font-heading text-lg font-bold text-slate-900">Quick access</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { to: '/account/orders', label: 'Order history', icon: Package },
            { to: '/products', label: 'Reorder products', icon: RotateCcw },
            { to: '/quote', label: 'Request quotation', icon: FileText },
            { to: '/contact', label: 'Contact support', icon: MessageCircle },
          ].map((q) => (
            <Link key={q.label} to={q.to} className="group card card-hover p-4 flex items-center gap-3">
              <span className="icon-tile !h-10 !w-10 transition group-hover:bg-gold group-hover:text-charcoal"><q.icon className="h-5 w-5" /></span>
              <span className="text-sm font-semibold text-slate-900">{q.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {orders.length > 0 && (
        <p className="text-sm text-slate-500">Total spent so far: <b className="text-slate-900">{formatRs(orders.filter((o) => o.orderStatus !== 'Cancelled').reduce((s, o) => s + o.totalAmount, 0))}</b></p>
      )}
    </div>
  );
};

export default Dashboard;
