import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api/admin';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';
import { Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminListingsPage() {
  const [page, setPage] = useState(0);
  const [rejectId, setRejectId] = useState(null);
  const [reason, setReason] = useState('');
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['pending-listings', page],
    queryFn: () => adminApi.getPendingListings({ page, size: 10 }).then(r => r.data.data),
  });

  const approveMutation = useMutation({
    mutationFn: adminApi.approveListing,
    onSuccess: () => { toast.success('Listing approved!'); qc.invalidateQueries(['pending-listings']); },
    onError: () => toast.error('Failed to approve'),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => adminApi.rejectListing(id, reason),
    onSuccess: () => { toast.success('Listing rejected'); setRejectId(null); setReason(''); qc.invalidateQueries(['pending-listings']); },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to reject'),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Listing Moderation</h1>
      <p className="text-sm text-gray-500 mb-6">Review and approve/reject farmer listings before they go live.</p>

      {isLoading ? (
        <Spinner className="py-20" />
      ) : data?.content?.length === 0 ? (
        <div className="text-center py-24 text-gray-400">
          <p className="text-5xl mb-3">✅</p>
          <p>No listings pending review!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {data.content.map(l => (
            <div key={l.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                  {l.images?.[0]
                    ? <img src={l.images[0].imageUrl} alt="" className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-3xl">🐄</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Link to={`/listings/${l.id}`} className="font-semibold hover:text-primary-600 line-clamp-1">
                      {l.title}
                    </Link>
                    <StatusBadge status={l.status} />
                  </div>
                  <p className="text-sm text-gray-500">
                    By <span className="font-medium">{l.farmerName}</span> · {l.categoryName} ·
                    ₹{Number(l.price).toLocaleString('en-IN')} · {l.state}, {l.district}
                  </p>
                  {l.description && (
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{l.description}</p>
                  )}
                </div>
                {l.status === 'PENDING_REVIEW' && (
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={() => approveMutation.mutate(l.id)}
                      className="flex items-center gap-1 bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-green-700"
                      disabled={approveMutation.isPending}>
                      <Check size={14} />Approve
                    </button>
                    <button onClick={() => setRejectId(l.id)}
                      className="flex items-center gap-1 border border-red-500 text-red-500 px-3 py-1.5 rounded-lg text-sm hover:bg-red-50">
                      <X size={14} />Reject
                    </button>
                  </div>
                )}
              </div>

              {/* Reject form */}
              {rejectId === l.id && (
                <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
                  <textarea className="input text-sm h-16 resize-none" placeholder="Reason for rejection (required)"
                    value={reason} onChange={e => setReason(e.target.value)} />
                  <div className="flex gap-2">
                    <button onClick={() => rejectMutation.mutate({ id: l.id, reason })}
                      disabled={!reason.trim() || rejectMutation.isPending}
                      className="btn-danger text-sm">
                      {rejectMutation.isPending ? 'Rejecting...' : 'Confirm Reject'}
                    </button>
                    <button onClick={() => setRejectId(null)} className="btn-outline text-sm">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          ))}

          {data.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="btn-outline text-sm disabled:opacity-40">← Prev</button>
              <span className="px-4 text-sm flex items-center">Page {page + 1} of {data.totalPages}</span>
              <button disabled={data.last} onClick={() => setPage(p => p + 1)} className="btn-outline text-sm disabled:opacity-40">Next →</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
