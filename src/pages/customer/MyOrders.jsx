import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Empty, Notice, StatusBadge } from '../../components/ui';
import { errorMessage, formatDate, formatRs, orderRef } from '../../utils/format';
import { ArrowRight, Package } from 'lucide-react';

const MyOrders = () => {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/orders/my').then((r) => setOrders(r.data)).catch((err) => {
      setError(errorMessage(err));
      setOrders([]);
    });
  }, []);

  if (!orders) return <p className="text-slate-500">Loading orders…</p>;

  return (
    <div className="space-y-4">
      <h2 className="font-heading text-2xl font-bold text-slate-900">My orders</h2>
      {error && <Notice type="error">{error}</Notice>}
      {orders.length === 0 ? (
        <Empty icon={Package} title="You haven't placed any orders yet">
          <Link to="/products" className="btn-gold mt-4">Browse products</Link>
        </Empty>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="p-4">Order</th>
                <th className="p-4">Date</th>
                <th className="p-4">Items</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
                <th className="p-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o._id} className="hover:bg-slate-50">
                  <td className="p-4 font-bold text-slate-900">{orderRef(o)}</td>
                  <td className="p-4 text-slate-600">{formatDate(o.createdAt)}</td>
                  <td className="p-4 text-slate-600">{o.items.length} item{o.items.length > 1 ? 's' : ''}</td>
                  <td className="p-4 text-slate-900">{formatRs(o.totalAmount)}</td>
                  <td className="p-4"><StatusBadge status={o.orderStatus} /></td>
                  <td className="p-4 text-right"><Link to={`/account/orders/${o._id}`} className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:text-gold-dark">View <ArrowRight className="h-4 w-4" /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyOrders;
