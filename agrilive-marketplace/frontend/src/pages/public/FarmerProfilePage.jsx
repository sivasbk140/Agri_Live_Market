import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { listingsApi } from '../../api/listings';
import ListingCard from '../../components/ListingCard';
import Spinner from '../../components/Spinner';
import { MapPin, Star, Package } from 'lucide-react';

export default function FarmerProfilePage() {
  const { id } = useParams();

  const { data: farmer, isLoading: loadingFarmer } = useQuery({
    queryKey: ['user', id],
    queryFn: () => api.get(`/users/${id}`).then(r => r.data.data),
  });

  const { data: listings, isLoading: loadingListings } = useQuery({
    queryKey: ['farmer-listings', id],
    queryFn: () => listingsApi.search({ farmerId: id, size: 12 }).then(r => r.data.data),
  });

  const { data: ratingData } = useQuery({
    queryKey: ['farmer-rating', id],
    queryFn: () => api.get(`/reviews/farmer/${id}/rating`).then(r => r.data.data),
  });

  if (loadingFarmer) return <Spinner className="py-32" size="lg" />;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Profile header */}
      <div className="card mb-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-3xl flex-shrink-0">
          {farmer?.fullName?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{farmer?.fullName}</h1>
          <p className="text-gray-500 text-sm capitalize mt-1">Verified Farmer</p>
          {(farmer?.district || farmer?.state) && (
            <p className="flex items-center gap-1 text-sm text-gray-500 mt-2">
              <MapPin size={14} />
              {[farmer.village, farmer.district, farmer.state].filter(Boolean).join(', ')}
            </p>
          )}
        </div>
        <div className="flex gap-6 text-center">
          <div>
            <p className="text-2xl font-bold text-primary-600">
              {ratingData?.averageRating ? Number(ratingData.averageRating).toFixed(1) : '—'}
            </p>
            <p className="text-xs text-gray-500 flex items-center gap-1"><Star size={11} />Rating</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-primary-600">{listings?.totalElements || 0}</p>
            <p className="text-xs text-gray-500 flex items-center gap-1"><Package size={11} />Listings</p>
          </div>
        </div>
      </div>

      {/* Listings */}
      <h2 className="text-xl font-semibold mb-4">Listings by {farmer?.fullName}</h2>
      {loadingListings ? (
        <Spinner />
      ) : listings?.content?.length === 0 ? (
        <p className="text-gray-400 text-center py-16">No active listings</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {listings?.content?.map(l => <ListingCard key={l.id} listing={l} />)}
        </div>
      )}
    </div>
  );
}
