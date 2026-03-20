import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inquiriesApi } from '../../api/inquiries';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';
import { MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function BuyerInquiriesPage() {
  const [page, setPage] = useState(0);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['buyer-inquiries', page],
    queryFn: () => inquiriesApi.getBuyerInquiries({ page, size: 10 }).then(r => r.data.data),
  });

  const acceptCounterMutation = useMutation({
    mutationFn: inquiriesApi.acceptCounter,
    onSuccess: () => { toast.success('Counter accepted!'); qc.invalidateQueries(['buyer-inquiries']); },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed'),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Inquiries</h1>
      {isLoading ? (
        <Spinner className="py-20" />
      ) : data?.content?.length === 0 ? (
        <div className="text-center py-24 text-gray-400">
          <MessageSquare size={48} className="mx-auto mb-4 opacity-30" />
          <p className="mb-3">No inquiries sent yet</p>
          <Link to="/listings" className="btn-primary text-sm">Browse Listings</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {data.content.map(inq => (
            <div key={inq.id} className="card">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <Link to={`/listings/${inq.listingId}`}
                      className="font-semibold hover:text-primary-600 text-sm">{inq.listingTitle}</Link>
                    <StatusBadge status={inq.status} />
                  </div>
                  <p className="text-sm text-gray-500">Farmer: {inq.farmerName}</p>
                  {inq.offeredPrice && (
                    <p className="text-sm text-gray-600 mt-1">
                      Your offer: <span className="font-medium text-gray-800">₹{Number(inq.offeredPrice).toLocaleString('en-IN')}</span>
                    </p>
                  )}
                  {inq.counterPrice && (
                    <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm font-semibold text-blue-700">
                        Counter offer: ₹{Number(inq.counterPrice).toLocaleString('en-IN')}
                      </p>
                      {inq.counterMessage && <p className="text-sm text-blue-600 mt-0.5">"{inq.counterMessage}"</p>}
                      {inq.status === 'NEGOTIATING' && (
                        <button onClick={() => acceptCounterMutation.mutate(inq.id)}
                          className="mt-2 btn-primary text-sm py-1.5"
                          disabled={acceptCounterMutation.isPending}>
                          Accept Counter Offer
                        </button>
                      )}
                    </div>
                  )}
                  {inq.finalPrice && (
                    <p className="text-sm font-semibold text-green-700 mt-2">
                      ✅ Final Price: ₹{Number(inq.finalPrice).toLocaleString('en-IN')}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 mt-2">{format(new Date(inq.createdAt), 'dd MMM yyyy, hh:mm a')}</p>
                </div>
                <Link to={`/chat/${inq.id}`} className="btn-outline text-sm py-1.5 flex-shrink-0">
                  Chat
                </Link>
              </div>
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
