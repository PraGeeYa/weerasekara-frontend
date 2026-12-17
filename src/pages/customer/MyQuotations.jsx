import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Empty, Notice, StatusBadge } from '../../components/ui';
import { errorMessage, formatDate, formatRs } from '../../utils/format';
import { ArrowRight, FileText, MessageSquare } from 'lucide-react';

const MyQuotations = () => {
  const [quotes, setQuotes] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () =>
    api.get('/quotations/my').then((r) => setQuotes(r.data)).catch((err) => {
      setMsg({ type: 'error', text: errorMessage(err) });
      setQuotes([]);
    });

  useEffect(() => {
    load();
  }, []);

  const respond = async (q, decision) => {
    if (!window.confirm(decision === 'accept' ? `Accept quotation ${q.quoteRef} for ${formatRs(q.quotedTotal)}?` : `Reject quotation ${q.quoteRef}?`)) return;
    try {
      const r = await api.patch(`/quotations/${q._id}/respond`, { decision });
      setMsg({ type: 'success', text: r.data.message });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: errorMessage(err) });
    }
  };

  if (!quotes) return <p className="text-slate-500">Loading quotations…</p>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-2xl font-bold text-slate-900">My quotations</h2>
        <Link to="/quote" className="btn-gold !py-2">+ New request</Link>
      </div>
      {msg.text && <Notice type={msg.type}>{msg.text}</Notice>}
      {quotes.length === 0 ? (
        <Empty icon={FileText} title="No quotation requests yet">Request prices for bulk orders and they will appear here.</Empty>
      ) : (
        quotes.map((q) => (
          <div key={q._id} className="card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-heading text-lg font-bold text-slate-900">{q.quoteRef}</p>
                <p className="text-sm text-slate-500">Requested {formatDate(q.createdAt)}{q.deliveryLocation ? ` · ${q.deliveryLocation}` : ''}</p>
              </div>
              <StatusBadge status={q.status} />
            </div>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-slate-100">
                {q.items.map((i, idx) => (
                  <tr key={idx}>
                    <td className="py-2 text-slate-900">{i.productName}</td>
                    <td className="py-2 text-right text-slate-600">{i.quantity.toLocaleString()}</td>
                    <td className="py-2 text-right text-slate-600">{i.quotedUnitPrice != null ? formatRs(i.quotedUnitPrice) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {q.quotedTotal != null && (
              <div className="rounded-xl bg-slate-100 p-4 text-sm space-y-1">
                {q.deliveryCharge > 0 && <div className="flex justify-between text-slate-600"><span>Delivery</span><span>{formatRs(q.deliveryCharge)}</span></div>}
                {q.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount</span><span>- {formatRs(q.discount)}</span></div>}
                <div className="flex justify-between font-heading text-lg font-black text-slate-900"><span>Quoted total</span><span>{formatRs(q.quotedTotal)}</span></div>
                {q.validUntil && <p className="text-xs text-slate-500">Valid until {formatDate(q.validUntil)}</p>}
                {q.adminNotes && <p className="flex gap-2 pt-2 text-slate-600"><MessageSquare className="h-4 w-4 shrink-0 text-gold-dark" /> {q.adminNotes}</p>}
              </div>
            )}
            {q.status === 'Quoted' && (
              <div className="flex gap-3">
                <button className="btn-gold" onClick={() => respond(q, 'accept')}>Accept & order</button>
                <button className="btn-ghost" onClick={() => respond(q, 'reject')}>Reject</button>
              </div>
            )}
            {q.order && <Link to={`/account/orders/${q.order}`} className="text-sm font-bold text-gold-dark">View the order <ArrowRight className="inline h-4 w-4" /></Link>}
          </div>
        ))
      )}
    </div>
  );
};

export default MyQuotations;
