import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Notice } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../utils/format';
import { X } from 'lucide-react';

const Profile = () => {
  const { updateUser } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', company: '', email: '' });
  const [addresses, setAddresses] = useState([]);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    api.get('/auth/me').then((r) => {
      setForm({ name: r.data.name || '', phone: r.data.phone || '', company: r.data.company || '', email: r.data.email });
      setAddresses(r.data.addresses?.length ? r.data.addresses : [{ label: 'Home', address: '' }]);
    }).catch((err) => setMsg({ type: 'error', text: errorMessage(err) }));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const r = await api.put('/auth/me', { ...form, addresses });
      updateUser(r.data.user);
      setMsg({ type: 'success', text: 'Profile saved.' });
    } catch (err) {
      setMsg({ type: 'error', text: errorMessage(err) });
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/me/password', pw);
      setPw({ currentPassword: '', newPassword: '' });
      setMsg({ type: 'success', text: 'Password changed.' });
    } catch (err) {
      setMsg({ type: 'error', text: errorMessage(err) });
    }
  };

  const setAddr = (idx, key, value) => setAddresses(addresses.map((a, i) => (i === idx ? { ...a, [key]: value } : a)));
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-bold text-slate-900">Profile & addresses</h2>
      {msg.text && <Notice type={msg.type}>{msg.text}</Notice>}
      <form onSubmit={save} className="card p-6 space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <label><span className="label">Full name</span><input name="name" className="input" value={form.name} onChange={update} /></label>
          <label><span className="label">Phone</span><input name="phone" className="input" value={form.phone} onChange={update} /></label>
          <label><span className="label">Company</span><input name="company" className="input" value={form.company} onChange={update} /></label>
          <label><span className="label">Email</span><input disabled className="input opacity-60" value={form.email} /></label>
        </div>
        <div>
          <span className="label">Saved delivery addresses</span>
          <div className="space-y-3">
            {addresses.map((a, idx) => (
              <div key={idx} className="flex gap-3">
                <input className="input !w-32" placeholder="Label" value={a.label} onChange={(e) => setAddr(idx, 'label', e.target.value)} />
                <input className="input flex-1" placeholder="Address" value={a.address} onChange={(e) => setAddr(idx, 'address', e.target.value)} />
                <button type="button" className="btn-ghost !px-3" onClick={() => setAddresses(addresses.filter((_, i) => i !== idx))} aria-label="Remove address"><X className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          <button type="button" className="mt-3 text-sm font-bold text-gold-dark" onClick={() => setAddresses([...addresses, { label: 'Site', address: '' }])}>+ Add address</button>
        </div>
        <button className="btn-gold">Save profile</button>
      </form>

      <form onSubmit={changePassword} className="card p-6 space-y-5">
        <h3 className="font-heading text-lg font-bold text-slate-900">Change password</h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <label><span className="label">Current password</span><input type="password" required className="input" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></label>
          <label><span className="label">New password</span><input type="password" required minLength={6} className="input" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></label>
        </div>
        <button className="btn-outline">Update password</button>
      </form>
    </div>
  );
};

export default Profile;
