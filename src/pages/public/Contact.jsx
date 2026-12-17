import { useState } from 'react';
import api from '../../services/api';
import { Notice, PageHeader } from '../../components/ui';
import { SITE, waLink } from '../../data/site';
import { errorMessage } from '../../utils/format';
import { Clock, Mail, MapPin, MessageCircle, Navigation, Phone, Send } from 'lucide-react';

const SUBJECTS = ['General Inquiry', 'Product & Price', 'Delivery', 'Bulk / Contractor Order', 'Custom Product', 'Feedback'];

const Contact = () => {
  const [form, setForm] = useState({ name: '', company: '', phone: '', email: '', subject: SUBJECTS[0], message: '' });
  const [status, setStatus] = useState({ type: '', msg: '' });
  const [sending, setSending] = useState(false);
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await api.post('/inquiries', form);
      setStatus({ type: 'success', msg: res.data.message });
      setForm({ name: '', company: '', phone: '', email: '', subject: SUBJECTS[0], message: '' });
    } catch (err) {
      setStatus({ type: 'error', msg: errorMessage(err) });
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Contact us" title="Let's build together" subtitle="Call, WhatsApp or send us a message. Our team usually replies the same day." />
      <section className="pb-24">
        <div className="container-x grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-2 space-y-4">
            <div className="card p-6">
              <p className="label">Factory desk</p>
              <a href={`tel:${SITE.factoryTel}`} className="font-heading text-3xl font-black text-slate-900 hover:text-gold-dark">{SITE.factoryPhone}</a>
              <p className="mt-1 text-sm text-slate-500">Orders, delivery and general inquiries</p>
            </div>
            {SITE.contacts.map((c) => (
              <div key={c.name} className="card p-4 flex items-center gap-4">
                <img src={c.photo} alt={c.name} className="h-14 w-14 rounded-full object-cover object-top border border-slate-200" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900">{c.name}</p>
                  <p className="text-xs text-slate-500">{c.role} · {c.phone}</p>
                </div>
                <a href={`tel:${c.phone.replace(/\s/g, '')}`} className="btn-ghost !p-2.5" aria-label={`Call ${c.name}`}><Phone className="h-4 w-4" /></a>
                <a href={waLink(c.whatsapp)} target="_blank" rel="noreferrer" className="btn !p-2.5 bg-emerald-500 text-white hover:bg-emerald-600" aria-label={`WhatsApp ${c.name}`}><MessageCircle className="h-4 w-4" /></a>
              </div>
            ))}
            <div className="card p-6 space-y-2 text-sm text-slate-600">
              <p className="flex gap-3"><MapPin className="h-4 w-4 shrink-0 text-gold-dark" /> {SITE.address}</p>
              <p className="flex gap-3"><Clock className="h-4 w-4 shrink-0 text-gold-dark" /> {SITE.hours}</p>
              <p className="flex gap-3"><Mail className="h-4 w-4 shrink-0 text-gold-dark" /> <a href={`mailto:${SITE.email}`} className="hover:text-gold-dark break-all">{SITE.email}</a></p>
              <a href={SITE.mapsLink} target="_blank" rel="noreferrer" className="btn-gold mt-3 w-full"><Navigation className="h-4 w-4" /> Get directions</a>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-6">
            <form onSubmit={submit} className="card p-6 md:p-8 space-y-5">
              <h2 className="font-heading text-2xl font-bold text-slate-900">Send us a message</h2>
              {status.msg && <Notice type={status.type}>{status.msg}</Notice>}
              <div className="grid gap-5 sm:grid-cols-2">
                <label><span className="label">Name *</span><input required name="name" className="input" value={form.name} onChange={update} /></label>
                <label><span className="label">Company</span><input name="company" className="input" value={form.company} onChange={update} /></label>
                <label><span className="label">Phone / WhatsApp *</span><input required name="phone" className="input" value={form.phone} onChange={update} /></label>
                <label><span className="label">Email</span><input type="email" name="email" className="input" value={form.email} onChange={update} /></label>
              </div>
              <label className="block">
                <span className="label">Subject</span>
                <select name="subject" className="input" value={form.subject} onChange={update}>
                  {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
              <label className="block"><span className="label">Message *</span><textarea required rows="5" name="message" className="input" value={form.message} onChange={update} /></label>
              <button disabled={sending} className="btn-gold !px-8">{sending ? 'Sending…' : <>Send message <Send className="h-4 w-4" /></>}</button>
            </form>
            <div className="overflow-hidden rounded-2xl border border-slate-200 h-80">
              <iframe title="Factory map" src={SITE.mapEmbed} className="h-full w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
