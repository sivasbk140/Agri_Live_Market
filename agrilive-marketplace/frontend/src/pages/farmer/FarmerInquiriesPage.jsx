import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inquiriesApi } from '../../api/inquiries';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';
import { MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function FarmerInquiriesPage() {
  const [page, setPage] = useState(0);
  const [respondingId, setRespondingId] = useState(null);
  const [action, setAction] = useState('ACCEPT');
  const [counterPrice, setCounterPrice] = useState('');
  const [counterMsg, setCounterMsg] = useState('');
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['farmer-inquiries', page],
    queryFn: () => inquiriesApi.getFarmerInquiries({ page, size: 10 }).then(r => r.data.data),
  });

  const respondMutation = useMutation({
    mutationFn: ({ id, payload }) => inquiriesApi.respond(id, payload),
    onSuccess: () => {
      toast.success('Response sent!');
      setRespondingId(null);
      qc.invalidateQueries(['farmer-inquiries']);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to respond'),
  });

  const handleRespond = (inqId) => {
    respondMutation.mutate({
      id: inqId,
      payload: {
        action,
        counterPrice: counterPrice ? parseFloat(counterPrice) : undefined,
        counterMessage: counterMsg || undefined,
      },
    });
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Inquiries Received</h1>
      {isLoading ? (
        <Spinner className="py-20" />
      ) : data?.content?.length === 0 ? (
        <div className="text-center py-24 text-gray-400">
          <MessageSquare size={48} className="mx-auto mb-4 opacity-30" />
          <p>No inquiries yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {data.content.map(inq => (
            <div key={inq.id} className="card">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold">{inq.buyerName}</span>
                    <StatusBadge status={inq.status} />
                  </div>
                  <p className="text-sm text-gray-600 mb-1">
                    Listing: <Link to={`/listings/${inq.listingId}`} className="text-primary-600 hover:underline">
                      {inq.listingTitle}
                    </Link>
                  </p>
                  {inq.offeredPrice && (
                    <p className="text-sm font-medium text-green-700">
                      Offered: ₹{Number(inq.offeredPrice).toLocaleString('en-IN')}
                    </p>
                  )}
                  {inq.message && <p className="text-sm text-gray-500 mt-1 italic">"{inq.message}"</p>}
                  <p className="text-xs text-gray-400 mt-2">{format(new Date(inq.createdAt), 'dd MMM yyyy, hh:mm a')}</p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Link to={`/chat/${inq.id}`} className="btn-outline text-sm py-1.5">Chat</Link>
                  {inq.status === 'PENDING' && (
                    <button onClick={() => setRespondingId(inq.id)}
                      className="btn-primary text-sm py-1.5">Respond</button>
                  )}
                </div>
              </div>

              {/* Inline response form */}
              {respondingId === inq.id && (
                <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                  <div className="flex gap-2">
                    {['ACCEPT', 'COUNTER', 'REJECT'].map(a => (
                      <button key={a} onClick={() => setAction(a)}
                        className={`flex-1 py-1.5 rounded-lg text-sm font-medium border transition
                          ${action === a
                            ? a === 'ACCEPT' ? 'bg-green-600 text-white border-green-600'
                              : a === 'REJECT' ? 'bg-red-600 text-white border-red-600'
                              : 'bg-blue-600 text-white border-blue-600'
                            : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                        {a}
                      </button>
                    ))}
                  </div>
                  {action === 'COUNTER' && (
                    <>
                      <input className="input text-sm" type="number" placeholder="Your counter price (₹)"
                        value={counterPrice} onChange={e => setCounterPrice(e.target.value)} />
                      <textarea className="input text-sm h-16 resize-none" placeholder="Message (optional)"
                        value={counterMsg} onChange={e => setCounterMsg(e.target.value)} />
                    </>
                  )}
                  <div className="flex gap-2">
                    <button className="btn-primary flex-1" onClick={() => handleRespond(inq.id)}
                      disabled={respondMutation.isPending}>
                      {respondMutation.isPending ? 'Sending...' : 'Send Response'}
                    </button>
                    <button onClick={() => setRespondingId(null)} className="btn-outline px-4">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          ))}

          {data.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="btn-outline text-sm disabled:opacity-40">← Prev</button>
              <span className="px-4 text-sm flex items-center text-gray-600">Page {page + 1} of {data.totalPages}</span>
              <button disabled={data.last} onClick={() => setPage(p => p + 1)} className="btn-outline text-sm disabled:opacity-40">Next →</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
