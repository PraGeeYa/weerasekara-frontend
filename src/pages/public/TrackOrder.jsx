import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { Notice, OrderTimeline, PageHeader, StatusBadge } from '../../components/ui';
import { errorMessage, formatDate, formatDateTime, formatRs } from '../../utils/format';

const TrackOrder = () => {
  const [params] = useSearchParams();
  const [ref, setRef] = useState(params.get('ref') || '');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setOrder(null);
    setLoading(true);
    try {
      const res = await api.get(`/orders/track/${encodeURIComponent(ref.trim())}`, { params: { phone } });
      setOrder(res.data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Order tracking" title="Track your order" subtitle="Enter your order reference and the phone number used for the order." />
      <section className="pb-24">
        <div className="container-x max-w-3xl">
          <form onSubmit={submit} className="card p-6 grid gap-4 sm:grid-cols-3 sm:items-end">
            <label><span className="label">Order reference</span><input required className="input uppercase" placeholder="WC-…" value={ref} onChange={(e) => setRef(e.target.value)} /></label>
            <label><span className="label">Phone number</span><input required className="input" placeholder="07X XXX XXXX" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
            <button disabled={loading} className="btn-gold">{loading ? 'Searching…' : 'Track order'}</button>
          </form>
          {error && <div className="mt-6"><Notice type="error">{error}</Notice></div>}
          {order && (
            <div className="card mt-6 p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">Order {order.orderRef} · placed {formatDate(order.createdAt)}</p>
                  <p className="font-heading text-xl font-bold text-slate-900">{order.customerName}</p>
                </div>
                <StatusBadge status={order.orderStatus} />
              </div>
              <OrderTimeline status={order.orderStatus} pickup={order.deliveryType === 'Factory Pickup'} />
              <div className="grid gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <p className="label">Items</p>
                  {order.items.map((i, idx) => <p key={idx} className="text-slate-600">{i.name} {i.size} × {i.quantity}</p>)}
                </div>
                <div>
                  <p className="label">Total</p>
                  <p className="text-slate-900 font-bold">{formatRs(order.totalAmount)} <span className="text-slate-500 font-normal">({order.paymentStatus})</span></p>
                  {order.preferredDate && <p className="mt-2 text-slate-500">Preferred date: {formatDate(order.preferredDate)}</p>}
                </div>
              </div>
              {order.statusHistory?.length > 0 && (
                <div>
                  <p className="label">History</p>
                  <ul className="space-y-1 text-sm">
                    {[...order.statusHistory].reverse().map((h, idx) => (
                      <li key={idx} className="text-slate-600"><span className="text-slate-500">{formatDateTime(h.at)}</span> – {h.status}{h.note ? `: ${h.note}` : ''}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default TrackOrder;
