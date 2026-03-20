import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { LayoutDashboard, Users, ListChecks, Tag, LogOut } from 'lucide-react';
import clsx from 'clsx';

const adminNav = [
  { to: '/admin',             label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/admin/users',       label: 'Users',      icon: Users },
  { to: '/admin/listings',    label: 'Listings',   icon: ListChecks },
  { to: '/admin/categories',  label: 'Categories', icon: Tag },
];

export default function AdminLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside className="w-64 bg-gray-900 text-white flex flex-col flex-shrink-0">
        <div className="px-6 py-5 border-b border-gray-700">
          <p className="text-sm text-gray-400">Admin Panel</p>
          <p className="font-bold text-lg">🌾 AgriLive</p>
        </div>

        <div className="px-4 py-3 border-b border-gray-700 text-sm">
          <p className="font-medium">{user?.fullName}</p>
          <p className="text-gray-400 text-xs">{user?.email}</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {adminNav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/admin'}
              className={({ isActive }) =>
                clsx('flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive ? 'bg-primary-600 text-white' : 'text-gray-300 hover:bg-gray-800')
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-gray-700">
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-gray-800 w-full"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}
