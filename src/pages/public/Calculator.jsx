import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, BrickWall, Check, Fence, FileText, Grid3x3, Info, Layers, ShoppingCart } from 'lucide-react';
import { PageHeader } from '../../components/ui';
import { useProducts } from '../../hooks/useProducts';
import { useCart } from '../../context/CartContext';
import { blocksForWall, concreteVolume, fencePosts, pavingForArea } from '../../utils/calculators';
import { formatRsShort } from '../../utils/format';

const TABS = [
  { id: 'blocks', label: 'Block wall', icon: BrickWall },
  { id: 'paving', label: 'Paving', icon: Grid3x3 },
  { id: 'concrete', label: 'Concrete volume', icon: Layers },
  { id: 'posts', label: 'Fence posts', icon: Fence },
];

const Field = ({ label, value, onChange, suffix }) => (
  <label className="block">
    <span className="label">{label}</span>
    <div className="relative">
      <input type="number" min="0" step="any" className="input !pr-14" value={value} onChange={(e) => onChange(e.target.value)} />
      {suffix && <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">{suffix}</span>}
    </div>
  </label>
);

const Hint = ({ children }) => (
  <p className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-500 sm:col-span-full"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />{children}</p>
);

const AddButton = ({ product, quantity }) => {
  const { addItem } = useCart();
  const [done, setDone] = useState(false);
  if (!product || !quantity) return null;
  if (done) {
    return <Link to="/cart" className="btn-gold mt-6 w-full"><Check className="h-4 w-4" /> Added – view cart</Link>;
  }
  return (
    <button className="btn-gold mt-6 w-full" onClick={() => { addItem(product, quantity); setDone(true); }}>
      <ShoppingCart className="h-4 w-4" /> Add {quantity.toLocaleString()} to cart
    </button>
  );
};

const Result = ({ label, value, sub, children }) => (
  <div className="relative overflow-hidden rounded-3xl bg-charcoal p-8 text-white shadow-lift">
    <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/20 blur-3xl" />
    <p className="relative text-xs font-semibold uppercase tracking-wider text-gold">{label}</p>
    <AnimatePresence mode="wait">
      <motion.p key={value} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="relative mt-2 font-heading text-6xl font-black">
        {value}
      </motion.p>
    </AnimatePresence>
    {sub && <p className="relative mt-1 text-sm text-slate-400">{sub}</p>}
    <div className="relative">{children}</div>
  </div>
);

const Calculator = () => {
  const { products } = useProducts();
  const [tab, setTab] = useState('blocks');

  const blockProducts = products.filter((p) => p.category === 'Concrete Blocks' || p.category === 'Block Gal');
  const [blockId, setBlockId] = useState('');
  const [wall, setWall] = useState({ length: 30, height: 10, openings: 50, wastage: 5 });
  const block = blockProducts.find((p) => p._id === blockId) || blockProducts.find((p) => /6/.test(p.size)) || blockProducts[0];
  const blockResult = blocksForWall({ length: wall.length, height: wall.height, openings: wall.openings, wastagePct: wall.wastage });

  const paver = products.find((p) => p.category === 'Interlocking Blocks');
  const [pave, setPave] = useState({ length: 20, width: 12, wastage: 5 });
  const paveResult = pavingForArea({ length: pave.length, width: pave.width, wastagePct: pave.wastage });

  const [slab, setSlab] = useState({ length: 20, width: 15, thickness: 4 });
  const vol = useMemo(() => concreteVolume({ length: slab.length, width: slab.width, thicknessIn: slab.thickness }), [slab]);

  const post = products.find((p) => p.category === 'Concrete Posts');
  const [fence, setFence] = useState({ length: 200, spacing: 8 });
  const postResult = fencePosts(fence);

  return (
    <div>
      <PageHeader eyebrow="Smart calculator" title="How much material do you need?" subtitle="Estimate blocks, paving, concrete and fence posts for your project in seconds." />
      <section className="pb-24">
        <div className="container-x">
          <div className="inline-flex flex-wrap gap-1 rounded-full bg-slate-100 p-1.5">
            {TABS.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} className="relative rounded-full px-5 py-2.5 text-sm font-semibold">
                {tab === t.id && <motion.span layoutId="calc-tab" className="absolute inset-0 rounded-full bg-white shadow-soft" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className={`relative inline-flex items-center gap-2 ${tab === t.id ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'}`}>
                  <t.icon className="h-4 w-4" /> {t.label}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-5">
            <div className="card p-6 md:p-8 lg:col-span-3">
              <AnimatePresence mode="wait">
                <motion.div key={tab} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}>
                  {tab === 'blocks' && (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label="Wall length" suffix="ft" value={wall.length} onChange={(v) => setWall({ ...wall, length: v })} />
                      <Field label="Wall height" suffix="ft" value={wall.height} onChange={(v) => setWall({ ...wall, height: v })} />
                      <Field label="Door & window area" suffix="sq ft" value={wall.openings} onChange={(v) => setWall({ ...wall, openings: v })} />
                      <label className="block">
                        <span className="label">Block type</span>
                        <select className="input" value={block?._id || ''} onChange={(e) => setBlockId(e.target.value)}>
                          {blockProducts.map((p) => (
                            <option key={p._id} value={p._id}>{p.name} – {p.size} ({formatRsShort(p.price)})</option>
                          ))}
                        </select>
                      </label>
                      <div className="sm:col-span-2">
                        <span className="label">Extra blocks / wastage</span>
                        <div className="grid grid-cols-4 gap-2">
                          {[0, 5, 10, 15].map((w) => (
                            <button key={w} onClick={() => setWall({ ...wall, wastage: w })} className={`rounded-xl py-3 text-sm font-semibold transition-all ${Number(wall.wastage) === w ? 'bg-charcoal text-white shadow-soft' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                              {w}%
                            </button>
                          ))}
                        </div>
                      </div>
                      <Hint>Nominal block face 16 × 8 inches, including the mortar joint. Wall area {blockResult.area.toLocaleString()} sq ft.</Hint>
                    </div>
                  )}
                  {tab === 'paving' && (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label="Area length" suffix="ft" value={pave.length} onChange={(v) => setPave({ ...pave, length: v })} />
                      <Field label="Area width" suffix="ft" value={pave.width} onChange={(v) => setPave({ ...pave, width: v })} />
                      <Field label="Wastage" suffix="%" value={pave.wastage} onChange={(v) => setPave({ ...pave, wastage: v })} />
                      <Hint>Based on about 4.5 interlocking blocks per sq ft. Area {paveResult.area.toLocaleString()} sq ft.</Hint>
                    </div>
                  )}
                  {tab === 'concrete' && (
                    <div className="grid gap-5 sm:grid-cols-3">
                      <Field label="Length" suffix="ft" value={slab.length} onChange={(v) => setSlab({ ...slab, length: v })} />
                      <Field label="Width" suffix="ft" value={slab.width} onChange={(v) => setSlab({ ...slab, width: v })} />
                      <Field label="Thickness" suffix="in" value={slab.thickness} onChange={(v) => setSlab({ ...slab, thickness: v })} />
                      <Hint>Volume of wet concrete for a slab or floor. Add 5–10% for spillage and uneven ground.</Hint>
                    </div>
                  )}
                  {tab === 'posts' && (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label="Fence length" suffix="ft" value={fence.length} onChange={(v) => setFence({ ...fence, length: v })} />
                      <Field label="Post spacing" suffix="ft" value={fence.spacing} onChange={(v) => setFence({ ...fence, spacing: v })} />
                      <Hint>Includes one extra post for the end of the run. Add posts for corners and gates.</Hint>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="lg:col-span-2">
              {tab === 'blocks' && (
                <Result label="Required blocks" value={blockResult.total.toLocaleString()} sub={`Including ${wall.wastage}% extra blocks`}>
                  {block && (
                    <div className="mt-6 border-t border-white/10 pt-5">
                      <p className="text-sm text-slate-400">Estimated material cost</p>
                      <p className="font-heading text-3xl font-black">{formatRsShort(blockResult.total * block.price)}</p>
                      <p className="text-xs text-slate-500">at {formatRsShort(block.price)} per block</p>
                    </div>
                  )}
                  <AddButton product={block} quantity={blockResult.total} />
                </Result>
              )}
              {tab === 'paving' && (
                <Result label="Paving blocks" value={paveResult.total.toLocaleString()} sub={paver ? `≈ ${formatRsShort(paveResult.total * paver.price)} at ${formatRsShort(paver.price)} each` : ''}>
                  <AddButton product={paver} quantity={paveResult.total} />
                </Result>
              )}
              {tab === 'concrete' && <Result label="Concrete needed" value={`${vol.cubicM.toFixed(2)} m³`} sub={`${vol.cubicFt.toFixed(1)} cubic feet`} />}
              {tab === 'posts' && (
                <Result label="Fence posts" value={postResult.total.toLocaleString()} sub={post ? `≈ ${formatRsShort(postResult.total * post.price)} at ${formatRsShort(post.price)} each` : ''}>
                  <AddButton product={post} quantity={postResult.total} />
                </Result>
              )}
              <p className="mt-4 text-xs leading-relaxed text-slate-500">These are estimates. Please confirm quantities with your contractor or mason before ordering.</p>
              <Link to="/quote" className="btn-outline mt-4 w-full group"><FileText className="h-4 w-4" /> Need a bulk price? Request a quote <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Calculator;
