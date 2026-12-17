import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays, CircleDollarSign, Clock, CreditCard, MapPin, Package, PackageCheck, Phone, StickyNote, Truck,
} from 'lucide-react';
import api from '../../services/api';
import { Notice, StatusBadge } from '../../components/ui';
import {
  Avatar, EmptyState, Field, Modal, PageHead, Panel, SearchBox, Skeleton, StatCard, TD, TableWrap, THead, rs, useToast,
} from '../../components/admin/AdminUI';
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
  const [saving, setSaving] = useState(false);
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const subtotal = order.subtotal || order.items.reduce((s, i) => s + (i.lineTotal || 0), 0) || order.totalAmount;
  const total = Math.max(0, subtotal + Number(form.transportCost || 0) - Number(form.discount || 0));

  const save = async () => {
    setSaving(true);
    try {
      const r = await api.patch(`/orders/${order._id}`, form);
      onSaved(r.data.order);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="max-w-3xl"
      icon={Package}
      tone="gold"
      title={`Order ${orderRef(order)}`}
      subtitle={`Placed ${formatDateTime(order.createdAt)}`}
      footer={
        <>
          <button className="btn-ghost !rounded-xl" onClick={onClose}>Cancel</button>
          <button className="btn-dark !rounded-xl" disabled={saving} onClick={save}>{saving ? 'Saving…' : 'Save changes'}</button>
        </>
      }
    >
      <div className="space-y-6">
        {error && <Notice type="error">{error}</Notice>}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Customer</p>
            <div className="mt-2 flex items-center gap-3">
              <Avatar name={order.customerName} />
              <div className="text-sm">
                <p className="font-semibold text-slate-900">{order.customerName}</p>
                <a href={`tel:${order.phoneNumber}`} className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900"><Phone className="h-3 w-3" /> {order.phoneNumber}</a>
                {order.email && <p className="text-slate-500">{order.email}</p>}
              </div>
            </div>
          </div>
          <div className="space-y-1.5 rounded-xl border border-slate-200 p-4 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{order.deliveryType || 'Delivery'}</p>
            <p className="flex gap-2 text-slate-700"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" /> {order.deliveryAddress || '—'}</p>
            {order.preferredDate && <p className="flex gap-2 text-slate-700"><CalendarDays className="h-4 w-4 text-slate-400" /> Preferred {formatDate(order.preferredDate)}</p>}
            <p className="flex gap-2 text-slate-700"><CreditCard className="h-4 w-4 text-slate-400" /> {order.paymentMethod}</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200">
          <div className="divide-y divide-slate-100 text-sm">
            {order.items.map((i, idx) => (
              <div key={idx} className="flex justify-between gap-4 px-4 py-3">
                <span className="text-slate-700">{i.name || i.productId?.name} <span className="text-slate-400">{i.size || ''}</span> × {i.quantity.toLocaleString()}</span>
                <span className="font-semibold text-slate-900">{formatRs(i.lineTotal ?? (i.productId?.price || 0) * i.quantity)}</span>
              </div>
            ))}
          </div>
          {order.notes && <p className="flex gap-2 border-t border-slate-100 bg-amber-50/50 px-4 py-3 text-sm text-slate-600"><StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" /> {order.notes}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Order status">
            <select name="orderStatus" className="input" value={form.orderStatus} onChange={update}>
              {[...new Set([...ORDER_STATUSES, order.orderStatus])].map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Delivery charge" hint="Rs"><input type="number" min="0" name="transportCost" className="input" value={form.transportCost} onChange={update} /></Field>
          <Field label="Discount" hint="Rs"><input type="number" min="0" name="discount" className="input" value={form.discount} onChange={update} /></Field>
          <Field label="Payment status">
            <select name="paymentStatus" className="input" value={form.paymentStatus} onChange={update}>
              {['Pending', 'Partially Paid', 'Paid'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Amount paid" hint="Rs"><input type="number" min="0" name="amountPaid" className="input" value={form.amountPaid} onChange={update} /></Field>
          <div className="rounded-xl bg-charcoal p-4 text-white">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold">New total</p>
            <p className="mt-1 font-heading text-2xl font-extrabold">{formatRs(total)}</p>
          </div>
          <Field label="Note for status history" hint="Shown to the customer" className="sm:col-span-3">
            <input name="note" className="input" placeholder="e.g. Delivery on Friday morning" value={form.note} onChange={update} />
          </Field>
        </div>

        {order.statusHistory?.length > 0 && (
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">History</p>
            <ol className="relative space-y-3 border-l border-slate-200 pl-5">
              {[...order.statusHistory].reverse().map((h, idx) => (
                <li key={idx} className="relative text-sm">
                  <span className={`absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-white ${idx === 0 ? 'bg-gold' : 'bg-slate-300'}`} />
                  <p className="font-semibold text-slate-900">{h.status}{h.note && <span className="font-normal text-slate-500"> – {h.note}</span>}</p>
                  <p className="text-xs text-slate-400">{formatDateTime(h.at)}</p>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </Modal>
  );
};

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const { toast, toaster } = useToast();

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
  const live = orders.filter((o) => o.orderStatus !== 'Cancelled');
  const unpaid = live.filter((o) => o.paymentStatus !== 'Paid').reduce((s, o) => s + Math.max(0, (o.totalAmount || 0) - (o.amountPaid || 0)), 0);
  const inTransit = orders.filter((o) => ['Ready for Dispatch', 'Out for Delivery', 'Loaded to Truck'].includes(o.orderStatus)).length;

  const onSaved = (updated) => {
    setOrders(orders.map((o) => (o._id === updated._id ? { ...o, ...updated, items: o.items } : o)));
    setEditing(null);
    toast(`Order ${orderRef(updated)} updated.`);
  };

  return (
    <>
      {toaster}
      <PageHead icon={Package} title="Orders" subtitle="Confirm orders, set delivery charges and update status." />
      {error && <Notice type="error">{error}</Notice>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard index={0} label="All orders" value={orders.length} icon={Package} tone="slate" />
        <StatCard index={1} label="Pending" value={counts.Pending || 0} icon={Clock} tone="gold" alert={(counts.Pending || 0) > 0} hint={counts.Pending ? 'Waiting for confirmation' : 'Nothing waiting'} />
        <StatCard index={2} label="Ready / on the road" value={inTransit} icon={Truck} tone="blue" />
        <StatCard index={3} label="Unpaid balance" value={rs(unpaid)} icon={CircleDollarSign} tone="red" />
      </div>

      <Panel index={4} bodyClass="">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {['All', ...ORDER_STATUSES].map((s) => {
              const n = s === 'All' ? orders.length : counts[s] || 0;
              return (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${filter === s ? 'bg-charcoal text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                >
                  {s}
                  {n > 0 && <span className={`rounded-full px-1.5 text-[10px] ${filter === s ? 'bg-white/20' : 'bg-slate-200'}`}>{n}</span>}
                </button>
              );
            })}
          </div>
          <SearchBox className="lg:w-72" value={search} onChange={setSearch} placeholder="Reference, name or phone" />
        </div>
        {loading ? <Skeleton rows={6} /> : shown.length === 0 ? (
          <EmptyState icon={PackageCheck} title="No orders found" text={search || filter !== 'All' ? 'Try a different filter or search.' : 'New website orders will show up here.'} />
        ) : (
          <TableWrap>
            <THead cols={['Order', 'Customer', 'Items', { label: 'Total', right: true }, 'Payment', 'Status', '']} />
            <tbody className="divide-y divide-slate-100">
              {shown.map((o) => (
                <tr key={o._id} className="cursor-pointer transition hover:bg-slate-50/80" onClick={() => setEditing(o)}>
                  <td className={TD}>
                    <p className="font-semibold text-slate-900">{orderRef(o)}</p>
                    <p className="text-xs text-slate-400">{formatDate(o.createdAt)}</p>
                  </td>
                  <td className={TD}>
                    <div className="flex items-center gap-3">
                      <Avatar name={o.customerName} className="h-8 w-8 text-[11px]" />
                      <div>
                        <p className="font-medium text-slate-900">{o.customerName}</p>
                        <p className="text-xs text-slate-400">{o.phoneNumber}</p>
                      </div>
                    </div>
                  </td>
                  <td className={`${TD} max-w-[260px] truncate text-slate-500`}>{o.items.map((i) => `${i.name || i.productId?.name || 'Item'} ×${i.quantity}`).join(', ')}</td>
                  <td className={`${TD} text-right font-semibold text-slate-900`}>{formatRs(o.totalAmount)}</td>
                  <td className={TD}><StatusBadge status={o.paymentStatus} /></td>
                  <td className={TD}><StatusBadge status={o.orderStatus} /></td>
                  <td className={`${TD} text-right`}>
                    <span className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-charcoal hover:bg-charcoal hover:text-white">Manage</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Panel>
      {editing && <OrderEditor order={editing} onSaved={onSaved} onClose={() => setEditing(null)} />}
    </>
  );
};

export default OrderManagement;
