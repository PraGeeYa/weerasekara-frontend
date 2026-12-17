import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, PackageSearch, Search } from 'lucide-react';
import { Empty, Notice, PageHeader, ProductCard } from '../../components/ui';
import { useProducts } from '../../hooks/useProducts';

const SORTS = {
  featured: { label: 'Featured', fn: (a, b) => Number(b.featured) - Number(a.featured) },
  'price-asc': { label: 'Price: low to high', fn: (a, b) => a.price - b.price },
  'price-desc': { label: 'Price: high to low', fn: (a, b) => b.price - a.price },
  name: { label: 'Name A–Z', fn: (a, b) => a.name.localeCompare(b.name) },
};

const Skeleton = () => (
  <div className="card overflow-hidden">
    <div className="h-56 animate-pulse bg-slate-100" />
    <div className="space-y-3 p-5">
      <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
      <div className="h-5 w-2/3 animate-pulse rounded bg-slate-100" />
      <div className="h-6 w-1/2 animate-pulse rounded bg-slate-100" />
    </div>
  </div>
);

const Products = () => {
  const { products, loading, offline } = useProducts();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const category = params.get('category') || 'All';

  const categories = useMemo(() => ['All', ...new Set(products.map((p) => p.category))], [products]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => category === 'All' || p.category === category)
      .filter((p) => !inStockOnly || p.inStock)
      .filter((p) => !q || `${p.name} ${p.size} ${p.category} ${p.code || ''}`.toLowerCase().includes(q))
      .sort(SORTS[sort].fn);
  }, [products, category, inStockOnly, search, sort]);

  const setCategory = (c) => {
    if (c === 'All') params.delete('category');
    else params.set('category', c);
    setParams(params, { replace: true });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Product catalogue"
        title="Concrete products for every build"
        subtitle="Blocks, paving, rings, pipes, posts and precast items. Prices are per unit and exclude delivery."
      />
      <section className="pb-24">
        <div className="container-x">
          {offline && (
            <div className="mb-6">
              <Notice type="warn">We couldn&apos;t reach the server, so you&apos;re seeing our standard list. Call us to confirm current prices.</Notice>
            </div>
          )}

          {/* Sticky filter bar */}
          <div className="sticky top-16 z-30 -mx-4 bg-white/90 px-4 py-4 backdrop-blur-xl sm:mx-0 sm:px-0">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
              <div className="relative lg:w-72">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input className="input !rounded-full !pl-11" placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <div className="flex flex-1 flex-wrap gap-2">
                {categories.map((c) => (
                  <button key={c} onClick={() => setCategory(c)} className={category === c ? 'chip-on' : 'chip-off'}>
                    {c}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <label className="flex cursor-pointer items-center gap-2 whitespace-nowrap text-sm text-slate-600">
                  <input type="checkbox" className="h-4 w-4 rounded accent-amber-500" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
                  In stock
                </label>
                <select className="input !w-auto !rounded-full !py-2.5" value={sort} onChange={(e) => setSort(e.target.value)}>
                  {Object.entries(SORTS).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-500">{loading ? 'Loading products…' : `Showing ${shown.length} product${shown.length === 1 ? '' : 's'}`}</p>

          <motion.div layout className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {loading && products.length === 0
              ? [1, 2, 3, 4].map((i) => <Skeleton key={i} />)
              : (
                <AnimatePresence mode="popLayout">
                  {shown.map((p) => (
                    <motion.div
                      key={p._id}
                      layout
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ProductCard product={p} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
          </motion.div>
          {!loading && shown.length === 0 && (
            <div className="mt-6">
              <Empty icon={PackageSearch} title="No products match your search">
                Try another category, or{' '}
                <Link to="/quote" className="font-semibold text-slate-900 underline">request a custom product</Link>.
              </Empty>
            </div>
          )}

          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl bg-charcoal p-8 md:flex-row md:items-center md:p-10">
            <div>
              <h2 className="font-heading text-2xl font-bold !text-white">Need thousands of blocks?</h2>
              <p className="mt-1 text-slate-400">Get special bulk pricing with delivery included in the quote.</p>
            </div>
            <Link to="/quote" className="btn-gold group">Request bulk quotation <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Products;
