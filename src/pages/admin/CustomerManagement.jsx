import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Notice } from '../../components/ui';
import { errorMessage, formatDate, formatRs } from '../../utils/format';

const CustomerManagement = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/auth/customers').then((r) => setCustomers(r.data)).catch((err) => setError(errorMessage(err)));
  }, []);

  const q = search.toLowerCase();
  const shown = customers.filter((c) => !q || `${c.name} ${c.email} ${c.phone} ${c.company}`.toLowerCase().includes(q));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-black">Customers</h1>
        <p className="text-sm text-slate-400">{customers.length} registered customers. Guest orders appear under Orders only.</p>
      </div>
      {error && <Notice type="error">{error}</Notice>}
      <input className="input max-w-sm" placeholder="Search customers" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-slate-400 border-b border-white/10">
            <tr><th className="p-3">Customer</th><th className="p-3">Phone</th><th className="p-3">Joined</th><th className="p-3">Orders</th><th className="p-3">Total spent</th><th className="p-3">Last order</th></tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {shown.map((c) => (
              <tr key={c.id} className="hover:bg-white/5">
                <td className="p-3"><p className="font-semibold text-white">{c.name || '—'}</p><p className="text-xs text-slate-400">{c.email}{c.company ? ` · ${c.company}` : ''}</p></td>
                <td className="p-3 text-slate-300">{c.phone ? <a href={`tel:${c.phone}`} className="hover:text-gold">{c.phone}</a> : '—'}</td>
                <td className="p-3 text-slate-300">{formatDate(c.createdAt)}</td>
                <td className="p-3 text-white">{c.orders}</td>
                <td className="p-3 text-white">{formatRs(c.spent)}</td>
                <td className="p-3 text-slate-300">{formatDate(c.lastOrder)}</td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan="6" className="p-6 text-center text-slate-400">No customers found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CustomerManagement;
