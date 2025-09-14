import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/dashboard" className="navbar-brand">
            RehearsalMate
          </Link>
          <div className="navbar-nav">
            <Link to="/dashboard" className="nav-link">
              Dashboard
            </Link>
            <Link to="/rehearsals" className="nav-link">
              Rehearsals
            </Link>
            {user?.role === 'director' && (
              <Link to="/rehearsals/create" className="nav-link">
                Create Rehearsal
              </Link>
            )}
            <span className="nav-link">
              {user?.firstName} {user?.lastName} ({user?.role})
            </span>
            <button onClick={logout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;