import { Link } from 'react-router-dom';
import { Empty, PageHeader, ProductImage } from '../../components/ui';
import { useCart } from '../../context/CartContext';
import { formatRs } from '../../utils/format';
import { ArrowLeft, ArrowRight, ShoppingCart, Trash2 } from 'lucide-react';

const Cart = () => {
  const { items, subtotal, updateQuantity, removeItem } = useCart();

  return (
    <div>
      <PageHeader eyebrow="Your cart" title="Review your order" />
      <section className="pb-24">
        <div className="container-x">
          {items.length === 0 ? (
            <Empty icon={ShoppingCart} title="Your cart is empty">
              <Link to="/products" className="btn-gold mt-4">Browse products</Link>
            </Empty>
          ) : (
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-4">
                {items.map((i) => (
                  <div key={i.productId} className="card p-4 flex gap-4 items-center">
                    <ProductImage product={i} className="h-20 w-20 shrink-0 rounded-xl" />
                    <div className="flex-1 min-w-0">
                      <p className="font-heading font-bold text-slate-900 truncate">{i.name}</p>
                      <p className="text-sm text-slate-500">{i.size} · {formatRs(i.price)} / {i.unit || 'unit'}</p>
                      {i.quantity < i.minOrder && <p className="text-xs text-red-600">Minimum order is {i.minOrder}</p>}
                    </div>
                    <input
                      type="number"
                      min="1"
                      className="input !w-24 !py-2 text-center"
                      value={i.quantity}
                      onChange={(e) => updateQuantity(i.productId, e.target.value)}
                    />
                    <p className="hidden sm:block w-32 text-right font-bold text-slate-900">{formatRs(i.price * i.quantity)}</p>
                    <button onClick={() => removeItem(i.productId)} className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition hover:bg-red-50 hover:text-red-600" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
                <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"><ArrowLeft className="h-4 w-4" /> Continue shopping</Link>
              </div>
              <aside className="card p-6 h-fit space-y-4">
                <h2 className="font-heading text-xl font-bold text-slate-900">Order summary</h2>
                <div className="flex justify-between text-sm text-slate-600"><span>Products</span><span>{formatRs(subtotal)}</span></div>
                <div className="flex justify-between text-sm text-slate-600"><span>Delivery</span><span className="text-slate-500">Confirmed later</span></div>
                <div className="border-t border-slate-200 pt-4 flex justify-between font-heading text-xl font-black text-slate-900">
                  <span>Estimated total</span><span>{formatRs(subtotal)}</span>
                </div>
                <Link to="/checkout" className={`btn-gold w-full ${items.some((i) => i.quantity < i.minOrder) ? 'pointer-events-none opacity-50' : ''}`}>
                  Proceed to checkout <ArrowRight className="h-4 w-4" />
                </Link>
                <p className="text-xs text-slate-500">Large order? <Link to="/quote" className="text-gold-dark">Ask for a bulk quotation</Link>.</p>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Cart;
