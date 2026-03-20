import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { listingsApi } from '../../api/listings';
import { adminApi } from '../../api/admin';
import ListingCard from '../../components/ListingCard';
import Spinner from '../../components/Spinner';
import { Search, ArrowRight, Shield, Zap, TrendingUp } from 'lucide-react';

const CATEGORY_ICONS = {
  cattle: '🐄', poultry: '🐓', 'goat-sheep': '🐐', pig: '🐖',
  'fish-aqua': '🐟', 'horse-mule': '🐴', crops: '🌾', dairy: '🥛',
  'farm-equipment': '🚜', organic: '🌿',
};

export default function HomePage() {
  const navigate = useNavigate();
  const [search, setSearch] = React.useState('');

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => adminApi.getCategories().then(r => r.data.data),
  });

  const { data: featuredListings, isLoading } = useQuery({
    queryKey: ['featured-listings'],
    queryFn: () => listingsApi.search({ size: 8, sortBy: 'newest' }).then(r => r.data.data),
  });

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/listings?keyword=${encodeURIComponent(search)}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-agri-green via-primary-700 to-primary-800 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 leading-tight">
            India's #1 Agri-Livestock Marketplace
          </h1>
          <p className="text-primary-100 text-lg mb-8 max-w-2xl mx-auto">
            Buy and sell cattle, poultry, goats, fish, crops, and more. Connect directly with farmers.
            Negotiate the best price — transparently.
          </p>
          <form onSubmit={handleSearch} className="flex gap-2 max-w-lg mx-auto">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search cattle, poultry, goats..."
                className="input pl-10 py-3 text-gray-900 rounded-xl"
              />
            </div>
            <button type="submit" className="btn-primary px-6 py-3 rounded-xl text-base font-semibold whitespace-nowrap">
              Search
            </button>
          </form>
          <div className="flex flex-wrap justify-center gap-4 mt-8 text-sm text-primary-200">
            <span>🐄 Cattle</span>
            <span>🐓 Poultry</span>
            <span>🐐 Goat & Sheep</span>
            <span>🌾 Crops</span>
            <span>🐟 Fish & Aqua</span>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-gray-100 py-8">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-3 gap-4 text-center">
          {[
            { label: 'Active Listings', value: '5,000+' },
            { label: 'Verified Farmers', value: '2,000+' },
            { label: 'States Covered', value: '28' },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-2xl md:text-3xl font-extrabold text-primary-600">{value}</p>
              <p className="text-sm text-gray-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Browse by Category</h2>
          <Link to="/listings" className="text-primary-600 text-sm font-medium flex items-center gap-1 hover:underline">
            View All <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {categories?.map(cat => (
            <Link
              key={cat.id}
              to={`/listings?categoryId=${cat.id}`}
              className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-gray-100
                         hover:border-primary-300 hover:shadow-md transition-all group cursor-pointer"
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">
                {CATEGORY_ICONS[cat.slug] || '🌿'}
              </span>
              <span className="text-xs font-medium text-gray-700 text-center">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured listings */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Latest Listings</h2>
          <Link to="/listings" className="text-primary-600 text-sm font-medium flex items-center gap-1 hover:underline">
            See All <ArrowRight size={14} />
          </Link>
        </div>

        {isLoading ? (
          <Spinner className="py-20" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {featuredListings?.content?.map(listing => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </section>

      {/* Why AgriLive */}
      <section className="bg-gray-50 py-16 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-10">Why AgriLive?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Shield, title: 'Verified Farmers', desc: 'Every farmer is admin-verified before listings go live.' },
              { icon: Zap,    title: 'Instant Inquiry',  desc: 'Send "Get Best Price" requests to farmers in one tap.' },
              { icon: TrendingUp, title: 'Price Negotiation', desc: 'Counter-offer, accept, or negotiate — all in-app.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card text-center py-8">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon size={22} className="text-primary-600" />
                </div>
                <h3 className="font-semibold mb-2">{title}</h3>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-agri-green text-white py-16 px-4 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to sell your livestock?</h2>
        <p className="text-primary-100 mb-8 max-w-md mx-auto">
          Register as a farmer for free and post your first listing in minutes.
        </p>
        <Link to="/register" className="bg-white text-agri-green font-bold px-8 py-3 rounded-xl hover:bg-primary-50 transition">
          Start Selling →
        </Link>
      </section>
    </div>
  );
}
