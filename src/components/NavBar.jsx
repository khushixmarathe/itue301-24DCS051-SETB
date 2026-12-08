import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const isCurrent = (path) => (location.pathname === path ? 'page' : undefined);

  return (
    <header className="site-header">
      <div className="header-inner container">
        <Link
          to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'}
          className="brand-link"
          onClick={() => setMenuOpen(false)}
        >
          <span className="brand-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor" fillOpacity="0.14" />
              <path
                d="M12 7v10M7 12h10"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="brand-text">
            <strong>MediSlot</strong>
            <span className="brand-sub">Clinic Care</span>
          </span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="sr-only">Toggle navigation menu</span>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {menuOpen ? (
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>

        <nav
          id="primary-navigation"
          className={`site-nav ${menuOpen ? 'is-open' : ''}`}
          aria-label="Primary"
        >
          <ul className="nav-list">
            {!token ? (
              <li>
                <Link
                  to="/"
                  className="nav-link"
                  aria-current={isCurrent('/')}
                  onClick={() => setMenuOpen(false)}
                >
                  Sign In
                </Link>
              </li>
            ) : (
              <>
                {role === 'patient' && (
                  <>
                    <li>
                      <Link
                        to="/book"
                        className="nav-link"
                        aria-current={isCurrent('/book')}
                        onClick={() => setMenuOpen(false)}
                      >
                        Book Appointment
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/my-appointments"
                        className="nav-link"
                        aria-current={isCurrent('/my-appointments')}
                        onClick={() => setMenuOpen(false)}
                      >
                        My Appointments
                      </Link>
                    </li>
                  </>
                )}

                {role === 'doctor' && (
                  <li>
                    <Link
                      to="/doctor"
                      className="nav-link"
                      aria-current={isCurrent('/doctor')}
                      onClick={() => setMenuOpen(false)}
                    >
                      Doctor Panel
                    </Link>
                  </li>
                )}

                {role === 'admin' && (
                  <>
                    <li>
                      <Link
                        to="/book"
                        className="nav-link"
                        aria-current={isCurrent('/book')}
                        onClick={() => setMenuOpen(false)}
                      >
                        Book Appointment
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/my-appointments"
                        className="nav-link"
                        aria-current={isCurrent('/my-appointments')}
                        onClick={() => setMenuOpen(false)}
                      >
                        My Appointments
                      </Link>
                    </li>
                  </>
                )}
              </>
            )}
          </ul>

          {token && (
            <div className="nav-user">
              <div className="user-chip">
                <span className="user-avatar" aria-hidden="true">
                  {(user?.name || 'U').charAt(0).toUpperCase()}
                </span>
                <span className="user-meta">
                  <span className="user-name">{user?.name || 'User'}</span>
                  <span className="user-role">{role}</span>
                </span>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
