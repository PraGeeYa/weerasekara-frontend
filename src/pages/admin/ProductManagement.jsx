import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Notice, ProductImage } from '../../components/ui';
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

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => api.get('/products', { params: { all: 'true' } }).then((r) => setProducts(r.data)).catch((err) => setMsg({ type: 'error', text: errorMessage(err) }));
  useEffect(() => {
    load();
  }, []);

  const update = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: value });
  };

  const startEdit = (p) => {
    setEditId(p._id);
    setForm(toForm(p));
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reset = () => {
    setEditId(null);
    setForm(EMPTY);
    setShowForm(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editId) await api.put(`/products/${editId}`, fromForm(form));
      else await api.post('/products', fromForm(form));
      setMsg({ type: 'success', text: editId ? 'Product updated.' : 'Product added.' });
      reset();
      load();
    } catch (err) {
      setMsg({ type: 'error', text: errorMessage(err) });
    }
  };

  const quickUpdate = async (p, data) => {
    try {
      await api.put(`/products/${p._id}`, data);
      load();
    } catch (err) {
      setMsg({ type: 'error', text: errorMessage(err) });
    }
  };

  const archive = async (p) => {
    if (!window.confirm(`Archive ${p.name} (${p.size})? It will be hidden from the website.`)) return;
    await api.delete(`/products/${p._id}`).catch((err) => setMsg({ type: 'error', text: errorMessage(err) }));
    load();
  };

  const list = products.filter((p) => showArchived || !p.archived);
  const lowStock = products.filter((p) => !p.archived && p.stockQty > 0 && p.stockQty < 100).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-black">Products & Stock</h1>
          <p className="text-sm text-slate-400">{products.filter((p) => !p.archived).length} active products{lowStock ? ` · ${lowStock} low on stock` : ''}</p>
        </div>
        <button className="btn-gold" onClick={() => (showForm ? reset() : setShowForm(true))}>{showForm ? 'Close form' : '+ Add product'}</button>
      </div>
      {msg.text && <Notice type={msg.type}>{msg.text}</Notice>}

      {showForm && (
        <form onSubmit={submit} className="card p-6 grid gap-4 md:grid-cols-4">
          <h2 className="md:col-span-4 font-heading text-lg font-bold">{editId ? 'Edit product' : 'New product'}</h2>
          <label className="md:col-span-2"><span className="label">Name *</span><input required name="name" className="input" value={form.name} onChange={update} /></label>
          <label><span className="label">Product code</span><input name="code" className="input" value={form.code} onChange={update} /></label>
          <label>
            <span className="label">Category *</span>
            <select name="category" className="input" value={form.category} onChange={update}>
              {CATEGORIES.map((c) => <option key={c.name} className="bg-slate-900">{c.name}</option>)}
              {!CATEGORIES.some((c) => c.name === form.category) && <option className="bg-slate-900">{form.category}</option>}
            </select>
          </label>
          <label><span className="label">Size *</span><input required name="size" className="input" placeholder="6 inch" value={form.size} onChange={update} /></label>
          <label><span className="label">Price (Rs) *</span><input required type="number" min="0" name="price" className="input" value={form.price} onChange={update} /></label>
          <label><span className="label">Unit</span><input name="unit" className="input" placeholder="block" value={form.unit} onChange={update} /></label>
          <label><span className="label">Min. order</span><input type="number" min="1" name="minOrder" className="input" value={form.minOrder} onChange={update} /></label>
          <label><span className="label">Stock qty</span><input type="number" min="0" name="stockQty" className="input" value={form.stockQty} onChange={update} /></label>
          <label className="md:col-span-3">
            <span className="label">Image</span>
            <div className="flex gap-2">
              <select className="input !w-48" value={IMAGES.includes(form.image) ? form.image : 'custom'} onChange={(e) => setForm({ ...form, image: e.target.value === 'custom' ? form.image : e.target.value })}>
                {IMAGES.map((i) => <option key={i} value={i} className="bg-slate-900">{i || 'No photo (placeholder)'}</option>)}
                <option value="custom" className="bg-slate-900">Custom URL…</option>
              </select>
              <input name="image" className="input" placeholder="/my-photo.jpeg or https://…" value={form.image} onChange={update} />
            </div>
          </label>
          <label className="md:col-span-4"><span className="label">Description</span><textarea rows="2" name="description" className="input" value={form.description} onChange={update} /></label>
          <label className="md:col-span-2"><span className="label">Recommended uses (comma separated)</span><textarea rows="3" name="uses" className="input" value={form.uses} onChange={update} /></label>
          <label className="md:col-span-2"><span className="label">Specifications (one per line, “Label: value”)</span><textarea rows="3" name="specs" className="input" value={form.specs} onChange={update} /></label>
          <div className="md:col-span-4 flex flex-wrap items-center gap-6 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" name="inStock" className="accent-amber-500" checked={form.inStock} onChange={update} /> In stock</label>
            <label className="flex items-center gap-2"><input type="checkbox" name="featured" className="accent-amber-500" checked={form.featured} onChange={update} /> Featured on home page</label>
            {editId && <label className="flex items-center gap-2"><input type="checkbox" name="archived" className="accent-amber-500" checked={Boolean(form.archived)} onChange={update} /> Archived</label>}
            <button className="btn-gold ml-auto">{editId ? 'Save changes' : 'Add product'}</button>
          </div>
        </form>
      )}

      <div className="flex justify-end">
        <label className="flex items-center gap-2 text-sm text-slate-400"><input type="checkbox" className="accent-amber-500" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} /> Show archived</label>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-slate-400 border-b border-white/10">
            <tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Status</th><th className="p-3" /></tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {list.map((p) => (
              <tr key={p._id} className={p.archived ? 'opacity-50' : ''}>
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <ProductImage product={p} className="h-12 w-12 rounded-lg shrink-0 [&>span:first-child]:text-xl [&>span:last-child]:hidden" />
                    <div>
                      <p className="font-semibold text-white">{p.name}</p>
                      <p className="text-xs text-slate-400">{p.size}{p.code ? ` · ${p.code}` : ''}{p.featured ? ' · ⭐' : ''}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3 text-slate-300">{p.category}</td>
                <td className="p-3 text-white">{formatRs(p.price)}</td>
                <td className="p-3">
                  <input
                    type="number"
                    min="0"
                    defaultValue={p.stockQty}
                    onBlur={(e) => Number(e.target.value) !== p.stockQty && quickUpdate(p, { stockQty: Number(e.target.value) })}
                    className={`input !w-24 !py-1.5 ${p.stockQty < 100 ? '!border-amber-500/50' : ''}`}
                  />
                </td>
                <td className="p-3">
                  <button onClick={() => quickUpdate(p, { inStock: !p.inStock })} className={`rounded-full px-2.5 py-1 text-xs font-bold ${p.inStock ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'}`}>
                    {p.inStock ? 'In stock' : 'Out of stock'}
                  </button>
                </td>
                <td className="p-3 text-right whitespace-nowrap">
                  <button onClick={() => startEdit(p)} className="font-bold text-gold mr-3">Edit</button>
                  {!p.archived && <button onClick={() => archive(p)} className="text-slate-400 hover:text-red-300">Archive</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductManagement;
