import { useEffect, useState } from 'react';
import { CircleCheck, Clock, Inbox, Mail, MailOpen, MessageCircle, Phone } from 'lucide-react';
import api from '../../services/api';
import { Notice, StatusBadge } from '../../components/ui';
import { Avatar, EmptyState, PageHead, Panel, Segmented, StatCard, useToast } from '../../components/admin/AdminUI';
import { waLink } from '../../data/site';
import { errorMessage, formatDateTime } from '../../utils/format';

const STATUSES = ['New', 'In Progress', 'Resolved'];

const InquiryManagement = () => {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const { toast, toaster } = useToast();

  useEffect(() => {
    api.get('/inquiries').then((r) => setItems(r.data)).catch((err) => setError(errorMessage(err)));
  }, []);

  const setStatus = async (inq, status) => {
    try {
      const r = await api.patch(`/inquiries/${inq._id}`, { status });
      setItems(items.map((i) => (i._id === inq._id ? r.data.inquiry : i)));
      toast(`Marked as ${status}.`);
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };

  const count = (s) => items.filter((i) => i.status === s).length;
  const shown = items.filter((i) => filter === 'All' || i.status === filter);

  return (
    <>
      {toaster}
      <PageHead icon={Inbox} title="Inquiries" subtitle="Messages sent from the website's Contact page." />
      {error && <Notice type="error">{error}</Notice>}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard index={0} label="New" value={count('New')} icon={Mail} tone="gold" alert={count('New') > 0} hint={count('New') ? 'Not answered yet' : 'Inbox clear'} />
        <StatCard index={1} label="In progress" value={count('In Progress')} icon={Clock} tone="blue" />
        <StatCard index={2} label="Resolved" value={count('Resolved')} icon={CircleCheck} tone="green" />
      </div>

      <Segmented id="ifilter" value={filter} onChange={setFilter} options={['All', ...STATUSES].map((s) => ({ value: s, label: s, count: s === 'All' ? items.length : count(s) || undefined }))} />

      {shown.length === 0 ? (
        <Panel><EmptyState icon={MailOpen} title="No inquiries" text="New messages from customers will appear here." /></Panel>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {shown.map((i, idx) => (
            <Panel key={i._id} index={Math.min(idx, 6)} bodyClass="p-5" className={i.status === 'New' ? 'ring-1 ring-amber-300' : ''}>
              <div className="flex items-start gap-4">
                <Avatar name={i.name} className="h-11 w-11 text-sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-heading font-bold text-slate-900">{i.subject}</p>
                    <StatusBadge status={i.status} />
                  </div>
                  <p className="mt-0.5 text-sm text-slate-600">{i.name}{i.company ? ` · ${i.company}` : ''}</p>
                  <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-slate-400">
                    <a href={`tel:${i.phone}`} className="inline-flex items-center gap-1 hover:text-slate-700"><Phone className="h-3 w-3" /> {i.phone}</a>
                    {i.email && <span>{i.email}</span>}
                    <span>{formatDateTime(i.createdAt)}</span>
                  </p>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">{i.message}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a href={waLink(i.phone.replace(/\D/g, '').replace(/^0/, '94'))} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100">
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                </a>
                {i.email && (
                  <a href={`mailto:${i.email}?subject=${encodeURIComponent(`Re: ${i.subject}`)}`} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200">
                    <Mail className="h-3.5 w-3.5" /> Email
                  </a>
                )}
                <span className="ml-auto flex gap-1.5">
                  {STATUSES.filter((s) => s !== i.status).map((s) => (
                    <button key={s} onClick={() => setStatus(i, s)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-charcoal hover:bg-charcoal hover:text-white">
                      Mark {s}
                    </button>
                  ))}
                </span>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </>
  );
};

export default InquiryManagement;
