import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import useStartConversation from '../hooks/useStartConversation';
import SkillTags from '../components/SkillTags';
import ListingCard from '../components/ListingCard';
import ErrorMessage from '../components/ErrorMessage';

export default function Profile() {
  const { id } = useParams();
  const { user: me } = useAuth();
  const { data, error, loading } = useFetch(`/users/${id}`);
  const chat = useStartConversation();

  if (loading) return <p>Loading…</p>;
  if (error) return <ErrorMessage message={error} />;

  const { user, listings } = data;
  const isMe = user._id === me._id;

  return (
    <section className="flex flex-col gap-4">
      <div className="card flex flex-col gap-3">
        <h1 className="text-2xl font-bold">{user.name}</h1>
        {user.location && <p className="text-sm text-slate-500">{user.location}</p>}
        <p className="whitespace-pre-wrap">{user.bio || 'No bio yet.'}</p>
        <div>
          <h2 className="label">Can teach</h2>
          <SkillTags skills={user.skillsOffered} />
        </div>
        <div>
          <h2 className="label">Wants to learn</h2>
          <SkillTags skills={user.skillsWanted} />
        </div>
        <ErrorMessage message={chat.error} />
        <div>
          {isMe
            ? <Link to="/profile/edit" className="btn">Edit profile</Link>
            : <button type="button" className="btn" disabled={chat.starting} onClick={() => chat.start(user._id)}>Message {user.name}</button>}
        </div>
      </div>

      <h2 className="text-lg font-semibold">Listings</h2>
      {listings.length === 0 && <p>No listings yet.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((listing) => <ListingCard key={listing._id} listing={listing} />)}
      </div>
    </section>
  );
}
