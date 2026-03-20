import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🌾</span>
              <span className="font-bold text-white text-xl">AgriLive</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed max-w-sm">
              India's trusted marketplace for agri-livestock. Connecting farmers
              and buyers directly — transparent pricing, genuine sellers.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Marketplace</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/listings?categoryId=cattle" className="hover:text-white">Cattle</Link></li>
              <li><Link to="/listings?categoryId=poultry" className="hover:text-white">Poultry</Link></li>
              <li><Link to="/listings?categoryId=goat-sheep" className="hover:text-white">Goat & Sheep</Link></li>
              <li><Link to="/listings?categoryId=crops" className="hover:text-white">Crops</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Account</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/register" className="hover:text-white">Register as Farmer</Link></li>
              <li><Link to="/register" className="hover:text-white">Register as Buyer</Link></li>
              <li><Link to="/login" className="hover:text-white">Login</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-gray-700 text-sm text-gray-500 text-center">
          © {new Date().getFullYear()} AgriLive Marketplace. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
