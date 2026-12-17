import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Notice, PageHeader } from '../../components/ui';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { errorMessage, formatRs } from '../../utils/format';
import { Factory, Truck } from 'lucide-react';

const PAYMENT = {
  Delivery: ['Cash on Delivery', 'Bank Transfer', 'Advance Payment'],
  'Factory Pickup': ['Cash on Pickup', 'Bank Transfer', 'Advance Payment'],
};

const Checkout = () => {
  const { items, subtotal, clear } = useCart();
  const { user, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const savedAddress = user?.addresses?.[0]?.address || '';
  const [form, setForm] = useState({
    customerName: user?.name || '',
    phoneNumber: user?.phone || '',
    email: user?.email || '',
    deliveryType: 'Delivery',
    deliveryAddress: savedAddress,
    preferredDate: '',
    paymentMethod: 'Cash on Delivery',
    notes: '',
  });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [placed, setPlaced] = useState(false);

  if (items.length === 0 && !placed) return <Navigate to="/cart" replace />;

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const setType = (deliveryType) => setForm({ ...form, deliveryType, paymentMethod: PAYMENT[deliveryType][0] });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const res = await api.post('/orders', {
        ...form,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      setPlaced(true);
      clear();
      navigate('/order-success', { state: { order: res.data.order } });
    } catch (err) {
      setError(errorMessage(err, 'Could not place the order. Please try again or call us.'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Checkout" title="Delivery & payment" />
      <section className="pb-24">
        <form onSubmit={submit} className="container-x grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {!isLoggedIn && (
              <Notice type="info">
                <Link to="/login" state={{ from: '/checkout' }} className="font-bold underline">Log in</Link> to save this order to your account and track it later. You can also check out as a guest.
              </Notice>
            )}
            {error && <Notice type="error">{error}</Notice>}

            <div className="card p-6 md:p-8">
              <h2 className="font-heading text-lg font-bold text-slate-900">1. Your details</h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <label><span className="label">Full name *</span><input required name="customerName" className="input" value={form.customerName} onChange={update} /></label>
                <label><span className="label">Phone *</span><input required name="phoneNumber" className="input" placeholder="07X XXX XXXX" value={form.phoneNumber} onChange={update} /></label>
                <label className="sm:col-span-2"><span className="label">Email</span><input type="email" name="email" className="input" value={form.email} onChange={update} /></label>
              </div>
            </div>

            <div className="card p-6 md:p-8">
              <h2 className="font-heading text-lg font-bold text-slate-900">2. Delivery</h2>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {['Delivery', 'Factory Pickup'].map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setType(t)}
                    className={`rounded-xl border p-4 text-left transition ${form.deliveryType === t ? 'border-gold bg-gold/10' : 'border-slate-200 bg-slate-100'}`}
                  >
                    <p className="font-bold text-slate-900"><span className="inline-flex items-center gap-2">{t === 'Delivery' ? <><Truck className="h-4 w-4 text-gold-dark" /> Deliver to site</> : <><Factory className="h-4 w-4 text-gold-dark" /> Factory pickup</>}</span></p>
                    <p className="mt-1 text-xs text-slate-500">{t === 'Delivery' ? 'Charge confirmed after order' : 'No transport cost'}</p>
                  </button>
                ))}
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {form.deliveryType === 'Delivery' && (
                  <label className="sm:col-span-2"><span className="label">Delivery address *</span><textarea required rows="2" name="deliveryAddress" className="input" value={form.deliveryAddress} onChange={update} /></label>
                )}
                <label><span className="label">Preferred date</span><input type="date" name="preferredDate" className="input" value={form.preferredDate} onChange={update} /></label>
              </div>
            </div>

            <div className="card p-6 md:p-8">
              <h2 className="font-heading text-lg font-bold text-slate-900">3. Payment</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {PAYMENT[form.deliveryType].map((m) => (
                  <label key={m} className={`cursor-pointer rounded-xl border p-4 text-sm font-semibold ${form.paymentMethod === m ? 'border-gold bg-gold/10 text-slate-900' : 'border-slate-200 text-slate-600'}`}>
                    <input type="radio" name="paymentMethod" value={m} checked={form.paymentMethod === m} onChange={update} className="sr-only" />
                    {m}
                  </label>
                ))}
              </div>
              {form.paymentMethod !== 'Cash on Delivery' && form.paymentMethod !== 'Cash on Pickup' && (
                <p className="mt-4 text-sm text-slate-500">We&apos;ll send our bank details after confirming your order and delivery charge. Please don&apos;t pay before we confirm.</p>
              )}
              <label className="mt-5 block"><span className="label">Notes for us</span><textarea rows="2" name="notes" className="input" value={form.notes} onChange={update} /></label>
            </div>
          </div>

          <aside className="card p-6 h-fit space-y-3">
            <h2 className="font-heading text-xl font-bold text-slate-900">Your order</h2>
            {items.map((i) => (
              <div key={i.productId} className="flex justify-between gap-3 text-sm text-slate-600">
                <span>{i.name} {i.size} × {i.quantity.toLocaleString()}</span>
                <span className="whitespace-nowrap">{formatRs(i.price * i.quantity)}</span>
              </div>
            ))}
            <div className="border-t border-slate-200 pt-3 flex justify-between text-sm text-slate-600">
              <span>Delivery</span><span>{form.deliveryType === 'Delivery' ? 'To be confirmed' : 'Free (pickup)'}</span>
            </div>
            <div className="flex justify-between font-heading text-xl font-black text-slate-900"><span>Total</span><span>{formatRs(subtotal)}</span></div>
            <button disabled={sending} className="btn-gold w-full">{sending ? 'Placing order…' : 'Place order'}</button>
            <p className="text-xs text-slate-500">Prices and stock are checked again when we receive your order.</p>
          </aside>
        </form>
      </section>
    </div>
  );
};

export default Checkout;
