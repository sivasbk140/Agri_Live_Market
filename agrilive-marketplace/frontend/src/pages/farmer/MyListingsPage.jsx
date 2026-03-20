import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listingsApi } from '../../api/listings';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';
import { Plus, Edit, Trash2, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function MyListingsPage() {
  const [page, setPage] = useState(0);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['my-listings', page],
    queryFn: () => listingsApi.getMyListings({ page, size: 10 }).then(r => r.data.data),
  });

  const deleteMutation = useMutation({
    mutationFn: listingsApi.delete,
    onSuccess: () => { toast.success('Listing deleted'); qc.invalidateQueries(['my-listings']); },
    onError: () => toast.error('Failed to delete'),
  });

  const soldMutation = useMutation({
    mutationFn: listingsApi.markSold,
    onSuccess: () => { toast.success('Marked as sold'); qc.invalidateQueries(['my-listings']); },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Listings</h1>
        <Link to="/farmer/listings/new" className="btn-primary flex items-center gap-2">
          <Plus size={16} />New Listing
        </Link>
      </div>

      {isLoading ? (
        <Spinner className="py-20" />
      ) : data?.content?.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-5xl mb-4">📋</p>
          <p className="text-gray-500 mb-4">No listings yet</p>
          <Link to="/farmer/listings/new" className="btn-primary">Create your first listing</Link>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {data.content.map(listing => (
              <div key={listing.id} className="card flex items-center gap-4">
                <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                  {listing.images?.[0] ? (
                    <img src={listing.images[0].imageUrl} alt="" className="w-full h-full object-cover" />
                  ) : <div className="w-full h-full flex items-center justify-center text-3xl">🐄</div>}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2">
                    <Link to={`/listings/${listing.id}`}
                      className="font-semibold hover:text-primary-600 line-clamp-1">{listing.title}</Link>
                    <StatusBadge status={listing.status} />
                  </div>
                  <p className="text-sm text-gray-500 mt-0.5">
                    ₹{Number(listing.price).toLocaleString('en-IN')} · {listing.quantity} {listing.unit?.replace('per_', '')}
                    · {listing.viewsCount} views · {listing.inquiryCount} inquiries
                  </p>
                  {listing.rejectionReason && (
                    <p className="text-xs text-red-500 mt-1">Rejected: {listing.rejectionReason}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {listing.status === 'ACTIVE' && (
                    <button onClick={() => soldMutation.mutate(listing.id)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg" title="Mark as sold">
                      <CheckCircle size={16} />
                    </button>
                  )}
                  <Link to={`/farmer/listings/${listing.id}/edit`}
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg">
                    <Edit size={16} />
                  </Link>
                  <button onClick={() => {
                    if (confirm('Delete this listing?')) deleteMutation.mutate(listing.id);
                  }} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {data.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="btn-outline text-sm disabled:opacity-40">← Prev</button>
              <span className="flex items-center px-4 text-sm text-gray-600">Page {page + 1} of {data.totalPages}</span>
              <button disabled={data.last} onClick={() => setPage(p => p + 1)} className="btn-outline text-sm disabled:opacity-40">Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
