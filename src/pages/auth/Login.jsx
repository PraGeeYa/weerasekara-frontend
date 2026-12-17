import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Notice } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../utils/format';
import AuthShell from './AuthShell';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      login(res.data.token, res.data.user);
      const staff = ['admin', 'employee'].includes(res.data.user.role);
      navigate(state?.from || (staff ? '/admin' : '/account'), { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Login failed. Please check your details.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to your customer or staff account.">
      <form onSubmit={submit} className="space-y-5">
        {error && <Notice type="error">{error}</Notice>}
        <label className="block"><span className="label">Email</span><input type="email" required className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label className="block"><span className="label">Password</span><input type="password" required className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        <button disabled={loading} className="btn-gold w-full !py-3.5">{loading ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        New customer? <Link to="/signup" className="font-bold text-slate-900 underline decoration-gold decoration-2 underline-offset-4">Create an account</Link>
      </p>
    </AuthShell>
  );
};

export default Login;
