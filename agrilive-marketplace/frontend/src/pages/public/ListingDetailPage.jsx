import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listingsApi } from '../../api/listings';
import { inquiriesApi } from '../../api/inquiries';
import { useAuthStore } from '../../store/authStore';
import Spinner from '../../components/Spinner';
import StatusBadge from '../../components/StatusBadge';
import { MapPin, Phone, Star, MessageSquare, Heart, Share2, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function ListingDetailPage() {
  const { id } = useParams();
  const { token, isBuyer } = useAuthStore();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [currentImg, setCurrentImg] = useState(0);
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [offeredPrice, setOfferedPrice] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => listingsApi.getById(id).then(r => r.data.data),
  });

  const inquireMutation = useMutation({
    mutationFn: (data) => inquiriesApi.create(data),
    onSuccess: () => {
      toast.success('Inquiry sent! The farmer will respond shortly.');
      setShowInquiryForm(false);
      qc.invalidateQueries(['listing', id]);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to send inquiry'),
  });

  const handleInquiry = (e) => {
    e.preventDefault();
    if (!token) { navigate('/login'); return; }
    inquireMutation.mutate({
      listingId: id,
      offeredPrice: offeredPrice ? parseFloat(offeredPrice) : undefined,
      quantity: parseInt(quantity),
      message,
    });
  };

  if (isLoading) return <Spinner className="py-32" size="lg" />;
  if (!listing) return <div className="text-center py-32 text-gray-400">Listing not found</div>;

  const images = listing.images || [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Link to="/listings" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ChevronLeft size={16} />Back to listings
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left — Images + Details */}
        <div className="lg:col-span-2">
          {/* Image gallery */}
          <div className="relative bg-gray-100 rounded-xl overflow-hidden h-80 md:h-96 mb-3">
            {images.length > 0 ? (
              <img src={images[currentImg]?.imageUrl} alt={listing.title}
                className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-8xl">🐄</div>
            )}
            {images.length > 1 && (
              <>
                <button onClick={() => setCurrentImg(i => Math.max(0, i - 1))}
                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full">
                  <ChevronLeft size={16} />
                </button>
                <button onClick={() => setCurrentImg(i => Math.min(images.length - 1, i + 1))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full">
                  <ChevronRight size={16} />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {images.map((_, i) => (
                    <button key={i} onClick={() => setCurrentImg(i)}
                      className={`w-2 h-2 rounded-full ${i === currentImg ? 'bg-white' : 'bg-white/50'}`} />
                  ))}
                </div>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button key={i} onClick={() => setCurrentImg(i)}
                  className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${i === currentImg ? 'border-primary-500' : 'border-transparent'}`}>
                  <img src={img.imageUrl} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Details */}
          <div className="card mb-4">
            <div className="flex items-start justify-between mb-3 gap-2">
              <div>
                <span className="text-xs text-primary-600 font-medium">{listing.categoryName}</span>
                <h1 className="text-2xl font-bold text-gray-900 mt-1">{listing.title}</h1>
              </div>
              <StatusBadge status={listing.status} />
            </div>

            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-3xl font-extrabold text-gray-900">
                ₹{Number(listing.price).toLocaleString('en-IN')}
              </span>
              <span className="text-gray-500 text-sm">/{listing.unit?.replace('per_', '')}</span>
              {listing.negotiable && <span className="badge-blue ml-2">Negotiable</span>}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm mb-6">
              {[
                { label: 'Quantity', value: listing.quantity },
                listing.breed && { label: 'Breed', value: listing.breed },
                listing.ageMonths && { label: 'Age', value: `${listing.ageMonths} months` },
                listing.weightKg && { label: 'Weight', value: `${listing.weightKg} kg` },
                listing.gender && listing.gender !== 'NA' && { label: 'Gender', value: listing.gender },
              ].filter(Boolean).map(({ label, value }) => (
                <div key={label} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="font-semibold text-gray-800 mt-0.5">{value}</p>
                </div>
              ))}
            </div>

            {listing.description && (
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Description</h3>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{listing.description}</p>
              </div>
            )}
          </div>

          {/* Location */}
          {(listing.state || listing.district) && (
            <div className="card mb-4 flex items-center gap-2 text-sm text-gray-600">
              <MapPin size={16} className="text-primary-600 flex-shrink-0" />
              <span>{[listing.village, listing.district, listing.state, listing.pincode].filter(Boolean).join(', ')}</span>
            </div>
          )}
        </div>

        {/* Right — Farmer info + Inquiry */}
        <div className="space-y-4">
          {/* Farmer card */}
          <div className="card">
            <h3 className="font-semibold mb-3">Farmer Details</h3>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-lg">
                {listing.farmerName?.[0]?.toUpperCase()}
              </div>
              <div>
                <Link to={`/farmers/${listing.farmerId}`} className="font-semibold hover:text-primary-600">
                  {listing.farmerName}
                </Link>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                  <Phone size={11} />{listing.farmerPhone}
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-400">
              Posted {format(new Date(listing.createdAt), 'dd MMM yyyy')}
            </p>
          </div>

          {/* Inquiry box */}
          {listing.status === 'ACTIVE' && (
            <div className="card">
              {!showInquiryForm ? (
                <div className="space-y-3">
                  <h3 className="font-semibold">Interested in this listing?</h3>
                  {listing.negotiable && (
                    <p className="text-sm text-gray-500">
                      Price is negotiable — send a "Get Best Price" request.
                    </p>
                  )}
                  <button
                    onClick={() => { if (!token) navigate('/login'); else setShowInquiryForm(true); }}
                    className="btn-primary w-full flex items-center justify-center gap-2"
                  >
                    <MessageSquare size={16} />
                    Get Best Price
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInquiry}>
                  <h3 className="font-semibold mb-4">Send Inquiry</h3>
                  <div className="space-y-3">
                    {listing.negotiable && (
                      <div>
                        <label className="text-xs font-medium text-gray-600 mb-1 block">
                          Your Offered Price (₹) <span className="text-gray-400">(optional)</span>
                        </label>
                        <input className="input text-sm" type="number" placeholder={`Listed: ₹${listing.price}`}
                          value={offeredPrice} onChange={e => setOfferedPrice(e.target.value)} />
                      </div>
                    )}
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1 block">Quantity</label>
                      <input className="input text-sm" type="number" min={1} max={listing.quantity}
                        value={quantity} onChange={e => setQuantity(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1 block">Message (optional)</label>
                      <textarea className="input text-sm h-20 resize-none" placeholder="Any specific requirements..."
                        value={message} onChange={e => setMessage(e.target.value)} />
                    </div>
                    <div className="flex gap-2">
                      <button type="submit" className="btn-primary flex-1"
                        disabled={inquireMutation.isPending}>
                        {inquireMutation.isPending ? 'Sending...' : 'Send Inquiry'}
                      </button>
                      <button type="button" onClick={() => setShowInquiryForm(false)}
                        className="btn-outline px-3">Cancel</button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Stats */}
          <div className="card text-sm text-gray-500">
            <div className="flex justify-between">
              <span>Views</span><span className="font-medium text-gray-700">{listing.viewsCount}</span>
            </div>
            <div className="flex justify-between mt-2">
              <span>Inquiries</span><span className="font-medium text-gray-700">{listing.inquiryCount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
