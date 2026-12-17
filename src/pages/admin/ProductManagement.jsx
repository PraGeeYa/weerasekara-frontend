import { useEffect, useState } from 'react';
import { Archive, BrickWall, Boxes, Pencil, Plus, Star, TriangleAlert, PackageX } from 'lucide-react';
import api from '../../services/api';
import { Notice, ProductImage } from '../../components/ui';
import {
  EmptyState, Field, Modal, PageHead, Panel, SearchBox, Skeleton, StatCard, TD, TableWrap, THead, useToast,
} from '../../components/admin/AdminUI';
import { CATEGORIES } from '../../data/site';
import { errorMessage, formatRs } from '../../utils/format';

const IMAGES = ['', '/stone.jpeg', '/stone 2.jpeg', '/Block.jpeg', '/gif block.gif'];
const EMPTY = {
  name: '', code: '', category: 'Concrete Blocks', size: '', price: '', unit: 'block', minOrder: 1, stockQty: 0,
  image: '', description: '', uses: '', specs: '', featured: false, inStock: true,
};

const toForm = (p) => ({
  ...EMPTY,
  ...p,
  uses: (p.uses || []).join(', '),
  specs: (p.specs || []).map((s) => `${s.label}: ${s.value}`).join('\n'),
});

const fromForm = (f) => ({
  ...f,
  price: Number(f.price),
  minOrder: Number(f.minOrder) || 1,
  stockQty: Number(f.stockQty) || 0,
  uses: f.uses.split(',').map((s) => s.trim()).filter(Boolean),
  specs: f.specs
    .split('\n')
    .map((line) => line.split(':'))
    .filter((parts) => parts.length >= 2 && parts[0].trim())
    .map(([label, ...rest]) => ({ label: label.trim(), value: rest.join(':').trim() })),
});

