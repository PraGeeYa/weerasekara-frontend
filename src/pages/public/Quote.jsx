import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { Notice, PageHeader } from '../../components/ui';
import { useProducts } from '../../hooks/useProducts';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../utils/format';
import { Send, X } from 'lucide-react';

const Quote = () => {
  const { products } = useProducts();
  const { user, isLoggedIn } = useAuth();
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    name: user?.name || '',
    company: user?.company || '',
    phone: user?.phone || '',
    email: user?.email || '',
    deliveryLocation: '',
    expectedDate: '',
    projectDescription: '',
  });
  const [items, setItems] = useState([{ productId: params.get('product') || '', quantity: params.get('qty') || '' }]);
  const [status, setStatus] = useState({ type: '', msg: '', ref: '' });
  const [sending, setSending] = useState(false);

  // The URL may carry a product slug; match it to the loaded product.
  const findP = (idOrSlug) => products.find((x) => x._id === idOrSlug || x.slug === idOrSlug);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const setItem = (idx, key, value) => setItems(items.map((it, i) => (i === idx ? { ...it, [key]: value } : it)));

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatus({ type: '', msg: '' });
    try {
      const payload = {
        ...form,
        items: items
          .filter((i) => i.productId && Number(i.quantity) > 0)
          .map((i) => {
            const p = findP(i.productId);
            return { productId: p?._id, productName: p ? `${p.name} (${p.size})` : i.productId, quantity: Number(i.quantity) };
          }),
      };
      const res = await api.post('/quotations', payload);
      setStatus({ type: 'success', msg: 'Thank you! Your quotation request was received. We will contact you with prices.', ref: res.data.quotation.quoteRef });
      setItems([{ productId: '', quantity: '' }]);
    } catch (err) {
      setStatus({ type: 'error', msg: errorMessage(err) });
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Bulk orders"
        title="Request a quotation"
        subtitle="For large quantities, special prices or custom products. We reply with prices including delivery."
      />
      <section className="pb-24">
        <div className="container-x grid gap-8 lg:grid-cols-3">
          <form onSubmit={submit} className="card p-6 md:p-8 lg:col-span-2 space-y-6">
            {status.msg && (
              <Notice type={status.type}>
                {status.msg}
                {status.ref && <> Reference: <b>{status.ref}</b>.</>}
                {status.type === 'success' && isLoggedIn && <> Track it in <Link to="/account/quotations" className="underline font-bold">My Quotations</Link>.</>}
              </Notice>
            )}
            <div className="grid gap-5 sm:grid-cols-2">
              <label><span className="label">Your name *</span><input required name="name" className="input" value={form.name} onChange={update} /></label>
              <label><span className="label">Company (optional)</span><input name="company" className="input" value={form.company} onChange={update} /></label>
              <label><span className="label">Phone / WhatsApp *</span><input required name="phone" className="input" placeholder="07X XXX XXXX" value={form.phone} onChange={update} /></label>
              <label><span className="label">Email</span><input type="email" name="email" className="input" value={form.email} onChange={update} /></label>
            </div>

            <div>
              <span className="label">Products & quantities *</span>
              <div className="space-y-3">
                {items.map((it, idx) => (
                  <div key={idx} className="flex gap-3">
                    <select required className="input flex-1" value={findP(it.productId)?._id || ''} onChange={(e) => setItem(idx, 'productId', e.target.value)}>
                      <option value="">Select a product…</option>
                      {products.map((p) => (
                        <option key={p._id} value={p._id}>{p.name} – {p.size}</option>
                      ))}
                    </select>
                    <input required type="number" min="1" placeholder="Qty" className="input !w-28" value={it.quantity} onChange={(e) => setItem(idx, 'quantity', e.target.value)} />
                    {items.length > 1 && (
                      <button type="button" className="btn-ghost !px-3" onClick={() => setItems(items.filter((_, i) => i !== idx))} aria-label="Remove"><X className="h-4 w-4" /></button>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" className="mt-3 text-sm font-bold text-gold-dark" onClick={() => setItems([...items, { productId: '', quantity: '' }])}>
                + Add another product
              </button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label><span className="label">Delivery location</span><input name="deliveryLocation" className="input" placeholder="Town / site address" value={form.deliveryLocation} onChange={update} /></label>
              <label><span className="label">Expected delivery date</span><input type="date" name="expectedDate" className="input" value={form.expectedDate} onChange={update} /></label>
            </div>
            <label className="block">
              <span className="label">Project description</span>
              <textarea name="projectDescription" rows="4" className="input" placeholder="e.g. Two-storey house, staggered delivery over 3 weeks" value={form.projectDescription} onChange={update} />
            </label>
            <button disabled={sending} className="btn-gold w-full sm:w-auto !px-8">{sending ? 'Sending…' : <>Send quotation request <Send className="h-4 w-4" /></>}</button>
          </form>

          <aside className="space-y-4">
            <div className="card p-6">
              <h2 className="font-heading font-bold text-slate-900">What happens next?</h2>
              <ol className="mt-4 space-y-3 text-sm text-slate-600">
                <li>1. We review your request and check stock.</li>
                <li>2. We prepare prices, delivery charges and any discount.</li>
                <li>3. You receive the quotation by phone/WhatsApp{isLoggedIn ? ' and in your account' : ''}.</li>
                <li>4. Accept it and we turn it into an order.</li>
              </ol>
            </div>
            {!isLoggedIn && (
              <div className="card p-6 text-sm text-slate-600">
                <Link to="/signup" className="font-bold text-gold-dark">Create an account</Link> to see and accept your quotations online.
              </div>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
};

export default Quote;
