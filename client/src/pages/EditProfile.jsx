import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ErrorMessage from '../components/ErrorMessage';

// Skills are typed as comma-separated text and sent to the API as arrays.
const toList = (text) => text.split(',').map((s) => s.trim()).filter(Boolean);

export default function EditProfile() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user.name,
    bio: user.bio,
    location: user.location,
    skillsOffered: user.skillsOffered.join(', '),
    skillsWanted: user.skillsWanted.join(', '),
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await api.patch('/users/me', {
        ...form,
        skillsOffered: toList(form.skillsOffered),
        skillsWanted: toList(form.skillsWanted),
      });
      setUser(data.user);
      navigate(`/users/${data.user._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mx-auto flex max-w-xl flex-col gap-3">
      <h1 className="text-xl font-bold">Edit profile</h1>
      <ErrorMessage message={error} />
      <label>
        <span className="label">Name</span>
        <input className="input" name="name" value={form.name} onChange={change} maxLength={60} required />
      </label>
      <label>
        <span className="label">Location</span>
        <input className="input" name="location" value={form.location} onChange={change} maxLength={100} />
      </label>
      <label>
        <span className="label">Bio</span>
        <textarea className="input" name="bio" rows={4} value={form.bio} onChange={change} maxLength={500} />
      </label>
      <label>
        <span className="label">Skills I can teach (comma separated)</span>
        <input className="input" name="skillsOffered" value={form.skillsOffered} onChange={change} />
      </label>
      <label>
        <span className="label">Skills I want to learn (comma separated)</span>
        <input className="input" name="skillsWanted" value={form.skillsWanted} onChange={change} />
      </label>
      <div className="flex gap-2">
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
      </div>
    </form>
  );
}
