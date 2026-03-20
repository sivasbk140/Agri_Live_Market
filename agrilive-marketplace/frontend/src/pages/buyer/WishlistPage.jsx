import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import ListingCard from '../../components/ListingCard';
import Spinner from '../../components/Spinner';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function WishlistPage() {
  const [page, setPage] = useState(0);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['wishlist', page],
    queryFn: () => api.get('/wishlist', { params: { page, size: 12 } }).then(r => r.data.data),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Wishlist</h1>
      {isLoading ? (
        <Spinner className="py-20" />
      ) : data?.content?.length === 0 ? (
        <div className="text-center py-24 text-gray-400">
          <Heart size={48} className="mx-auto mb-4 opacity-30" />
          <p className="mb-3">No saved listings</p>
          <Link to="/listings" className="btn-primary text-sm">Browse Listings</Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {data.content.map(l => <ListingCard key={l.id} listing={l} />)}
          </div>
          {data.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="btn-outline text-sm disabled:opacity-40">← Prev</button>
              <span className="px-4 text-sm flex items-center">Page {page + 1} of {data.totalPages}</span>
              <button disabled={data.last} onClick={() => setPage(p => p + 1)} className="btn-outline text-sm disabled:opacity-40">Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
