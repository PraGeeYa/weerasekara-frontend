import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Notice } from '../../components/ui';
import { errorMessage } from '../../utils/format';
import AuthShell from './AuthShell';

const Signup = () => {
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', role: 'customer', adminSecret: '' });
  const [staff, setStaff] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: '', text: '' });
    try {
      const payload = staff ? form : { ...form, role: 'customer', adminSecret: undefined };
      const res = await api.post('/auth/register', payload);
      setMsg({ type: 'success', text: `${res.data.message} Redirecting to login…` });
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setMsg({ type: 'error', text: errorMessage(err, 'Registration failed. Please try again.') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Track orders, save addresses and accept quotations online.">
      <form onSubmit={submit} className="space-y-5">
        {msg.text && <Notice type={msg.type}>{msg.text}</Notice>}
        <div className="grid gap-5 sm:grid-cols-2">
          <label><span className="label">Full name</span><input required name="name" className="input" value={form.name} onChange={update} /></label>
          <label><span className="label">Phone</span><input name="phone" className="input" placeholder="07X XXX XXXX" value={form.phone} onChange={update} /></label>
        </div>
        <label className="block"><span className="label">Email</span><input type="email" required name="email" className="input" value={form.email} onChange={update} /></label>
        <label className="block"><span className="label">Password</span><input type="password" required minLength={6} name="password" className="input" value={form.password} onChange={update} /></label>

        <label className="flex items-center gap-2 text-sm text-slate-500">
          <input type="checkbox" className="accent-amber-500" checked={staff} onChange={(e) => setStaff(e.target.checked)} />
          I am staff (needs the admin secret key)
        </label>
        {staff && (
          <div className="grid gap-5 sm:grid-cols-2 rounded-xl border border-gold/30 bg-gold/5 p-4">
            <label>
              <span className="label">Role</span>
              <select name="role" className="input" value={form.role} onChange={update}>
                <option value="admin">Admin</option>
                <option value="employee">Employee</option>
              </select>
            </label>
            <label><span className="label">Admin secret key</span><input type="password" required name="adminSecret" className="input" value={form.adminSecret} onChange={update} /></label>
          </div>
        )}
        <button disabled={loading} className="btn-gold w-full !py-3.5">{loading ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account? <Link to="/login" className="font-bold text-slate-900 underline decoration-gold decoration-2 underline-offset-4">Log in</Link>
      </p>
    </AuthShell>
  );
};

export default Signup;
