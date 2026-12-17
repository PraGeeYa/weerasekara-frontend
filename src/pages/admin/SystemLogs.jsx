import { useEffect, useMemo, useState } from 'react';
import { Eye, FilePlus2, FilePen, ScrollText, Trash2 } from 'lucide-react';
import { Notice } from '../../components/ui';
import api from '../../services/api';
import { Avatar, EmptyState, PageHead, Panel, SearchBox, Segmented, Skeleton, StatCard, TD, TableWrap, THead } from '../../components/admin/AdminUI';

const METHODS = {
  POST: { label: 'Created', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
  PUT: { label: 'Updated', cls: 'bg-blue-50 text-blue-700 ring-blue-600/20' },
  PATCH: { label: 'Updated', cls: 'bg-blue-50 text-blue-700 ring-blue-600/20' },
  DELETE: { label: 'Deleted', cls: 'bg-red-50 text-red-700 ring-red-600/20' },
  GET: { label: 'Viewed', cls: 'bg-slate-100 text-slate-600 ring-slate-500/20' },
};

const formatDate = (d) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const userOf = (log) => (typeof log.user === 'object' ? log.user?.email || log.user?.name || 'Unknown' : log.user || 'Unknown');
const dataOf = (data) => {
  if (!data) return '';
  const s = typeof data === 'object' ? JSON.stringify(data) : String(data);
  return s === '{}' ? '' : s;
};

const SystemLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [method, setMethod] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/logs')
      .then((response) => setLogs(Array.isArray(response.data) ? response.data : response.data.logs || []))
      .catch((err) => {
        console.error('Error fetching logs:', err);
        setError('Failed to load system logs. Please check your connection.');
      })
      .finally(() => setLoading(false));
  }, []);

  const count = (m) => logs.filter((l) => (m === 'PUT' ? ['PUT', 'PATCH'].includes(l.method) : l.method === m)).length;
  const shown = useMemo(() => {
    const q = search.toLowerCase();
    return logs
      .filter((l) => method === 'All' || l.method === method || (method === 'PUT' && l.method === 'PATCH'))
      .filter((l) => !q || `${userOf(l)} ${l.url} ${l.ipAddress} ${dataOf(l.dataChanged)}`.toLowerCase().includes(q));
  }, [logs, method, search]);

  return (
    <>
      <PageHead icon={ScrollText} title="Audit Logs" subtitle="Every admin action with user, IP address and the data that changed." />
      {error && <Notice type="error">{error}</Notice>}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard index={0} label="Created" value={count('POST')} icon={FilePlus2} tone="green" />
        <StatCard index={1} label="Updated" value={count('PUT')} icon={FilePen} tone="blue" />
        <StatCard index={2} label="Deleted" value={count('DELETE')} icon={Trash2} tone="red" />
      </div>

      <Panel index={3} bodyClass="">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <Segmented
            id="logs"
            value={method}
            onChange={setMethod}
            options={[
              { value: 'All', label: 'All', count: logs.length },
              { value: 'POST', label: 'Created', icon: FilePlus2 },
              { value: 'PUT', label: 'Updated', icon: FilePen },
              { value: 'DELETE', label: 'Deleted', icon: Trash2 },
              { value: 'GET', label: 'Viewed', icon: Eye },
            ]}
          />
          <SearchBox className="lg:w-72" value={search} onChange={setSearch} placeholder="User, URL, IP or data" />
        </div>
        {loading ? <Skeleton rows={6} /> : shown.length === 0 ? (
          <EmptyState icon={ScrollText} title="No activity found" text="Admin actions will be recorded here." />
        ) : (
          <TableWrap>
            <THead cols={['Time', 'User', 'Action', 'Target', 'Data changed']} />
            <tbody className="divide-y divide-slate-100">
              {shown.map((log) => {
                const m = METHODS[log.method] || { label: log.method, cls: 'bg-slate-100 text-slate-600 ring-slate-500/20' };
                const data = dataOf(log.dataChanged);
                return (
                  <tr key={log._id} className="transition hover:bg-slate-50/80">
                    <td className={`${TD} whitespace-nowrap text-slate-500`}>{formatDate(log.createdAt)}</td>
                    <td className={TD}>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={userOf(log)} className="h-8 w-8 text-[11px]" />
                        <div>
                          <p className="font-medium text-slate-900">{userOf(log)}</p>
                          <p className="font-mono text-[11px] text-slate-400">{log.ipAddress || 'N/A'}</p>
                        </div>
                      </div>
                    </td>
                    <td className={TD}><span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${m.cls}`}>{m.label}</span></td>
                    <td className={`${TD} font-mono text-xs text-slate-600`}>{log.url}</td>
                    <td className={`${TD} max-w-[320px]`}>
                      {data ? <code className="block truncate rounded-md bg-slate-50 px-2 py-1 font-mono text-[11px] text-slate-600 ring-1 ring-inset ring-slate-200" title={data}>{data}</code> : <span className="text-slate-300">—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}
      </Panel>
    </>
  );
};

export default SystemLogs;
