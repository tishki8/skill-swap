import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const linkClass = ({ isActive }) =>
  `text-sm ${isActive ? 'font-semibold text-indigo-700' : 'text-slate-600 hover:text-slate-900'}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-3">
        <Link to="/" className="mr-auto text-lg font-bold text-indigo-700">SkillSwap</Link>
        {user ? (
          <>
            <NavLink to="/" end className={linkClass}>Listings</NavLink>
            <NavLink to="/matches" className={linkClass}>Matches</NavLink>
            <NavLink to="/messages" className={linkClass}>Messages</NavLink>
            <NavLink to={`/users/${user._id}`} className={linkClass}>My profile</NavLink>
            {user.role === 'admin' && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
            <button type="button" onClick={handleLogout} className="btn-secondary">Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={linkClass}>Log in</NavLink>
            <NavLink to="/register" className={linkClass}>Register</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
