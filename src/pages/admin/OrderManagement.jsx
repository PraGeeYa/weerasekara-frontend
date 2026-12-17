import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import { Notice, StatusBadge } from '../../components/ui';
import { ORDER_STATUSES } from '../../data/site';
import { errorMessage, formatDate, formatDateTime, formatRs, orderRef } from '../../utils/format';

const OrderEditor = ({ order, onSaved, onClose }) => {
  const [form, setForm] = useState({
    orderStatus: order.orderStatus,
    note: '',
    transportCost: order.transportCost || 0,
    discount: order.discount || 0,
    paymentStatus: order.paymentStatus,
    amountPaid: order.amountPaid || 0,
  });
  const [error, setError] = useState('');
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const subtotal = order.subtotal || order.items.reduce((s, i) => s + (i.lineTotal || 0), 0) || order.totalAmount;
  const total = Math.max(0, subtotal + Number(form.transportCost || 0) - Number(form.discount || 0));

  const save = async () => {
    try {
      const r = await api.patch(`/orders/${order._id}`, form);
      onSaved(r.data.order);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 !bg-charcoal" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-heading text-xl font-black">{orderRef(order)}</h2>
            <p className="text-sm text-slate-400">{formatDateTime(order.createdAt)}</p>
          </div>
          <button className="btn-ghost !p-2" onClick={onClose}>✕</button>
        </div>
        {error && <Notice type="error">{error}</Notice>}
        <div className="grid gap-4 sm:grid-cols-2 text-sm">
          <div>
            <p className="label">Customer</p>
            <p className="text-white">{order.customerName}</p>
            <p><a href={`tel:${order.phoneNumber}`} className="text-gold">{order.phoneNumber}</a></p>
            {order.email && <p className="text-slate-400">{order.email}</p>}
          </div>
          <div>
            <p className="label">{order.deliveryType || 'Delivery'}</p>
            <p className="text-slate-300">{order.deliveryAddress || '—'}</p>
            {order.preferredDate && <p className="text-slate-400">Preferred: {formatDate(order.preferredDate)}</p>}
            <p className="text-slate-400">Payment: {order.paymentMethod}</p>
          </div>
        </div>
        <div className="rounded-xl bg-white/5 p-4 text-sm">
          {order.items.map((i, idx) => (
            <div key={idx} className="flex justify-between py-1">
              <span>{i.name || i.productId?.name} {i.size || ''} × {i.quantity.toLocaleString()}</span>
              <span>{formatRs(i.lineTotal ?? (i.productId?.price || 0) * i.quantity)}</span>
            </div>
          ))}
          {order.notes && <p className="mt-2 text-slate-400">📝 {order.notes}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <label><span className="label">Status</span>
            <select name="orderStatus" className="input" value={form.orderStatus} onChange={update}>
              {[...new Set([...ORDER_STATUSES, order.orderStatus])].map((s) => <option key={s} className="bg-slate-900">{s}</option>)}
            </select>
          </label>
          <label><span className="label">Delivery charge (Rs)</span><input type="number" min="0" name="transportCost" className="input" value={form.transportCost} onChange={update} /></label>
          <label><span className="label">Discount (Rs)</span><input type="number" min="0" name="discount" className="input" value={form.discount} onChange={update} /></label>
          <label><span className="label">Payment status</span>
            <select name="paymentStatus" className="input" value={form.paymentStatus} onChange={update}>
              {['Pending', 'Partially Paid', 'Paid'].map((s) => <option key={s} className="bg-slate-900">{s}</option>)}
            </select>
          </label>
          <label><span className="label">Amount paid (Rs)</span><input type="number" min="0" name="amountPaid" className="input" value={form.amountPaid} onChange={update} /></label>
          <div className="rounded-xl border border-gold/30 bg-gold/10 p-3">
            <p className="label !text-gold">New total</p>
            <p className="font-heading text-xl font-black">{formatRs(total)}</p>
          </div>
          <label className="sm:col-span-3"><span className="label">Note for status history (shown to customer)</span><input name="note" className="input" placeholder="e.g. Delivery on Friday morning" value={form.note} onChange={update} /></label>
        </div>

        {order.statusHistory?.length > 0 && (
          <div className="text-xs text-slate-400 space-y-1">
            {[...order.statusHistory].reverse().map((h, idx) => <p key={idx}>{formatDateTime(h.at)} – <b className="text-slate-200">{h.status}</b>{h.note ? `: ${h.note}` : ''}</p>)}
          </div>
        )}
        <div className="flex justify-end gap-3">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-gold" onClick={save}>Save changes</button>
        </div>
      </div>
    </div>
  );
};

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    api.get('/orders').then((r) => setOrders(r.data)).catch((err) => setError(errorMessage(err))).finally(() => setLoading(false));
  }, []);

  const shown = useMemo(() => {
    const q = search.toLowerCase();
    return orders
      .filter((o) => filter === 'All' || o.orderStatus === filter)
      .filter((o) => !q || `${orderRef(o)} ${o.customerName} ${o.phoneNumber}`.toLowerCase().includes(q));
  }, [orders, filter, search]);

  const counts = useMemo(() => orders.reduce((acc, o) => ({ ...acc, [o.orderStatus]: (acc[o.orderStatus] || 0) + 1 }), {}), [orders]);

  const onSaved = (updated) => {
    setOrders(orders.map((o) => (o._id === updated._id ? { ...o, ...updated, items: o.items } : o)));
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-black">Orders</h1>
        <p className="text-sm text-slate-400">Confirm orders, set delivery charges and update status.</p>
      </div>
      {error && <Notice type="error">{error}</Notice>}
      <div className="flex flex-wrap gap-2">
        {['All', ...ORDER_STATUSES].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`rounded-full px-3 py-1.5 text-xs font-bold ${filter === s ? 'bg-gold text-charcoal' : 'bg-white/5 text-slate-300'}`}>
            {s} {s === 'All' ? `(${orders.length})` : counts[s] ? `(${counts[s]})` : ''}
          </button>
        ))}
      </div>
      <input className="input max-w-sm" placeholder="Search by reference, name or phone" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="card overflow-x-auto">
        {loading ? (
          <p className="p-6 text-slate-400">Loading orders…</p>
        ) : shown.length === 0 ? (
          <p className="p-6 text-slate-400">No orders found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-slate-400 border-b border-white/10">
              <tr><th className="p-3">Order</th><th className="p-3">Date</th><th className="p-3">Customer</th><th className="p-3">Items</th><th className="p-3">Total</th><th className="p-3">Payment</th><th className="p-3">Status</th><th className="p-3" /></tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {shown.map((o) => (
                <tr key={o._id} className="hover:bg-white/5">
                  <td className="p-3 font-bold">{orderRef(o)}</td>
                  <td className="p-3 text-slate-300">{formatDate(o.createdAt)}</td>
                  <td className="p-3"><p className="text-white">{o.customerName}</p><p className="text-xs text-slate-400">{o.phoneNumber}</p></td>
                  <td className="p-3 text-slate-300">{o.items.map((i) => `${i.name || i.productId?.name || 'Item'} ×${i.quantity}`).join(', ')}</td>
                  <td className="p-3 text-white">{formatRs(o.totalAmount)}</td>
                  <td className="p-3"><StatusBadge status={o.paymentStatus} /></td>
                  <td className="p-3"><StatusBadge status={o.orderStatus} /></td>
                  <td className="p-3 text-right"><button className="font-bold text-gold" onClick={() => setEditing(o)}>Manage</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {editing && <OrderEditor order={editing} onSaved={onSaved} onClose={() => setEditing(null)} />}
    </div>
  );
};

export default OrderManagement;