const Toggle = ({ checked, onChange, label }) => (
  <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-slate-700">
    <span className={`relative h-6 w-11 rounded-full transition ${checked ? 'bg-gold' : 'bg-slate-200'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
    </span>
    <input type="checkbox" className="sr-only" checked={checked} onChange={onChange} />
    {label}
  </label>
);

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [toArchive, setToArchive] = useState(null);
  const [formError, setFormError] = useState('');
  const { toast, toaster } = useToast();

  const load = () =>
    api.get('/products', { params: { all: 'true' } })
      .then((r) => setProducts(r.data))
      .catch((err) => toast(errorMessage(err), 'error'))
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: value });
  };

  const openNew = () => {
    setEditId(null);
    setForm(EMPTY);
    setFormError('');
    setShowForm(true);
  };

  const startEdit = (p) => {
    setEditId(p._id);
    setForm(toForm(p));
    setFormError('');
    setShowForm(true);
  };

  const submit = async (e) => {
    e?.preventDefault();
    try {
      if (editId) await api.put(`/products/${editId}`, fromForm(form));
      else await api.post('/products', fromForm(form));
      toast(editId ? 'Product updated.' : 'Product added.');
      setShowForm(false);
      load();
    } catch (err) {
      setFormError(errorMessage(err));
    }
  };

  const quickUpdate = async (p, data) => {
    try {
      await api.put(`/products/${p._id}`, data);
      toast(`${p.name} updated.`);
      load();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };

  const archive = async () => {
    const p = toArchive;
    setToArchive(null);
    try {
      await api.delete(`/products/${p._id}`);
      toast(`${p.name} archived.`);
      load();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };

  const active = products.filter((p) => !p.archived);
  const lowStock = active.filter((p) => p.stockQty < 100).length;
  const outOfStock = active.filter((p) => !p.inStock).length;
  const cats = ['All', ...new Set(products.map((p) => p.category))];
  const q = search.toLowerCase();
  const list = products
    .filter((p) => showArchived || !p.archived)
    .filter((p) => category === 'All' || p.category === category)
    .filter((p) => !q || `${p.name} ${p.size} ${p.code || ''}`.toLowerCase().includes(q));

  return (
    <>
      {toaster}
      <PageHead
        icon={BrickWall}
        title="Products & Stock"
        subtitle="Manage the catalogue, prices and stock shown on the website."
        actions={<button className="btn-dark !rounded-xl !px-4 !py-2.5" onClick={openNew}><Plus className="h-4 w-4" /> Add product</button>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard index={0} label="Active products" value={active.length} icon={Boxes} tone="slate" />
        <StatCard index={1} label="Featured on home page" value={active.filter((p) => p.featured).length} icon={Star} tone="gold" />
        <StatCard index={2} label="Low stock (< 100)" value={lowStock} icon={TriangleAlert} tone="gold" alert={lowStock > 0} hint={lowStock ? 'Consider restocking' : 'Stock levels OK'} />
        <StatCard index={3} label="Out of stock" value={outOfStock} icon={PackageX} tone="red" />
      </div>

      <Panel index={4} bodyClass="">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center">
          <div className="flex flex-1 flex-wrap gap-1.5">
            {cats.map((c) => (
              <button key={c} onClick={() => setCategory(c)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${category === c ? 'bg-charcoal text-white' : 'text-slate-600 hover:bg-slate-100'}`}>{c}</button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <input type="checkbox" className="h-4 w-4 accent-amber-500" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} /> Show archived
          </label>
          <SearchBox className="lg:w-64" value={search} onChange={setSearch} placeholder="Search products" />
        </div>
        {loading ? <Skeleton rows={5} /> : list.length === 0 ? (
          <EmptyState icon={BrickWall} title="No products found" text="Add a product or change the filters.">
            <button className="btn-dark !rounded-xl mt-4" onClick={openNew}><Plus className="h-4 w-4" /> Add product</button>
          </EmptyState>
        ) : (
          <TableWrap>
            <THead cols={['Product', 'Category', { label: 'Price', right: true }, 'Stock qty', 'Availability', '']} />
            <tbody className="divide-y divide-slate-100">
              {list.map((p) => (
                <tr key={p._id} className={`transition hover:bg-slate-50/80 ${p.archived ? 'opacity-50' : ''}`}>
                  <td className={TD}>
                    <div className="flex items-center gap-3">
                      <ProductImage product={p} compact className="h-12 w-12 shrink-0 rounded-xl" />
                      <div>
                        <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                          {p.name} {p.featured && <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />}
                        </p>
                        <p className="text-xs text-slate-400">{p.size}{p.code ? ` · ${p.code}` : ''}{p.archived ? ' · Archived' : ''}</p>
                      </div>
                    </div>
                  </td>
                  <td className={TD}><span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">{p.category}</span></td>
                  <td className={`${TD} text-right font-semibold text-slate-900`}>{formatRs(p.price)}<span className="text-xs font-normal text-slate-400"> /{p.unit || 'unit'}</span></td>
                  <td className={TD}>
                    <input
                      type="number"
                      min="0"
                      defaultValue={p.stockQty}
                      onBlur={(e) => Number(e.target.value) !== p.stockQty && quickUpdate(p, { stockQty: Number(e.target.value) })}
                      className={`input !w-24 !py-1.5 ${p.stockQty < 100 ? '!border-amber-300 !bg-amber-50' : ''}`}
                    />
                  </td>
                  <td className={TD}>
                    <button
                      onClick={() => quickUpdate(p, { inStock: !p.inStock })}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset transition ${p.inStock ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 hover:bg-emerald-100' : 'bg-red-50 text-red-700 ring-red-600/20 hover:bg-red-100'}`}
                      title="Click to toggle"
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${p.inStock ? 'bg-emerald-500' : 'bg-red-500'}`} />
                      {p.inStock ? 'In stock' : 'Out of stock'}
                    </button>
                  </td>
                  <td className={`${TD} whitespace-nowrap text-right`}>
                    <button onClick={() => startEdit(p)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900" title="Edit"><Pencil className="h-4 w-4" /></button>
                    {!p.archived && <button onClick={() => setToArchive(p)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600" title="Archive"><Archive className="h-4 w-4" /></button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Panel>

      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        size="max-w-3xl"
        icon={editId ? Pencil : Plus}
        tone="gold"
        title={editId ? 'Edit product' : 'New product'}
        subtitle="Shown on the website catalogue"
        footer={
          <>
            <button className="btn-ghost !rounded-xl" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn-dark !rounded-xl" form="product-form">{editId ? 'Save changes' : 'Add product'}</button>
          </>
        }
      >
        <form id="product-form" onSubmit={submit} className="space-y-5">
          {formError && <Notice type="error">{formError}</Notice>}
          <div className="flex gap-4">
            <ProductImage product={{ ...form, name: form.name || 'Preview' }} compact className="hidden h-24 w-24 shrink-0 rounded-xl sm:flex" />
            <div className="grid flex-1 gap-4 sm:grid-cols-3">
              <Field label="Name *" className="sm:col-span-2"><input required name="name" className="input" value={form.name} onChange={update} /></Field>
              <Field label="Product code"><input name="code" className="input" value={form.code} onChange={update} /></Field>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Category *" className="sm:col-span-2">
              <select name="category" className="input" value={form.category} onChange={update}>
                {CATEGORIES.map((c) => <option key={c.name}>{c.name}</option>)}
                {!CATEGORIES.some((c) => c.name === form.category) && <option>{form.category}</option>}
              </select>
            </Field>
            <Field label="Size *"><input required name="size" className="input" placeholder="6 inch" value={form.size} onChange={update} /></Field>
            <Field label="Unit"><input name="unit" className="input" placeholder="block" value={form.unit} onChange={update} /></Field>
            <Field label="Price *" hint="Rs"><input required type="number" min="0" name="price" className="input" value={form.price} onChange={update} /></Field>
            <Field label="Min. order"><input type="number" min="1" name="minOrder" className="input" value={form.minOrder} onChange={update} /></Field>
            <Field label="Stock qty" className="sm:col-span-2"><input type="number" min="0" name="stockQty" className="input" value={form.stockQty} onChange={update} /></Field>
          </div>
          <Field label="Photo">
            <div className="flex flex-col gap-2 sm:flex-row">
              <select className="input sm:!w-56" value={IMAGES.includes(form.image) ? form.image : 'custom'} onChange={(e) => setForm({ ...form, image: e.target.value === 'custom' ? form.image : e.target.value })}>
                {IMAGES.map((i) => <option key={i} value={i}>{i || 'No photo (placeholder)'}</option>)}
                <option value="custom">Custom URL…</option>
              </select>
              <input name="image" className="input" placeholder="/my-photo.jpeg or https://…" value={form.image} onChange={update} />
            </div>
          </Field>
          <Field label="Description"><textarea rows="2" name="description" className="input" value={form.description} onChange={update} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Recommended uses" hint="comma separated"><textarea rows="3" name="uses" className="input" value={form.uses} onChange={update} /></Field>
            <Field label="Specifications" hint="one per line, “Label: value”"><textarea rows="3" name="specs" className="input" value={form.specs} onChange={update} /></Field>
          </div>
          <div className="flex flex-wrap gap-6 rounded-xl bg-slate-50 p-4">
            <Toggle checked={form.inStock} onChange={(e) => setForm({ ...form, inStock: e.target.checked })} label="In stock" />
            <Toggle checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} label="Featured on home page" />
            {editId && <Toggle checked={Boolean(form.archived)} onChange={(e) => setForm({ ...form, archived: e.target.checked })} label="Archived" />}
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(toArchive)}
        onClose={() => setToArchive(null)}
        icon={Archive}
        tone="red"
        title="Archive product?"
        subtitle={toArchive ? `${toArchive.name} (${toArchive.size})` : ''}
        footer={
          <>
            <button className="btn-ghost !rounded-xl" onClick={() => setToArchive(null)}>Cancel</button>
            <button className="btn !rounded-xl bg-red-600 text-white hover:bg-red-700" onClick={archive}>Archive</button>
          </>
        }
      >
        <p className="text-sm text-slate-600">It will be hidden from the website. Past orders keep their details, and you can restore it later by editing it and switching off “Archived”.</p>
      </Modal>
    </>
  );
};

export default ProductManagement;
