import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import {
  LayoutDashboard, ListChecks, Plus, MessageSquare,
  Heart, Bell, User, LogOut, Menu, X, ChevronRight
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { notificationsApi } from '../api/notifications';
import clsx from 'clsx';

const farmerNav = [
  { to: '/farmer',              label: 'Dashboard',   icon: LayoutDashboard },
  { to: '/farmer/listings',     label: 'My Listings', icon: ListChecks },
  { to: '/farmer/listings/new', label: 'New Listing', icon: Plus },
  { to: '/farmer/inquiries',    label: 'Inquiries',   icon: MessageSquare },
];

const buyerNav = [
  { to: '/buyer',           label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/buyer/inquiries', label: 'Inquiries',  icon: MessageSquare },
  { to: '/buyer/wishlist',  label: 'Wishlist',   icon: Heart },
  { to: '/listings',        label: 'Browse',     icon: ListChecks },
];

export default function DashboardLayout() {
  const { user, logout, isFarmer } = useAuthStore();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: unreadData } = useQuery({
    queryKey: ['unreadCount'],
    queryFn: () => notificationsApi.getUnreadCount().then(r => r.data.data),
    refetchInterval: 30000,
  });

  const navItems = isFarmer() ? farmerNav : buyerNav;
  const unread = unreadData?.unreadCount || 0;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2 px-6 py-5 border-b border-gray-100">
        <span className="text-2xl">🌾</span>
        <span className="font-bold text-agri-green text-lg">AgriLive</span>
      </div>

      {/* User info */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
            {user?.fullName?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{user?.fullName}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.role?.toLowerCase()}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/farmer' || to === '/buyer'}
            className={({ isActive }) =>
              clsx('flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100')
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom links */}
      <div className="px-3 py-4 border-t border-gray-100 space-y-1">
        <NavLink to="/notifications"
          className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">
          <span className="flex items-center gap-3"><Bell size={18} />Notifications</span>
          {unread > 0 && (
            <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 min-w-[20px] text-center">
              {unread}
            </span>
          )}
        </NavLink>
        <NavLink to="/profile"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100">
          <User size={18} />Profile
        </NavLink>
        <button onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-500 hover:bg-red-50 w-full">
          <LogOut size={18} />Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 bg-white h-full shadow-xl z-50">
            <button onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 text-gray-500">
              <X size={20} />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile top bar */}
        <header className="md:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
          <button onClick={() => setSidebarOpen(true)}>
            <Menu size={22} className="text-gray-600" />
          </button>
          <span className="font-bold text-agri-green">🌾 AgriLive</span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
