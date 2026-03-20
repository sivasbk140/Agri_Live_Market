import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import AdminLayout from './layouts/AdminLayout';

// Public pages
import HomePage from './pages/public/HomePage';
import ListingsPage from './pages/public/ListingsPage';
import ListingDetailPage from './pages/public/ListingDetailPage';
import FarmerProfilePage from './pages/public/FarmerProfilePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// Farmer pages
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import MyListingsPage from './pages/farmer/MyListingsPage';
import CreateListingPage from './pages/farmer/CreateListingPage';
import EditListingPage from './pages/farmer/EditListingPage';
import FarmerInquiriesPage from './pages/farmer/FarmerInquiriesPage';

// Buyer pages
import BuyerDashboard from './pages/buyer/BuyerDashboard';
import BuyerInquiriesPage from './pages/buyer/BuyerInquiriesPage';
import WishlistPage from './pages/buyer/WishlistPage';

// Shared pages
import ChatPage from './pages/shared/ChatPage';
import ProfilePage from './pages/shared/ProfilePage';
import NotificationsPage from './pages/shared/NotificationsPage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminListingsPage from './pages/admin/AdminListingsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';

const ProtectedRoute = ({ children, roles }) => {
  const { user, token } = useAuthStore();
  if (!token) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/listings" element={<ListingsPage />} />
        <Route path="/listings/:id" element={<ListingDetailPage />} />
        <Route path="/farmers/:id" element={<FarmerProfilePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* Farmer */}
      <Route element={
        <ProtectedRoute roles={['FARMER']}>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route path="/farmer" element={<FarmerDashboard />} />
        <Route path="/farmer/listings" element={<MyListingsPage />} />
        <Route path="/farmer/listings/new" element={<CreateListingPage />} />
        <Route path="/farmer/listings/:id/edit" element={<EditListingPage />} />
        <Route path="/farmer/inquiries" element={<FarmerInquiriesPage />} />
      </Route>

      {/* Buyer */}
      <Route element={
        <ProtectedRoute roles={['BUYER']}>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route path="/buyer" element={<BuyerDashboard />} />
        <Route path="/buyer/inquiries" element={<BuyerInquiriesPage />} />
        <Route path="/buyer/wishlist" element={<WishlistPage />} />
      </Route>

      {/* Shared authenticated */}
      <Route element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route path="/chat/:inquiryId" element={<ChatPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
      </Route>

      {/* Admin */}
      <Route element={
        <ProtectedRoute roles={['ADMIN']}>
          <AdminLayout />
        </ProtectedRoute>
      }>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="/admin/listings" element={<AdminListingsPage />} />
        <Route path="/admin/categories" element={<AdminCategoriesPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
