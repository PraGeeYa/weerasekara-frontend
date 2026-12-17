import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Notice, StatusBadge } from '../../components/ui';
import { waLink } from '../../data/site';
import { errorMessage, formatDateTime } from '../../utils/format';

const InquiryManagement = () => {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/inquiries').then((r) => setItems(r.data)).catch((err) => setError(errorMessage(err)));
  }, []);

  const setStatus = async (inq, status) => {
    try {
      const r = await api.patch(`/inquiries/${inq._id}`, { status });
      setItems(items.map((i) => (i._id === inq._id ? r.data.inquiry : i)));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-black">Customer inquiries</h1>
        <p className="text-sm text-slate-400">Messages sent from the Contact page. {items.filter((i) => i.status === 'New').length} new.</p>
      </div>
      {error && <Notice type="error">{error}</Notice>}
      {items.length === 0 && <p className="text-slate-400">No inquiries yet.</p>}
      {items.map((i) => (
        <div key={i._id} className={`card p-5 ${i.status === 'New' ? 'border-gold/40' : ''}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-bold">{i.subject} <span className="ml-2"><StatusBadge status={i.status} /></span></p>
              <p className="text-sm text-slate-300">{i.name}{i.company ? ` · ${i.company}` : ''} · <a href={`tel:${i.phone}`} className="text-gold">{i.phone}</a>{i.email ? ` · ${i.email}` : ''}</p>
              <p className="text-xs text-slate-500">{formatDateTime(i.createdAt)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={waLink(i.phone.replace(/\D/g, '').replace(/^0/, '94'))} target="_blank" rel="noreferrer" className="btn-ghost !py-1.5 text-xs">💬 WhatsApp</a>
              {i.email && <a href={`mailto:${i.email}?subject=${encodeURIComponent(`Re: ${i.subject}`)}`} className="btn-ghost !py-1.5 text-xs">✉️ Email</a>}
              {['New', 'In Progress', 'Resolved'].filter((s) => s !== i.status).map((s) => (
                <button key={s} onClick={() => setStatus(i, s)} className="btn-ghost !py-1.5 text-xs">Mark {s}</button>
              ))}
            </div>
          </div>
          <p className="mt-3 whitespace-pre-line text-slate-300">{i.message}</p>
        </div>
      ))}
    </div>
  );
};

export default InquiryManagement;
