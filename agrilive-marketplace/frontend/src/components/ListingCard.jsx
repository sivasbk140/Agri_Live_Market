import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Tag, Eye, MessageSquare } from 'lucide-react';
import StatusBadge from './StatusBadge';

const UNIT_LABELS = {
  per_head: '/head',
  per_kg: '/kg',
  per_lot: '/lot',
  per_dozen: '/dozen',
};

export default function ListingCard({ listing }) {
  const primaryImage = listing.images?.find(i => i.primary) || listing.images?.[0];

  return (
    <Link to={`/listings/${listing.id}`} className="group block">
      <div className="card p-0 overflow-hidden hover:shadow-md transition-shadow">
        {/* Image */}
        <div className="relative h-48 bg-gray-100 overflow-hidden">
          {primaryImage ? (
            <img
              src={primaryImage.imageUrl}
              alt={listing.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300 text-5xl">
              🐄
            </div>
          )}
          <div className="absolute top-2 left-2">
            <StatusBadge status={listing.status} />
          </div>
          {listing.negotiable && (
            <div className="absolute top-2 right-2 badge-blue">Negotiable</div>
          )}
        </div>

        {/* Info */}
        <div className="p-3">
          <p className="text-xs text-primary-600 font-medium mb-1">{listing.categoryName}</p>
          <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2 mb-2">
            {listing.title}
          </h3>

          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="text-lg font-bold text-gray-900">
                ₹{Number(listing.price).toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-gray-500 ml-1">
                {UNIT_LABELS[listing.unit] || `/${listing.unit}`}
              </span>
            </div>
            {listing.quantity > 1 && (
              <span className="text-xs text-gray-500">Qty: {listing.quantity}</span>
            )}
          </div>

          {(listing.state || listing.district) && (
            <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
              <MapPin size={12} />
              <span>{[listing.village, listing.district, listing.state].filter(Boolean).join(', ')}</span>
            </div>
          )}

          <div className="flex items-center gap-3 text-xs text-gray-400 border-t border-gray-100 pt-2 mt-1">
            <span className="flex items-center gap-1"><Eye size={12} />{listing.viewsCount}</span>
            <span className="flex items-center gap-1"><MessageSquare size={12} />{listing.inquiryCount}</span>
            <span className="ml-auto font-medium text-gray-600">{listing.farmerName}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
