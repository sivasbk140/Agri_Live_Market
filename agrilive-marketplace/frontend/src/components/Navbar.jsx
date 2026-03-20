import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Search, Menu, X, ChevronDown, Bell, User, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, token, logout, isFarmer, isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/listings?keyword=${encodeURIComponent(searchQuery)}`);
    setSearchQuery('');
  };

  const dashboardLink = isAdmin() ? '/admin' : isFarmer() ? '/farmer' : '/buyer';

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <span className="text-2xl">🌾</span>
            <span className="font-bold text-agri-green text-xl hidden sm:block">AgriLive</span>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 max-w-lg mx-4 hidden md:flex">
            <div className="relative w-full">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search cattle, poultry, crops..."
                className="input pl-9 pr-4 py-2 text-sm"
              />
            </div>
          </form>

          {/* Right nav */}
          <nav className="flex items-center gap-3 ml-auto">
            {token ? (
              <>
                <Link to={dashboardLink}
                  className="hidden md:flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-primary-600">
                  <User size={16} />
                  {user?.fullName?.split(' ')[0]}
                </Link>
                <Link to="/notifications"
                  className="text-gray-600 hover:text-primary-600 hidden md:block">
                  <Bell size={20} />
                </Link>
                <button
                  onClick={() => { logout(); navigate('/'); }}
                  className="hidden md:flex items-center gap-1 text-sm text-gray-500 hover:text-red-500">
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-outline text-sm py-1.5 px-3 hidden md:block">
                  Login
                </Link>
                <Link to="/register" className="btn-primary text-sm py-1.5 px-3 hidden md:block">
                  Register
                </Link>
              </>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden text-gray-600"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </nav>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 py-3 space-y-2 pb-4">
            <form onSubmit={handleSearch} className="px-1 mb-3">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search livestock, crops..."
                  className="input pl-9 py-2 text-sm"
                />
              </div>
            </form>
            <Link to="/listings" className="block px-2 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg"
              onClick={() => setMenuOpen(false)}>
              Browse Listings
            </Link>
            {token ? (
              <>
                <Link to={dashboardLink} className="block px-2 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg"
                  onClick={() => setMenuOpen(false)}>
                  Dashboard
                </Link>
                <Link to="/notifications" className="block px-2 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg"
                  onClick={() => setMenuOpen(false)}>
                  Notifications
                </Link>
                <button onClick={() => { logout(); navigate('/'); setMenuOpen(false); }}
                  className="block px-2 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg w-full text-left">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="block px-2 py-2 text-sm text-gray-700" onClick={() => setMenuOpen(false)}>Login</Link>
                <Link to="/register" className="btn-primary block text-center" onClick={() => setMenuOpen(false)}>Register</Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
