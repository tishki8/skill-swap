import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import Select from '../components/Select';
import ErrorMessage from '../components/ErrorMessage';
import { CATEGORIES, LEVELS, LISTING_TYPES } from '../constants';

const EMPTY = { title: '', skill: '', category: 'technology', level: 'beginner', type: 'teach', description: '' };

// One form for both creating (/listings/new) and editing (/listings/:id/edit).
export default function ListingForm() {
  const { id } = useParams();
  // The key gives each listing a fresh form with its own initial values.
  return id ? <EditListing key={id} id={id} /> : <Form key="new" initial={EMPTY} />;
}

function EditListing({ id }) {
  const { user } = useAuth();
  const { data, error, loading } = useFetch(`/listings/${id}`);

  if (loading) return <p>Loading…</p>;
  if (error) return <ErrorMessage message={error} />;
  // Friendly message only; the server enforces ownership with a 403.
  if (data.listing.owner._id !== user._id) return <ErrorMessage message="You can only edit your own listings." />;

  const initial = Object.fromEntries(Object.keys(EMPTY).map((k) => [k, data.listing[k]]));
  return <Form id={id} initial={initial} />;
}

function Form({ id, initial }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = id ? await api.patch(`/listings/${id}`, form) : await api.post('/listings', form);
      navigate(`/listings/${data.listing._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mx-auto flex max-w-xl flex-col gap-3">
      <h1 className="text-xl font-bold">{id ? 'Edit listing' : 'New listing'}</h1>
      <ErrorMessage message={error} />
      <label>
        <span className="label">Title</span>
        <input className="input" name="title" value={form.title} onChange={change} maxLength={100} required />
      </label>
      <label>
        <span className="label">Skill</span>
        <input className="input" name="skill" value={form.skill} onChange={change} maxLength={50} required />
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        <Select label="Type" name="type" options={LISTING_TYPES} value={form.type} onChange={change} />
        <Select label="Category" name="category" options={CATEGORIES} value={form.category} onChange={change} />
        <Select label="Level" name="level" options={LEVELS} value={form.level} onChange={change} />
      </div>
      <label>
        <span className="label">Description</span>
        <textarea className="input" name="description" rows={5} value={form.description} onChange={change} maxLength={2000} />
      </label>
      <div className="flex gap-2">
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
      </div>
    </form>
  );
}
