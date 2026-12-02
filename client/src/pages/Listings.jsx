import { Link, useSearchParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import ListingCard from '../components/ListingCard';
import Select from '../components/Select';
import ErrorMessage from '../components/ErrorMessage';
import { CATEGORIES, LEVELS } from '../constants';

export default function Listings() {
  // The search lives in the URL, so results can be reloaded or shared and the
  // back button works.
  const [params, setParams] = useSearchParams();
  const { data, error, loading } = useFetch(`/listings?${params}`);

  function setFilter(name, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next);
  }

  function search(e) {
    e.preventDefault();
    setFilter('q', new FormData(e.currentTarget).get('q').trim());
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Skill listings</h1>
        <Link to="/listings/new" className="btn">New listing</Link>
      </div>

      <form onSubmit={search} className="card grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
        <label>
          <span className="label">Keyword or skill</span>
          {/* Keyed by the URL value, so the box resets when the search is cleared. */}
          <input key={params.get('q') || ''} name="q" defaultValue={params.get('q') || ''}
            className="input" placeholder="e.g. guitar" maxLength={100} />
        </label>
        <Select label="Category" placeholder="All" options={CATEGORIES}
          value={params.get('category') || ''} onChange={(e) => setFilter('category', e.target.value)} />
        <Select label="Level" placeholder="All" options={LEVELS}
          value={params.get('level') || ''} onChange={(e) => setFilter('level', e.target.value)} />
        <button className="btn">Search</button>
      </form>

      <ErrorMessage message={error} />
      {loading && <p>Loading…</p>}
      {data?.listings.length === 0 && <p>No listings found.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.listings.map((listing) => <ListingCard key={listing._id} listing={listing} />)}
      </div>
    </section>
  );
}
