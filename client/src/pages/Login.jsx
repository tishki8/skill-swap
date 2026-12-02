import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/axios';
import ErrorMessage from '../components/ErrorMessage';

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Once logged in, go back to the page the user originally asked for.
  if (user) return <Navigate to={location.state?.from || '/'} replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(form.email, form.password);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mx-auto flex max-w-sm flex-col gap-3">
      <h1 className="text-xl font-bold">Log in</h1>
      <ErrorMessage message={error} />
      <label>
        <span className="label">Email</span>
        <input className="input" type="email" name="email" value={form.email} onChange={change} required />
      </label>
      <label>
        <span className="label">Password</span>
        <input className="input" type="password" name="password" value={form.password} onChange={change} required />
      </label>
      <button className="btn" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      <p className="text-sm">New here? <Link to="/register" className="text-indigo-700 underline">Create an account</Link></p>
    </form>
  );
}
