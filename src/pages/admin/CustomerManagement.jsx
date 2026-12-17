import { useEffect, useState } from 'react';
import { Crown, Phone, ShoppingBag, UserPlus, Users } from 'lucide-react';
import api from '../../services/api';
import { Notice } from '../../components/ui';
import { Avatar, EmptyState, PageHead, Panel, SearchBox, Skeleton, StatCard, TD, TableWrap, THead, rs } from '../../components/admin/AdminUI';
import { errorMessage, formatDate, formatRs } from '../../utils/format';

const CustomerManagement = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/auth/customers').then((r) => setCustomers(r.data)).catch((err) => setError(errorMessage(err))).finally(() => setLoading(false));
  }, []);

  const q = search.toLowerCase();
  const shown = customers.filter((c) => !q || `${c.name} ${c.email} ${c.phone} ${c.company}`.toLowerCase().includes(q));
  const [monthAgo] = useState(() => Date.now() - 30 * 864e5);
  const newThisMonth = customers.filter((c) => new Date(c.createdAt).getTime() > monthAgo).length;
  const totalSpent = customers.reduce((s, c) => s + (c.spent || 0), 0);
  const top = [...customers].sort((a, b) => (b.spent || 0) - (a.spent || 0))[0];

  return (
    <>
      <PageHead icon={Users} title="Customers" subtitle="Registered customer accounts. Guest orders appear under Orders only." />
      {error && <Notice type="error">{error}</Notice>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard index={0} label="Registered customers" value={customers.length} icon={Users} tone="slate" />
        <StatCard index={1} label="New in last 30 days" value={newThisMonth} icon={UserPlus} tone="green" />
        <StatCard index={2} label="Total spent" value={rs(totalSpent)} icon={ShoppingBag} tone="gold" />
        <StatCard index={3} label="Top customer" value={top?.spent ? top.name || top.email : '—'} hint={top?.spent ? formatRs(top.spent) : undefined} icon={Crown} tone="violet" />
      </div>

      <Panel index={4} bodyClass="">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-4">
          <p className="text-sm text-slate-500">{shown.length} of {customers.length}</p>
          <SearchBox className="w-full max-w-xs" value={search} onChange={setSearch} placeholder="Name, email, phone, company" />
        </div>
        {loading ? <Skeleton rows={5} /> : shown.length === 0 ? (
          <EmptyState icon={Users} title="No customers found" text={search ? 'Try another search.' : 'Customers who sign up on the website appear here.'} />
        ) : (
          <TableWrap>
            <THead cols={['Customer', 'Phone', 'Joined', { label: 'Orders', right: true }, { label: 'Total spent', right: true }, 'Last order']} />
            <tbody className="divide-y divide-slate-100">
              {shown.map((c) => (
                <tr key={c.id} className="transition hover:bg-slate-50/80">
                  <td className={TD}>
                    <div className="flex items-center gap-3">
                      <Avatar name={c.name || c.email} />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">{c.name || '—'}</p>
                        <p className="truncate text-xs text-slate-400">{c.email}{c.company ? ` · ${c.company}` : ''}</p>
                      </div>
                    </div>
                  </td>
                  <td className={TD}>{c.phone ? <a href={`tel:${c.phone}`} className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900"><Phone className="h-3.5 w-3.5" /> {c.phone}</a> : <span className="text-slate-300">—</span>}</td>
                  <td className={`${TD} text-slate-500`}>{formatDate(c.createdAt)}</td>
                  <td className={`${TD} text-right font-medium text-slate-900`}>{c.orders}</td>
                  <td className={`${TD} text-right font-semibold text-slate-900`}>{formatRs(c.spent)}</td>
                  <td className={`${TD} text-slate-500`}>{c.lastOrder ? formatDate(c.lastOrder) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Panel>
    </>
  );
};

export default CustomerManagement;
