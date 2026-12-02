import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import useStartConversation from '../hooks/useStartConversation';
import ErrorMessage from '../components/ErrorMessage';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, error, loading } = useFetch(`/listings/${id}`);
  const chat = useStartConversation();
  const [deleteError, setDeleteError] = useState('');

  if (loading) return <p>Loading…</p>;
  if (error) return <ErrorMessage message={error} />;

  const { listing } = data;
  const isOwner = listing.owner._id === user._id;

  async function remove() {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await api.delete(`/listings/${id}`);
      navigate('/');
    } catch (err) {
      setDeleteError(getErrorMessage(err));
    }
  }

  return (
    <article className="card flex flex-col gap-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
        {listing.type === 'teach' ? 'Can teach' : 'Wants to learn'} · {listing.skill}
      </p>
      <h1 className="text-2xl font-bold">{listing.title}</h1>
      <p className="text-sm capitalize text-slate-500">{listing.category} · {listing.level}</p>
      <p className="whitespace-pre-wrap">{listing.description}</p>
      <p className="text-sm">
        Posted by <Link to={`/users/${listing.owner._id}`} className="text-indigo-700 underline">{listing.owner.name}</Link>
        {listing.owner.location && ` · ${listing.owner.location}`}
      </p>
      <ErrorMessage message={chat.error || deleteError} />
      <div className="flex gap-2">
        {isOwner ? (
          <>
            <Link to={`/listings/${id}/edit`} className="btn">Edit</Link>
            <button type="button" onClick={remove} className="btn-danger">Delete</button>
          </>
        ) : (
          <button type="button" className="btn" disabled={chat.starting} onClick={() => chat.start(listing.owner._id)}>
            Message {listing.owner.name}
          </button>
        )}
      </div>
    </article>
  );
}
