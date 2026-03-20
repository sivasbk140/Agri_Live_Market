import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { listingsApi } from '../../api/listings';
import { adminApi } from '../../api/admin';
import ListingCard from '../../components/ListingCard';
import Spinner from '../../components/Spinner';
import { Search, SlidersHorizontal, X } from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'newest',       label: 'Newest First' },
  { value: 'price_asc',    label: 'Price: Low to High' },
  { value: 'price_desc',   label: 'Price: High to Low' },
  { value: 'most_enquired',label: 'Most Enquired' },
];

export default function ListingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(0);

  const filters = {
    keyword:    searchParams.get('keyword') || '',
    categoryId: searchParams.get('categoryId') || '',
    state:      searchParams.get('state') || '',
    minPrice:   searchParams.get('minPrice') || '',
    maxPrice:   searchParams.get('maxPrice') || '',
    sortBy:     searchParams.get('sortBy') || 'newest',
  };

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => adminApi.getCategories().then(r => r.data.data),
  });

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['listings', filters, page],
    queryFn: () => {
      const params = { page, size: 20 };
      Object.entries(filters).forEach(([k, v]) => { if (v && v !== '') params[k] = v; });
      return listingsApi.search(params).then(r => r.data.data);
    },
  });

  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value); else params.delete(key);
    setSearchParams(params);
    setPage(0);
  };

  const clearFilters = () => {
    setSearchParams({});
    setPage(0);
  };

  const hasFilters = Object.values(filters).some(v => v && v !== 'newest');

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold">Livestock & Agri Listings</h1>
          {data && (
            <p className="text-sm text-gray-500 mt-1">
              {data.totalElements.toLocaleString()} listings found
            </p>
          )}
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 btn-outline text-sm"
        >
          <SlidersHorizontal size={16} />
          Filters
          {hasFilters && <span className="w-2 h-2 bg-primary-600 rounded-full" />}
        </button>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="card mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Category</label>
              <select className="input text-sm" value={filters.categoryId}
                onChange={e => updateFilter('categoryId', e.target.value)}>
                <option value="">All Categories</option>
                {categories?.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">State</label>
              <input className="input text-sm" placeholder="e.g. Maharashtra"
                value={filters.state} onChange={e => updateFilter('state', e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Min Price (₹)</label>
              <input className="input text-sm" type="number" placeholder="0"
                value={filters.minPrice} onChange={e => updateFilter('minPrice', e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Max Price (₹)</label>
              <input className="input text-sm" type="number" placeholder="Any"
                value={filters.maxPrice} onChange={e => updateFilter('maxPrice', e.target.value)} />
            </div>
          </div>
          {hasFilters && (
            <button onClick={clearFilters}
              className="mt-3 text-sm text-red-500 hover:underline flex items-center gap-1">
              <X size={14} />Clear all filters
            </button>
          )}
        </div>
      )}

      {/* Sort + Search */}
      <div className="flex flex-wrap gap-3 mb-6 items-center">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9 text-sm"
            placeholder="Search listings..."
            value={filters.keyword}
            onChange={e => updateFilter('keyword', e.target.value)}
          />
        </div>
        <select className="input text-sm w-auto" value={filters.sortBy}
          onChange={e => updateFilter('sortBy', e.target.value)}>
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {/* Listings grid */}
      {isLoading ? (
        <Spinner className="py-24" />
      ) : isError ? (
        <div className="text-center py-24 text-red-400">
          <p className="text-5xl mb-4">⚠️</p>
          <p className="text-lg font-medium">Failed to load listings</p>
          <p className="text-sm mt-2 font-mono bg-red-50 text-red-600 px-3 py-2 rounded inline-block">
            {error?.response?.data?.error || error?.message || 'Unknown error'}
          </p>
        </div>
      ) : !data?.content?.length ? (
        <div className="text-center py-24 text-gray-400">
          <p className="text-5xl mb-4">🔍</p>
          <p className="text-lg font-medium">No listings found</p>
          <p className="text-sm mt-1">Try adjusting your filters or check back later</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {data?.content?.map(listing => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>

          {/* Pagination */}
          {data?.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
                className="btn-outline text-sm disabled:opacity-40">← Prev</button>
              <span className="flex items-center px-4 text-sm text-gray-600">
                Page {page + 1} of {data.totalPages}
              </span>
              <button disabled={data.last} onClick={() => setPage(p => p + 1)}
                className="btn-outline text-sm disabled:opacity-40">Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
