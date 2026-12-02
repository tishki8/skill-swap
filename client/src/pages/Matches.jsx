import { Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import useStartConversation from '../hooks/useStartConversation';
import ErrorMessage from '../components/ErrorMessage';

export default function Matches() {
  const { data, error, loading } = useFetch('/users/matches');
  const chat = useStartConversation();

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Your matches</h1>
      <ErrorMessage message={error || chat.error} />
      {loading && <p>Loading…</p>}
      {data?.matches.length === 0 && (
        <p>
          No matches yet. Add skills you can teach and want to learn on your{' '}
          <Link to="/profile/edit" className="text-indigo-700 underline">profile</Link>.
        </p>
      )}
      {/* The server already sorts: mutual matches first, then partial. */}
      {data?.matches.map(({ user, matchType, theyTeach, iTeach }) => (
        <article key={user._id} className="card flex flex-wrap items-center gap-3">
          <div className="mr-auto">
            <h2 className="font-semibold">
              <Link to={`/users/${user._id}`} className="hover:underline">{user.name}</Link>{' '}
              <span className={`ml-1 rounded-full px-2 py-0.5 text-xs ${matchType === 'mutual' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                {matchType === 'mutual' ? 'Mutual match' : 'Partial match'}
              </span>
            </h2>
            {theyTeach.length > 0 && (
              <p className="text-sm">Can teach you: <strong className="capitalize">{theyTeach.join(', ')}</strong></p>
            )}
            {iTeach.length > 0 && (
              <p className="text-sm">Wants to learn from you: <strong className="capitalize">{iTeach.join(', ')}</strong></p>
            )}
          </div>
          <button type="button" className="btn" disabled={chat.starting} onClick={() => chat.start(user._id)}>Message</button>
        </article>
      ))}
    </section>
  );
}
