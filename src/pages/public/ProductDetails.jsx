import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Calculator, Check, ChevronRight, CircleCheck, FileText, Minus, PackageSearch, Plus, ShieldCheck, ShoppingCart, Truck } from 'lucide-react';
import { Empty, ProductCard, ProductImage } from '../../components/ui';
import { Reveal, Stagger, StaggerItem } from '../../components/motion';
import { findProduct, useProducts } from '../../hooks/useProducts';
import { useCart } from '../../context/CartContext';
import { formatRs } from '../../utils/format';

const ProductDetails = () => {
  const { id } = useParams();
  const { products, loading } = useProducts();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const product = findProduct(products, id);
  const [qty, setQty] = useState('');
  const [added, setAdded] = useState(false);

  if (loading && !product) return <div className="container-x pt-40 pb-24 text-slate-500">Loading product…</div>;
  if (!product) {
    return (
      <div className="container-x pt-40 pb-24">
        <Empty icon={PackageSearch} title="Product not found">
          <Link to="/products" className="font-semibold text-slate-900 underline">Back to products</Link>
        </Empty>
      </div>
    );
  }

  const min = product.minOrder || 1;
  const quantity = Number(qty || min);
  const belowMin = quantity < min;
  const related = products.filter((p) => p.category === product.category && p._id !== product._id).slice(0, 4);
  const step = min >= 50 ? 50 : 1;

  const add = (goToCart) => {
    addItem(product, quantity);
    if (goToCart) navigate('/cart');
    else {
      setAdded(true);
      setTimeout(() => setAdded(false), 2200);
    }
  };

  return (
    <div className="pt-28 pb-24">
      <div className="container-x">
        <nav className="flex items-center gap-1.5 text-sm text-slate-500">
          <Link to="/products" className="hover:text-slate-900">Products</Link>
          <ChevronRight className="h-4 w-4" />
          <Link to={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-slate-900">{product.category}</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-slate-900">{product.name}</span>
        </nav>

        <div className="mt-8 grid gap-12 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} className="lg:sticky lg:top-28 lg:self-start">
            <div className="overflow-hidden rounded-3xl bg-slate-100 shadow-soft">
              <ProductImage product={product} className="h-[420px] w-full md:h-[540px]" />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}>
            <p className="eyebrow">{product.category}</p>
            <h1 className="mt-3 font-heading text-4xl font-black tracking-tight md:text-5xl">{product.name}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold ${product.inStock ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${product.inStock ? 'bg-emerald-500' : 'bg-red-500'}`} />
                {product.inStock ? 'In stock' : 'Out of stock'}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">Size: <b className="text-slate-900">{product.size}</b></span>
              {product.code && <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">Code: <b className="text-slate-900">{product.code}</b></span>}
            </div>

            <p className="mt-8 font-heading text-4xl font-black text-slate-900">
              {formatRs(product.price)} <span className="text-base font-medium text-slate-400">per {product.unit || 'unit'}</span>
            </p>
            {product.description && <p className="lead mt-4">{product.description}</p>}

            <div className="mt-8 card p-6">
              <div className="grid gap-6 sm:grid-cols-2 sm:items-end">
                <div>
                  <span className="label">Required quantity</span>
                  <div className="flex items-center rounded-full border border-slate-200 bg-slate-50 p-1">
                    <button type="button" onClick={() => setQty(String(Math.max(min, quantity - step)))} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white" aria-label="Decrease">
                      <Minus className="h-4 w-4" />
                    </button>
                    <input
                      type="number"
                      min={min}
                      className="w-full bg-transparent text-center font-semibold text-slate-900 outline-none"
                      value={qty === '' ? min : qty}
                      onChange={(e) => setQty(e.target.value)}
                    />
                    <button type="button" onClick={() => setQty(String(quantity + step))} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white" aria-label="Increase">
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="sm:text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Estimated subtotal</p>
                  <motion.p key={quantity} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="font-heading text-3xl font-black text-slate-900">
                    {formatRs(product.price * (quantity || 0))}
                  </motion.p>
                </div>
              </div>
              {min > 1 && <p className={`mt-3 text-xs ${belowMin ? 'text-red-600' : 'text-slate-500'}`}>Minimum order: {min} {product.unit}s</p>}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <button className="btn-gold !py-3.5" disabled={!product.inStock || belowMin} onClick={() => add(false)}>
                  <AnimatePresence mode="wait" initial={false}>
                    {added ? (
                      <motion.span key="ok" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} className="inline-flex items-center gap-2">
                        <Check className="h-4 w-4" /> Added to cart
                      </motion.span>
                    ) : (
                      <motion.span key="add" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} className="inline-flex items-center gap-2">
                        <ShoppingCart className="h-4 w-4" /> Add to cart
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
                <button className="btn-dark !py-3.5" disabled={!product.inStock || belowMin} onClick={() => add(true)}>Buy now</button>
              </div>
              <Link to={`/quote?product=${encodeURIComponent(product.slug || product._id)}&qty=${quantity}`} className="btn-outline mt-3 w-full">
                <FileText className="h-4 w-4" /> Request bulk order quotation
              </Link>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, text: 'Properly cured' },
                { icon: Truck, text: 'Site delivery' },
                { icon: CircleCheck, text: 'Pay after we confirm' },
              ].map((b) => (
                <div key={b.text} className="flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  <b.icon className="h-4 w-4 text-gold-dark" /> {b.text}
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-400">Delivery charges are not included and are confirmed after you order.</p>
          </motion.div>
        </div>

        <div className="mt-20 grid gap-6 lg:grid-cols-2">
          {product.specs?.length > 0 && (
            <Reveal className="card p-8">
              <h2 className="font-heading text-xl font-bold">Specifications</h2>
              <dl className="mt-5 divide-y divide-slate-100">
                {product.specs.map((s) => (
                  <div key={s.label} className="flex justify-between py-3.5 text-sm">
                    <dt className="text-slate-500">{s.label}</dt>
                    <dd className="font-semibold text-slate-900">{s.value}</dd>
                  </div>
                ))}
                <div className="flex justify-between py-3.5 text-sm">
                  <dt className="text-slate-500">Minimum order</dt>
                  <dd className="font-semibold text-slate-900">{min}</dd>
                </div>
              </dl>
            </Reveal>
          )}
          {product.uses?.length > 0 && (
            <Reveal delay={0.1} className="card p-8">
              <h2 className="font-heading text-xl font-bold">Recommended uses</h2>
              <ul className="mt-5 space-y-3">
                {product.uses.map((u) => (
                  <li key={u} className="flex items-center gap-3 text-slate-700"><CircleCheck className="h-5 w-5 text-gold-dark" />{u}</li>
                ))}
              </ul>
              {product.category === 'Concrete Blocks' && (
                <Link to="/calculator" className="btn-outline mt-8"><Calculator className="h-4 w-4" /> Calculate how many you need</Link>
              )}
            </Reveal>
          )}
        </div>

        {related.length > 0 && (
          <div className="mt-20">
            <Reveal><h2 className="section-title">Related products</h2></Reveal>
            <Stagger className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => <StaggerItem key={p._id}><ProductCard product={p} /></StaggerItem>)}
            </Stagger>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;
