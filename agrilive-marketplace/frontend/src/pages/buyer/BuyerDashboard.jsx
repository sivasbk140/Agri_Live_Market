import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { inquiriesApi } from '../../api/inquiries';
import { useAuthStore } from '../../store/authStore';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';
import { MessageSquare, Heart, Search, ArrowRight } from 'lucide-react';

export default function BuyerDashboard() {
  const { user } = useAuthStore();

  const { data: inquiries, isLoading } = useQuery({
    queryKey: ['buyer-inquiries'],
    queryFn: () => inquiriesApi.getBuyerInquiries({ page: 0, size: 5 }).then(r => r.data.data),
  });

  const pendingCount = inquiries?.content?.filter(i => i.status === 'PENDING').length || 0;
  const negotiating  = inquiries?.content?.filter(i => i.status === 'NEGOTIATING').length || 0;
  const accepted     = inquiries?.content?.filter(i => i.status === 'ACCEPTED').length || 0;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Welcome, {user?.fullName?.split(' ')[0]}! 🛒</h1>
        <p className="text-gray-500 text-sm mt-1">Track your inquiries and saved listings</p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Link to="/listings" className="card flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center">
            <Search size={20} className="text-primary-600" />
          </div>
          <div>
            <p className="font-semibold">Browse Listings</p>
            <p className="text-xs text-gray-500">Find livestock & crops</p>
          </div>
          <ArrowRight size={16} className="ml-auto text-gray-400" />
        </Link>
        <Link to="/buyer/inquiries" className="card flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
            <MessageSquare size={20} className="text-blue-600" />
          </div>
          <div>
            <p className="font-semibold">My Inquiries</p>
            <p className="text-xs text-gray-500">{pendingCount} pending response</p>
          </div>
          <ArrowRight size={16} className="ml-auto text-gray-400" />
        </Link>
        <Link to="/buyer/wishlist" className="card flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
            <Heart size={20} className="text-red-500" />
          </div>
          <div>
            <p className="font-semibold">Wishlist</p>
            <p className="text-xs text-gray-500">Saved listings</p>
          </div>
          <ArrowRight size={16} className="ml-auto text-gray-400" />
        </Link>
      </div>

      {/* Inquiry summary */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Recent Inquiries</h2>
          <Link to="/buyer/inquiries" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
            View all <ArrowRight size={12} />
          </Link>
        </div>

        {isLoading ? (
          <Spinner />
        ) : inquiries?.content?.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <p className="mb-3">No inquiries sent yet</p>
            <Link to="/listings" className="btn-primary text-sm">Browse Listings</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {inquiries.content.map(inq => (
              <div key={inq.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{inq.listingTitle}</p>
                  <p className="text-xs text-gray-500">Farmer: {inq.farmerName}</p>
                  {inq.counterPrice && (
                    <p className="text-xs text-blue-600 font-medium">
                      Counter offer: ₹{Number(inq.counterPrice).toLocaleString('en-IN')}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <StatusBadge status={inq.status} />
                  <Link to={`/chat/${inq.id}`} className="text-xs text-primary-600 hover:underline">Chat</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
