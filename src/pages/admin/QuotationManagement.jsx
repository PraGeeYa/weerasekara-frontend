import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Notice, StatusBadge } from '../../components/ui';
import { SITE, waLink } from '../../data/site';
import { errorMessage, formatDate, formatRs } from '../../utils/format';

const STATUSES = ['Requested', 'Quoted', 'Accepted', 'Rejected', 'Converted', 'Expired'];

const QuoteEditor = ({ quote, onSaved }) => {
  const [prices, setPrices] = useState(quote.items.map((i) => i.quotedUnitPrice ?? ''));
  const [form, setForm] = useState({
    deliveryCharge: quote.deliveryCharge || 0,
    discount: quote.discount || 0,
    adminNotes: quote.adminNotes || '',
    validUntil: quote.validUntil ? quote.validUntil.slice(0, 10) : '',
    status: quote.status,
  });
  const [error, setError] = useState('');
  const itemsTotal = quote.items.reduce((s, i, idx) => s + (Number(prices[idx]) || 0) * i.quantity, 0);
  const total = Math.max(0, itemsTotal + Number(form.deliveryCharge || 0) - Number(form.discount || 0));
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async () => {
    try {
      const status = form.status === quote.status ? undefined : form.status;
      const r = await api.patch(`/quotations/${quote._id}`, { ...form, status, itemPrices: prices });
      onSaved(r.data.quotation);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const message = `Hello ${quote.name}, your quotation ${quote.quoteRef} from ${SITE.name}:\n${quote.items
    .map((i, idx) => `• ${i.productName} × ${i.quantity} @ Rs. ${prices[idx] || '-'}`)
    .join('\n')}\nDelivery: Rs. ${form.deliveryCharge}\nDiscount: Rs. ${form.discount}\nTotal: ${formatRs(total)}${form.validUntil ? `\nValid until ${form.validUntil}` : ''}`;

  return (
    <div className="mt-4 space-y-4 border-t border-white/10 pt-4">
      {error && <Notice type="error">{error}</Notice>}
      <table className="w-full text-sm">
        <thead className="text-left text-xs uppercase text-slate-400"><tr><th className="py-2">Product</th><th className="py-2 text-right">Qty</th><th className="py-2 text-right">Unit price (Rs)</th><th className="py-2 text-right">Line</th></tr></thead>
        <tbody className="divide-y divide-white/5">
          {quote.items.map((i, idx) => (
            <tr key={idx}>
              <td className="py-2">{i.productName}</td>
              <td className="py-2 text-right">{i.quantity.toLocaleString()}</td>
              <td className="py-2 text-right">
                <input type="number" min="0" className="input !w-28 !py-1.5 ml-auto" value={prices[idx]} onChange={(e) => setPrices(prices.map((p, j) => (j === idx ? e.target.value : p)))} />
              </td>
              <td className="py-2 text-right">{formatRs((Number(prices[idx]) || 0) * i.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="grid gap-4 sm:grid-cols-4">
        <label><span className="label">Delivery (Rs)</span><input type="number" min="0" name="deliveryCharge" className="input" value={form.deliveryCharge} onChange={update} /></label>
        <label><span className="label">Discount (Rs)</span><input type="number" min="0" name="discount" className="input" value={form.discount} onChange={update} /></label>
        <label><span className="label">Valid until</span><input type="date" name="validUntil" className="input" value={form.validUntil} onChange={update} /></label>
        <label><span className="label">Status</span>
          <select name="status" className="input" value={form.status} onChange={update}>{STATUSES.map((s) => <option key={s} className="bg-slate-900">{s}</option>)}</select>
        </label>
        <label className="sm:col-span-4"><span className="label">Note to customer</span><input name="adminNotes" className="input" value={form.adminNotes} onChange={update} /></label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-heading text-xl font-black">Total: {formatRs(total)}</p>
        <div className="flex flex-wrap gap-2">
          <a href={waLink(quote.phone.replace(/\D/g, '').replace(/^0/, '94'), message)} target="_blank" rel="noreferrer" className="btn !bg-emerald-600 hover:!bg-emerald-500 text-white">💬 Send via WhatsApp</a>
          <button className="btn-gold" onClick={save}>Save quotation</button>
        </div>
      </div>
    </div>
  );
};

const QuotationManagement = () => {
  const [quotes, setQuotes] = useState([]);
  const [open, setOpen] = useState(null);
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/quotations').then((r) => setQuotes(r.data)).catch((err) => setError(errorMessage(err)));
  }, []);

  const shown = quotes.filter((q) => filter === 'All' || q.status === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-black">Quotations</h1>
        <p className="text-sm text-slate-400">Price bulk requests, then send them to the customer. Registered customers can accept online.</p>
      </div>
      {error && <Notice type="error">{error}</Notice>}
      <div className="flex flex-wrap gap-2">
        {['All', ...STATUSES].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`rounded-full px-3 py-1.5 text-xs font-bold ${filter === s ? 'bg-gold text-charcoal' : 'bg-white/5 text-slate-300'}`}>{s}</button>
        ))}
      </div>
      {shown.length === 0 && <p className="text-slate-400">No quotations.</p>}
      {shown.map((q) => (
        <div key={q._id} className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-heading font-bold">{q.quoteRef} <span className="ml-2"><StatusBadge status={q.status} /></span></p>
              <p className="text-sm text-slate-300">{q.name}{q.company ? ` · ${q.company}` : ''} · <a href={`tel:${q.phone}`} className="text-gold">{q.phone}</a>{q.email ? ` · ${q.email}` : ''}</p>
              <p className="text-xs text-slate-400">
                {formatDate(q.createdAt)} · {q.items.length} item(s){q.deliveryLocation ? ` · 📍 ${q.deliveryLocation}` : ''}{q.expectedDate ? ` · needed ${formatDate(q.expectedDate)}` : ''}
                {!q.customer && ' · guest'}
              </p>
              {q.projectDescription && <p className="mt-2 text-sm text-slate-400">“{q.projectDescription}”</p>}
            </div>
            <div className="text-right">
              {q.quotedTotal != null && <p className="font-heading text-lg font-black">{formatRs(q.quotedTotal)}</p>}
              <button className="text-sm font-bold text-gold" onClick={() => setOpen(open === q._id ? null : q._id)}>{open === q._id ? 'Close' : 'Prepare / edit'}</button>
            </div>
          </div>
          {open === q._id && (
            <QuoteEditor
              quote={q}
              onSaved={(updated) => {
                setQuotes(quotes.map((x) => (x._id === updated._id ? updated : x)));
                setOpen(null);
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
};

export default QuotationManagement;
