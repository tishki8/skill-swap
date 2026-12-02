import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import ErrorMessage from '../components/ErrorMessage';

export default function Admin() {
  const { user: me } = useAuth();
  const users = useFetch('/admin/users');
  const listings = useFetch('/listings');
  const [actionError, setActionError] = useState('');

  async function remove(url, question, onSuccess) {
    if (!window.confirm(question)) return;
    setActionError('');
    try {
      await api.delete(url);
      onSuccess();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  const removeUser = (u) =>
    remove(`/admin/users/${u._id}`, `Remove ${u.name} with all their listings and conversations?`, () => {
      users.setData((d) => ({ users: d.users.filter((x) => x._id !== u._id) }));
      listings.setData((d) => ({ listings: d.listings.filter((l) => l.owner._id !== u._id) }));
    });

  const removeListing = (listing) =>
    remove(`/admin/listings/${listing._id}`, `Remove the listing "${listing.title}"?`, () =>
      listings.setData((d) => ({ listings: d.listings.filter((x) => x._id !== listing._id) })));

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Admin</h1>
      <ErrorMessage message={actionError || users.error || listings.error} />

      <div className="card overflow-x-auto">
        <h2 className="mb-2 font-semibold">Users</h2>
        {users.loading && <p>Loading…</p>}
        <table className="w-full text-left text-sm">
          <tbody>
            {users.data?.users.map((u) => (
              <tr key={u._id} className="border-t border-slate-100">
                <td className="py-2 pr-3"><Link to={`/users/${u._id}`} className="hover:underline">{u.name}</Link></td>
                <td className="pr-3">{u.email}</td>
                <td className="pr-3">{u.role}</td>
                <td className="text-right">
                  {u._id !== me._id && <button type="button" className="btn-danger" onClick={() => removeUser(u)}>Remove</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card overflow-x-auto">
        <h2 className="mb-2 font-semibold">Listings</h2>
        {listings.loading && <p>Loading…</p>}
        <table className="w-full text-left text-sm">
          <tbody>
            {listings.data?.listings.map((l) => (
              <tr key={l._id} className="border-t border-slate-100">
                <td className="py-2 pr-3"><Link to={`/listings/${l._id}`} className="hover:underline">{l.title}</Link></td>
                <td className="pr-3">{l.owner?.name}</td>
                <td className="text-right">
                  <button type="button" className="btn-danger" onClick={() => removeListing(l)}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
