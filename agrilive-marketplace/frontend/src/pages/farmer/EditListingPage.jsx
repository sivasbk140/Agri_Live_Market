import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { listingsApi } from '../../api/listings';
import { adminApi } from '../../api/admin';
import { useForm } from 'react-hook-form';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

export default function EditListingPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => listingsApi.getById(id).then(r => r.data.data),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => adminApi.getCategories().then(r => r.data.data),
  });

  const { register, handleSubmit } = useForm({
    values: listing ? {
      title: listing.title,
      description: listing.description || '',
      price: listing.price,
      minPrice: listing.minPrice || '',
      unit: listing.unit,
      quantity: listing.quantity,
      categoryId: listing.categoryId,
      breed: listing.breed || '',
      ageMonths: listing.ageMonths || '',
      weightKg: listing.weightKg || '',
      gender: listing.gender || 'NA',
      state: listing.state || '',
      district: listing.district || '',
      village: listing.village || '',
      pincode: listing.pincode || '',
      negotiable: listing.negotiable,
    } : {},
  });

  const mutation = useMutation({
    mutationFn: (data) => listingsApi.update(id, data),
    onSuccess: () => { toast.success('Listing updated!'); navigate('/farmer/listings'); },
    onError: (err) => toast.error(err.response?.data?.error || 'Update failed'),
  });

  if (isLoading) return <Spinner className="py-20" />;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Edit Listing</h1>
      <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-4">
        <div className="card space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Title</label>
            <input {...register('title')} className="input" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Category</label>
            <select {...register('categoryId')} className="input">
              {categories?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Description</label>
            <textarea {...register('description')} className="input h-24 resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Price (₹)</label>
              <input {...register('price')} type="number" className="input" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Quantity</label>
              <input {...register('quantity')} type="number" className="input" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">State</label>
              <input {...register('state')} className="input" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">District</label>
              <input {...register('district')} className="input" />
            </div>
          </div>
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register('negotiable')} className="w-4 h-4 accent-primary-600" />
            <span className="text-sm text-gray-700">Price is negotiable</span>
          </label>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn-outline flex-1">Cancel</button>
          <button type="submit" className="btn-primary flex-1" disabled={mutation.isPending}>
            {mutation.isPending ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
