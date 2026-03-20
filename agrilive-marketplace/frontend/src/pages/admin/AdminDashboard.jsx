import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/admin';
import Spinner from '../../components/Spinner';
import { Users, ListChecks, MessageSquare, Star, AlertCircle } from 'lucide-react';

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminApi.getDashboard().then(r => r.data.data),
    refetchInterval: 60000,
  });

  if (isLoading) return <Spinner className="py-32" size="lg" />;

  const cards = [
    { label: 'Total Users',     value: stats?.totalUsers,           icon: Users,        color: 'text-blue-600',   bg: 'bg-blue-50' },
    { label: 'Farmers',         value: stats?.totalFarmers,         icon: Users,        color: 'text-green-600',  bg: 'bg-green-50' },
    { label: 'Buyers',          value: stats?.totalBuyers,          icon: Users,        color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Active Listings', value: stats?.activeListings,       icon: ListChecks,   color: 'text-teal-600',   bg: 'bg-teal-50' },
    { label: 'Pending Review',  value: stats?.pendingReviewListings,icon: AlertCircle,  color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Total Inquiries', value: stats?.totalInquiries,       icon: MessageSquare,color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Total Reviews',   value: stats?.totalReviews,         icon: Star,         color: 'text-pink-600',   bg: 'bg-pink-50' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Admin Dashboard</h1>
      <p className="text-gray-500 text-sm mb-8">Platform overview and moderation</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {cards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-4">
            <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center`}>
              <Icon size={20} className={color} />
            </div>
            <div>
              <p className="text-2xl font-bold">{value?.toLocaleString() ?? '—'}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Pending listings alert */}
      {stats?.pendingReviewListings > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle size={20} className="text-yellow-600 flex-shrink-0" />
          <div>
            <p className="font-semibold text-yellow-800">
              {stats.pendingReviewListings} listing{stats.pendingReviewListings > 1 ? 's' : ''} awaiting review
            </p>
            <p className="text-sm text-yellow-700">
              Review and approve/reject pending listings in the Listings section.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
