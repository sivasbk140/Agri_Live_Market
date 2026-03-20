import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { listingsApi } from '../../api/listings';
import { inquiriesApi } from '../../api/inquiries';
import { useAuthStore } from '../../store/authStore';
import Spinner from '../../components/Spinner';
import StatusBadge from '../../components/StatusBadge';
import { Plus, ListChecks, MessageSquare, TrendingUp, Eye, ArrowRight } from 'lucide-react';

export default function FarmerDashboard() {
  const { user } = useAuthStore();

  const { data: listings } = useQuery({
    queryKey: ['my-listings'],
    queryFn: () => listingsApi.getMyListings({ page: 0, size: 5 }).then(r => r.data.data),
  });

  const { data: inquiries } = useQuery({
    queryKey: ['farmer-inquiries'],
    queryFn: () => inquiriesApi.getFarmerInquiries({ page: 0, size: 5 }).then(r => r.data.data),
  });

  const activeCount   = listings?.content?.filter(l => l.status === 'ACTIVE').length || 0;
  const pendingCount  = listings?.content?.filter(l => l.status === 'PENDING_REVIEW').length || 0;
  const totalViews    = listings?.content?.reduce((s, l) => s + l.viewsCount, 0) || 0;
  const pendingInq    = inquiries?.content?.filter(i => i.status === 'PENDING').length || 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Welcome, {user?.fullName?.split(' ')[0]}! 🌾</h1>
          <p className="text-gray-500 text-sm mt-1">Here's your farm business overview</p>
        </div>
        <Link to="/farmer/listings/new" className="btn-primary flex items-center gap-2">
          <Plus size={16} />New Listing
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Active Listings', value: activeCount, icon: ListChecks, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Under Review',    value: pendingCount, icon: TrendingUp,  color: 'text-yellow-600',bg: 'bg-yellow-50' },
          { label: 'Total Views',     value: totalViews,   icon: Eye,         color: 'text-blue-600',  bg: 'bg-blue-50' },
          { label: 'New Inquiries',   value: pendingInq,   icon: MessageSquare,color:'text-purple-600',bg: 'bg-purple-50' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card flex items-center gap-4">
            <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center`}>
              <Icon size={20} className={color} />
            </div>
            <div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent listings */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">My Listings</h2>
            <Link to="/farmer/listings" className="text-sm text-primary-600 flex items-center gap-1 hover:underline">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {listings?.content?.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-6">No listings yet.{' '}
                <Link to="/farmer/listings/new" className="text-primary-600 hover:underline">Create one</Link>
              </p>
            ) : listings?.content?.map(l => (
              <div key={l.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                  {l.images?.[0] ? (
                    <img src={l.images[0].imageUrl} alt="" className="w-full h-full object-cover" />
                  ) : <div className="w-full h-full flex items-center justify-center text-2xl">🐄</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{l.title}</p>
                  <p className="text-xs text-gray-500">₹{Number(l.price).toLocaleString('en-IN')}</p>
                </div>
                <StatusBadge status={l.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Recent inquiries */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Recent Inquiries</h2>
            <Link to="/farmer/inquiries" className="text-sm text-primary-600 flex items-center gap-1 hover:underline">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {inquiries?.content?.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-6">No inquiries yet</p>
            ) : inquiries?.content?.map(inq => (
              <div key={inq.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50">
                <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm flex-shrink-0">
                  {inq.buyerName?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{inq.buyerName}</p>
                  <p className="text-xs text-gray-500 truncate">{inq.listingTitle}</p>
                  {inq.offeredPrice && (
                    <p className="text-xs text-primary-600 font-medium mt-0.5">
                      Offered: ₹{Number(inq.offeredPrice).toLocaleString('en-IN')}
                    </p>
                  )}
                </div>
                <StatusBadge status={inq.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
