import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/', { state: { flash: 'You have been logged out.' } });
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo">Roomly</Link>
        <nav className="nav-links">
          <NavLink to="/" end>Browse</NavLink>
          {user ? (
            <>
              <NavLink to="/my-listings">My listings</NavLink>
              <Link to="/listings/new" className="btn btn-primary btn-small">Post an item</Link>
              <span className="nav-user">Hi, {user.name.split(' ')[0]}</span>
              <button className="btn btn-link" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <Link to="/register" className="btn btn-primary btn-small">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
