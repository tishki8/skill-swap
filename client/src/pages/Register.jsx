import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/axios';
import ErrorMessage from '../components/ErrorMessage';

export default function Register() {
  const { user, register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // A new user goes straight to their profile to add skills for matching.
  if (user) return <Navigate to="/profile/edit" replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await register(form.name, form.email, form.password);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mx-auto flex max-w-sm flex-col gap-3">
      <h1 className="text-xl font-bold">Create an account</h1>
      <ErrorMessage message={error} />
      <label>
        <span className="label">Name</span>
        <input className="input" name="name" value={form.name} onChange={change} maxLength={60} required />
      </label>
      <label>
        <span className="label">Email</span>
        <input className="input" type="email" name="email" value={form.email} onChange={change} required />
      </label>
      <label>
        <span className="label">Password (at least 8 characters)</span>
        <input className="input" type="password" name="password" value={form.password} onChange={change} minLength={8} required />
      </label>
      <button className="btn" disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
      <p className="text-sm">Have an account? <Link to="/login" className="text-indigo-700 underline">Log in</Link></p>
    </form>
  );
}
