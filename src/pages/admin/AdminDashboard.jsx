import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  AlertTriangle, ArrowRight, ArrowUpRight, BarChart3, BrickWall, CalendarDays, Clock, FileText, Inbox, Landmark,
  LayoutDashboard, Package, Plus, TrendingUp, Users, Wallet,
} from 'lucide-react';
import api from '../../services/api';
import { StatusBadge } from '../../components/ui';
import { Avatar, EmptyState, PageHead, Panel, Segmented, Skeleton, StatCard, rs } from '../../components/admin/AdminUI';
import { useAuth } from '../../context/AuthContext';
import { formatRsShort, orderRef } from '../../utils/format';

const PIE = ['#F59E0B', '#0EA5E9', '#10B981', '#8B5CF6', '#64748B', '#F43F5E', '#14B8A6'];
const axis = { fill: '#94A3B8', fontSize: 12 };
const tooltipStyle = {
  contentStyle: { borderRadius: 12, border: '1px solid #E2E8F0', boxShadow: '0 10px 30px -10px rgba(15,23,42,.2)', fontSize: 12 },
  labelStyle: { fontWeight: 700, color: '#0F172A' },
};
const money = (v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v);

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

const AdminDashboard = () => {
  const { displayName } = useAuth();
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('30');
  const [d, setD] = useState({ orders: [], quotes: [], inquiries: [], products: [], customers: [], employees: [], tx: [], balances: { cashier: 0, bossAccount: 0 } });

  useEffect(() => {
    const safe = (p, fallback = []) => p.then((r) => r.data).catch(() => fallback);
    Promise.all([
      safe(api.get('/orders')),
      safe(api.get('/quotations')),
      safe(api.get('/inquiries')),
      safe(api.get('/products', { params: { all: 'true' } })),
      safe(api.get('/auth/customers')),
      safe(api.get('/employees')),
      safe(api.get('/finance/transactions')),
      safe(api.get('/finance/balances'), { cashier: 0, bossAccount: 0 }),
    ])
      .then(([orders, quotes, inquiries, products, customers, employees, tx, balances]) =>
        setD({ orders, quotes, inquiries, products, customers, employees, tx, balances }),
      )
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const now = new Date();
    const live = d.orders.filter((o) => o.orderStatus !== 'Cancelled');
    const month = live.filter((o) => {
      const t = new Date(o.createdAt);
      return t.getMonth() === now.getMonth() && t.getFullYear() === now.getFullYear();
    });
    const byStatus = d.orders.reduce((a, o) => ({ ...a, [o.orderStatus]: (a[o.orderStatus] || 0) + 1 }), {});
    return {
      monthValue: month.reduce((s, o) => s + (o.totalAmount || 0), 0),
      monthCount: month.length,
      pending: byStatus.Pending || 0,
      statusData: Object.entries(byStatus).map(([name, value]) => ({ name, value })),
      newQuotes: d.quotes.filter((q) => q.status === 'Requested').length,
      newInquiries: d.inquiries.filter((i) => i.status === 'New').length,
      lowStock: d.products.filter((p) => !p.archived && (p.stockQty < 100 || !p.inStock)),
      activeProducts: d.products.filter((p) => !p.archived).length,
    };
  }, [d]);

  const cashFlow = useMemo(() => {
    const days = Number(range);
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (days - 1));
    const buckets = [];
    for (let i = 0; i < days; i += 1) {
      const t = new Date(start);
      t.setDate(start.getDate() + i);
      buckets.push({ key: t.toDateString(), date: t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), Income: 0, Expense: 0 });
    }
    const map = Object.fromEntries(buckets.map((b) => [b.key, b]));
    d.tx.forEach((tx) => {
      const b = map[new Date(tx.createdAt).toDateString()];
      if (!b) return;
      if (tx.type === 'income') b.Income += tx.amount;
      if (tx.type === 'expense') b.Expense += tx.amount;
    });
    const income = buckets.reduce((s, b) => s + b.Income, 0);
    const expense = buckets.reduce((s, b) => s + b.Expense, 0);
    return { data: buckets, income, expense };
  }, [d.tx, range]);

  const categories = useMemo(() => {
    const cat = {};
    d.tx.forEach((tx) => {
      if (tx.type === 'bank_transfer') return;
      cat[tx.category] = cat[tx.category] || { name: tx.category, Income: 0, Expense: 0 };
      if (tx.type === 'income') cat[tx.category].Income += tx.amount;
      if (tx.type === 'expense') cat[tx.category].Expense += tx.amount;
    });
    return Object.values(cat);
  }, [d.tx]);

  const attention = [
    { label: 'Pending orders', sub: 'Confirm stock & delivery', count: stats.pending, to: '/admin/orders', icon: Package, tone: 'text-amber-600 bg-amber-50' },
    { label: 'Quotation requests', sub: 'Waiting for prices', count: stats.newQuotes, to: '/admin/quotations', icon: FileText, tone: 'text-sky-600 bg-sky-50' },
    { label: 'New inquiries', sub: 'From the contact page', count: stats.newInquiries, to: '/admin/inquiries', icon: Inbox, tone: 'text-violet-600 bg-violet-50' },
    { label: 'Low / out of stock', sub: stats.lowStock.slice(0, 2).map((p) => `${p.name} ${p.size}`).join(', ') || 'All products stocked', count: stats.lowStock.length, to: '/admin/products', icon: AlertTriangle, tone: 'text-red-600 bg-red-50' },
  ];

  return (
    <>
      <PageHead
        icon={LayoutDashboard}
        title={`${greeting()}, ${displayName}`}
        subtitle="Here's what's happening at Weerasekara Concrete Work today."
        actions={
          <>
            <Link to="/admin/finance" className="btn-ghost !rounded-xl !px-4 !py-2.5"><Wallet className="h-4 w-4" /> Record transaction</Link>
            <Link to="/admin/products" className="btn-dark !rounded-xl !px-4 !py-2.5"><Plus className="h-4 w-4" /> Add product</Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard index={0} label="Orders this month" value={formatRsShort(stats.monthValue)} hint={`${stats.monthCount} order${stats.monthCount === 1 ? '' : 's'} placed`} icon={TrendingUp} tone="gold" to="/admin/orders" />
        <StatCard index={1} label="Pending orders" value={stats.pending} hint={stats.pending ? 'Needs confirmation' : 'All caught up'} alert={stats.pending > 0} icon={Clock} tone="violet" to="/admin/orders" />
        <StatCard index={2} label="Cash drawer" value={rs(d.balances.cashier)} hint="Cashier balance" icon={Wallet} tone="green" to="/admin/finance" />
        <StatCard index={3} label="Owner bank account" value={rs(d.balances.bossAccount)} hint="Total deposited" icon={Landmark} tone="blue" to="/admin/ledger" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total orders', value: d.orders.length, icon: Package, to: '/admin/orders' },
          { label: 'Customers', value: d.customers.length, icon: Users, to: '/admin/customers' },
          { label: 'Active products', value: stats.activeProducts, icon: BrickWall, to: '/admin/products' },
          { label: 'Staff members', value: d.employees.length, icon: Users, to: '/admin/employees' },
        ].map((s) => (
          <Link key={s.label} to={s.to} className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-soft transition hover:border-slate-300">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition group-hover:bg-charcoal group-hover:text-gold"><s.icon className="h-5 w-5" /></span>
            <div className="flex-1">
              <p className="font-heading text-xl font-extrabold text-slate-900">{loading ? '—' : s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover:text-slate-900" />
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel
          index={2}
          className="xl:col-span-2"
          title="Cash flow"
          subtitle="Income vs expenses recorded in Finance"
          icon={BarChart3}
          action={<Segmented id="range" value={range} onChange={setRange} options={[{ value: '7', label: '7 days' }, { value: '30', label: '30 days' }, { value: '90', label: '90 days' }, { value: '365', label: '1 year' }]} />}
        >
          <div className="mb-4 flex flex-wrap gap-6">
            <div>
              <p className="flex items-center gap-2 text-xs text-slate-500"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Income</p>
              <p className="font-heading text-xl font-extrabold text-slate-900">{rs(cashFlow.income)}</p>
            </div>
            <div>
              <p className="flex items-center gap-2 text-xs text-slate-500"><span className="h-2 w-2 rounded-full bg-amber-500" /> Expenses</p>
              <p className="font-heading text-xl font-extrabold text-slate-900">{rs(cashFlow.expense)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Net</p>
              <p className={`font-heading text-xl font-extrabold ${cashFlow.income - cashFlow.expense >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{rs(cashFlow.income - cashFlow.expense)}</p>
            </div>
          </div>
          <div className="h-[280px]">
            {loading ? <Skeleton rows={5} /> : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cashFlow.data} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10B981" stopOpacity={0.25} /><stop offset="100%" stopColor="#10B981" stopOpacity={0} /></linearGradient>
                    <linearGradient id="gEx" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#F59E0B" stopOpacity={0.25} /><stop offset="100%" stopColor="#F59E0B" stopOpacity={0} /></linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="date" tick={axis} axisLine={false} tickLine={false} minTickGap={24} />
                  <YAxis tick={axis} axisLine={false} tickLine={false} tickFormatter={money} />
                  <Tooltip {...tooltipStyle} formatter={(v) => rs(v)} />
                  <Area type="monotone" dataKey="Income" stroke="#10B981" strokeWidth={2.5} fill="url(#gIn)" />
                  <Area type="monotone" dataKey="Expense" stroke="#F59E0B" strokeWidth={2.5} fill="url(#gEx)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Panel>

        <Panel index={3} title="Needs attention" subtitle="Items waiting on you" icon={AlertTriangle} bodyClass="divide-y divide-slate-100">
          {attention.map((a) => (
            <Link key={a.label} to={a.to} className="group flex items-center gap-3 px-5 py-4 transition hover:bg-slate-50">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${a.tone}`}><a.icon className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">{a.label}</p>
                <p className="truncate text-xs text-slate-500">{a.sub}</p>
              </div>
              <span className={`min-w-[32px] rounded-full px-2.5 py-1 text-center text-xs font-bold ${a.count ? 'bg-charcoal text-white' : 'bg-slate-100 text-slate-400'}`}>{a.count}</span>
            </Link>
          ))}
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel
          index={4}
          className="xl:col-span-2"
          title="Recent orders"
          subtitle="Latest orders from the website"
          icon={Package}
          bodyClass=""
          action={<Link to="/admin/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900">View all <ArrowRight className="h-3.5 w-3.5" /></Link>}
        >
          {loading ? <Skeleton /> : d.orders.length === 0 ? (
            <EmptyState icon={Package} title="No orders yet" text="Orders placed on the website will appear here." />
          ) : (
            <div className="divide-y divide-slate-100">
              {d.orders.slice(0, 6).map((o) => (
                <Link to="/admin/orders" key={o._id} className="flex items-center gap-4 px-5 py-3.5 text-sm transition hover:bg-slate-50">
                  <Avatar name={o.customerName} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-900">{o.customerName}</p>
                    <p className="text-xs text-slate-500">{orderRef(o)} · {new Date(o.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</p>
                  </div>
                  <span className="hidden font-semibold text-slate-900 sm:block">{formatRsShort(o.totalAmount)}</span>
                  <StatusBadge status={o.orderStatus} />
                </Link>
              ))}
            </div>
          )}
        </Panel>

        <Panel index={5} title="Orders by status" icon={CalendarDays}>
          {stats.statusData.length === 0 ? (
            <EmptyState icon={Package} title="No data yet" />
          ) : (
            <>
              <div className="relative h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={stats.statusData} dataKey="value" innerRadius={62} outerRadius={88} paddingAngle={3} stroke="none">
                      {stats.statusData.map((s, i) => <Cell key={s.name} fill={PIE[i % PIE.length]} />)}
                    </Pie>
                    <Tooltip {...tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <p className="font-heading text-2xl font-extrabold text-slate-900">{d.orders.length}</p>
                  <p className="text-xs text-slate-500">orders</p>
                </div>
              </div>
              <ul className="mt-4 space-y-2 text-sm">
                {stats.statusData.map((s, i) => (
                  <li key={s.name} className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: PIE[i % PIE.length] }} />
                    <span className="flex-1 text-slate-600">{s.name}</span>
                    <span className="font-semibold text-slate-900">{s.value}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>
      </div>

      <Panel index={6} title="Cash flow by category" subtitle="All recorded income and expenses" icon={BarChart3}>
        <div className="h-[280px]">
          {loading ? <Skeleton rows={5} /> : categories.length === 0 ? (
            <EmptyState icon={BarChart3} title="No transactions yet" text="Record income and expenses in Finance to see them here." />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categories} margin={{ top: 5, right: 5, left: -10, bottom: 0 }} barGap={4}>
                <CartesianGrid vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} />
                <YAxis tick={axis} axisLine={false} tickLine={false} tickFormatter={money} />
                <Tooltip {...tooltipStyle} cursor={{ fill: '#F8FAFC' }} formatter={(v) => rs(v)} />
                <Bar dataKey="Income" fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={28} />
                <Bar dataKey="Expense" fill="#F59E0B" radius={[6, 6, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Panel>
    </>
  );
};

export default AdminDashboard;
