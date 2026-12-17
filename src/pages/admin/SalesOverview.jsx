import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { StatusBadge } from '../../components/ui';
import { formatRsShort, orderRef } from '../../utils/format';
import AdminDashboard from './AdminDashboard';

// Sales summary shown above the existing finance dashboard.
const SalesOverview = () => {
  const [data, setData] = useState({ orders: [], quotes: [], inquiries: [], products: [], customers: [] });

  useEffect(() => {
    const safe = (p) => p.then((r) => r.data).catch(() => []);
    Promise.all([
      safe(api.get('/orders')),
      safe(api.get('/quotations')),
      safe(api.get('/inquiries')),
      safe(api.get('/products', { params: { all: 'true' } })),
      safe(api.get('/auth/customers')),
    ]).then(([orders, quotes, inquiries, products, customers]) => setData({ orders, quotes, inquiries, products, customers }));
  }, []);

  const now = new Date();
  const thisMonth = data.orders.filter((o) => {
    const d = new Date(o.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && o.orderStatus !== 'Cancelled';
  });
  const revenue = thisMonth.reduce((s, o) => s + (o.totalAmount || 0), 0);
  const pending = data.orders.filter((o) => o.orderStatus === 'Pending').length;
  const newQuotes = data.quotes.filter((q) => q.status === 'Requested').length;
  const newInquiries = data.inquiries.filter((i) => i.status === 'New').length;
  const lowStock = data.products.filter((p) => !p.archived && (p.stockQty < 100 || !p.inStock));

  const tiles = [
    { label: 'Orders value this month', value: formatRsShort(revenue) },
    { label: 'Total orders', value: data.orders.length },
    { label: 'Pending orders', value: pending, to: '/admin/orders', alert: pending > 0 },
    { label: 'Registered customers', value: data.customers.length, to: '/admin/customers' },
  ];

  return (
    <div className="space-y-6 mb-10">
      <div>
        <h1 className="font-heading text-2xl font-black">Business overview</h1>
        <p className="text-sm text-slate-400">Monitor orders, quotations and stock.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => {
          const body = (
            <>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{t.label}</p>
              <p className={`mt-1 font-heading text-3xl font-black ${t.alert ? 'text-gold' : 'text-white'}`}>{t.value}</p>
            </>
          );
          return t.to ? (
            <Link key={t.label} to={t.to} className="card p-5 hover:border-gold/40">{body}</Link>
          ) : (
            <div key={t.label} className="card p-5">{body}</div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold">Recent orders</h2>
            <Link to="/admin/orders" className="text-sm font-bold text-gold">All orders →</Link>
          </div>
          <div className="mt-3 divide-y divide-white/5">
            {data.orders.slice(0, 5).map((o) => (
              <div key={o._id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="font-semibold">{orderRef(o)}</span>
                <span className="flex-1 truncate text-slate-400">{o.customerName}</span>
                <span>{formatRsShort(o.totalAmount)}</span>
                <StatusBadge status={o.orderStatus} />
              </div>
            ))}
            {data.orders.length === 0 && <p className="py-4 text-sm text-slate-400">No orders yet.</p>}
          </div>
        </div>
        <div className="space-y-3">
          <Link to="/admin/quotations" className="card p-4 flex justify-between hover:border-gold/40"><span>📄 New quotation requests</span><b className={newQuotes ? 'text-gold' : ''}>{newQuotes}</b></Link>
          <Link to="/admin/inquiries" className="card p-4 flex justify-between hover:border-gold/40"><span>✉️ New inquiries</span><b className={newInquiries ? 'text-gold' : ''}>{newInquiries}</b></Link>
          <Link to="/admin/products" className={`card p-4 block hover:border-gold/40 ${lowStock.length ? '!border-amber-500/40' : ''}`}>
            <div className="flex justify-between"><span>⚠️ Low / out of stock</span><b className={lowStock.length ? 'text-amber-300' : ''}>{lowStock.length}</b></div>
            {lowStock.length > 0 && <p className="mt-1 text-xs text-slate-400 truncate">{lowStock.map((p) => `${p.name} ${p.size}`).join(', ')}</p>}
          </Link>
        </div>
      </div>
    </div>
  );
};

const AdminHome = () => (
  <>
    <SalesOverview />
    <div className="-mx-4 md:-mx-8">
      <AdminDashboard />
    </div>
  </>
);

export default AdminHome;
