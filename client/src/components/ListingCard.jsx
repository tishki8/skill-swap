import { Link } from 'react-router-dom';

export default function ListingCard({ listing }) {
  return (
    <article className="card flex flex-col gap-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
        {listing.type === 'teach' ? 'Can teach' : 'Wants to learn'} · {listing.skill}
      </p>
      <h3 className="font-semibold">
        <Link to={`/listings/${listing._id}`} className="hover:underline">{listing.title}</Link>
      </h3>
      <p className="line-clamp-2 text-sm text-slate-600">{listing.description}</p>
      <p className="mt-auto text-xs capitalize text-slate-500">
        {listing.category} · {listing.level}
        {listing.owner?.name && ` · ${listing.owner.name}`}
      </p>
    </article>
  );
}
