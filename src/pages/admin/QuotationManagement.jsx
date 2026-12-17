import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarDays, ChevronDown, CircleCheck, Clock, FileText, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import api from '../../services/api';
import { Notice, StatusBadge } from '../../components/ui';
import { Avatar, EmptyState, Field, PageHead, Panel, Segmented, StatCard, useToast } from '../../components/admin/AdminUI';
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
    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
      <div className="space-y-5 border-t border-slate-100 bg-slate-50/60 p-5">
        {error && <Notice type="error">{error}</Notice>}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr><th className="px-4 py-2.5">Product</th><th className="px-4 py-2.5 text-right">Qty</th><th className="px-4 py-2.5 text-right">Unit price (Rs)</th><th className="px-4 py-2.5 text-right">Line total</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {quote.items.map((i, idx) => (
                <tr key={idx}>
                  <td className="px-4 py-2.5 font-medium text-slate-900">{i.productName}</td>
                  <td className="px-4 py-2.5 text-right text-slate-600">{i.quantity.toLocaleString()}</td>
                  <td className="px-4 py-2.5 text-right">
                    <input type="number" min="0" className="input ml-auto !w-28 !py-1.5 text-right" value={prices[idx]} onChange={(e) => setPrices(prices.map((p, j) => (j === idx ? e.target.value : p)))} />
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-slate-900">{formatRs((Number(prices[idx]) || 0) * i.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="Delivery charge" hint="Rs"><input type="number" min="0" name="deliveryCharge" className="input !bg-white" value={form.deliveryCharge} onChange={update} /></Field>
          <Field label="Discount" hint="Rs"><input type="number" min="0" name="discount" className="input !bg-white" value={form.discount} onChange={update} /></Field>
          <Field label="Valid until"><input type="date" name="validUntil" className="input !bg-white" value={form.validUntil} onChange={update} /></Field>
          <Field label="Status">
            <select name="status" className="input !bg-white" value={form.status} onChange={update}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          </Field>
          <Field label="Note to customer" className="sm:col-span-4"><input name="adminNotes" className="input !bg-white" value={form.adminNotes} onChange={update} /></Field>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-charcoal p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold">Quotation total</p>
            <p className="font-heading text-2xl font-extrabold text-white">{formatRs(total)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={waLink(quote.phone.replace(/\D/g, '').replace(/^0/, '94'), message)} target="_blank" rel="noreferrer" className="btn !rounded-xl bg-emerald-500 text-white hover:bg-emerald-600">
              <MessageCircle className="h-4 w-4" /> Send via WhatsApp
            </a>
            <button className="btn-gold !rounded-xl" onClick={save}><Send className="h-4 w-4" /> Save quotation</button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const QuotationManagement = () => {
  const [quotes, setQuotes] = useState([]);
  const [open, setOpen] = useState(null);
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState('');
  const { toast, toaster } = useToast();

  useEffect(() => {
    api.get('/quotations').then((r) => setQuotes(r.data)).catch((err) => setError(errorMessage(err)));
  }, []);

  const count = (s) => quotes.filter((q) => q.status === s).length;
  const shown = quotes.filter((q) => filter === 'All' || q.status === filter);

  return (
    <>
      {toaster}
      <PageHead icon={FileText} title="Quotations" subtitle="Price bulk requests and send them to customers. Registered customers can accept online." />
      {error && <Notice type="error">{error}</Notice>}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard index={0} label="New requests" value={count('Requested')} icon={Clock} tone="gold" alert={count('Requested') > 0} hint={count('Requested') ? 'Waiting for prices' : 'All priced'} />
        <StatCard index={1} label="Sent to customer" value={count('Quoted')} icon={Send} tone="blue" />
        <StatCard index={2} label="Accepted / converted" value={count('Accepted') + count('Converted')} icon={CircleCheck} tone="green" />
      </div>

      <Segmented id="qfilter" value={filter} onChange={setFilter} options={['All', ...STATUSES].map((s) => ({ value: s, label: s, count: s === 'All' ? quotes.length : count(s) || undefined }))} />

      {shown.length === 0 ? (
        <Panel><EmptyState icon={FileText} title="No quotations" text="Quotation requests from the website will appear here." /></Panel>
      ) : (
        <div className="space-y-3">
          {shown.map((q, i) => (
            <Panel key={q._id} index={Math.min(i, 6)} bodyClass="" className={q.status === 'Requested' ? 'ring-1 ring-amber-300' : ''}>
              <button className="flex w-full flex-wrap items-center gap-4 p-5 text-left transition hover:bg-slate-50/60" onClick={() => setOpen(open === q._id ? null : q._id)}>
                <Avatar name={q.name} className="h-11 w-11 text-sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-heading font-bold text-slate-900">{q.quoteRef}</p>
                    <StatusBadge status={q.status} />
                    {!q.customer && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">Guest</span>}
                  </div>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {q.name}{q.company ? ` · ${q.company}` : ''} · <a href={`tel:${q.phone}`} onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 hover:text-slate-900"><Phone className="h-3 w-3" />{q.phone}</a>
                  </p>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" /> {formatDate(q.createdAt)}</span>
                    <span>{q.items.length} item(s)</span>
                    {q.deliveryLocation && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {q.deliveryLocation}</span>}
                    {q.expectedDate && <span>Needed {formatDate(q.expectedDate)}</span>}
                  </p>
                  {q.projectDescription && <p className="mt-2 line-clamp-2 text-sm italic text-slate-500">“{q.projectDescription}”</p>}
                </div>
                <div className="flex items-center gap-4">
                  {q.quotedTotal != null && <p className="font-heading text-lg font-extrabold text-slate-900">{formatRs(q.quotedTotal)}</p>}
                  <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700">
                    {open === q._id ? 'Close' : 'Prepare'} <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open === q._id ? 'rotate-180' : ''}`} />
                  </span>
                </div>
              </button>
              <AnimatePresence>
                {open === q._id && (
                  <QuoteEditor
                    quote={q}
                    onSaved={(updated) => {
                      setQuotes(quotes.map((x) => (x._id === updated._id ? updated : x)));
                      setOpen(null);
                      toast(`Quotation ${updated.quoteRef} saved.`);
                    }}
                  />
                )}
              </AnimatePresence>
            </Panel>
          ))}
        </div>
      )}
    </>
  );
};

export default QuotationManagement;
