import React from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';
import { User, MapPin, Phone, Mail } from 'lucide-react';

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();

  const { register, handleSubmit } = useForm({
    values: {
      fullName: user?.fullName || '',
      phone: user?.phone || '',
      state: user?.state || '',
      district: user?.district || '',
      village: user?.village || '',
      pincode: user?.pincode || '',
    },
  });

  const mutation = useMutation({
    mutationFn: (data) => api.put('/users/me', data),
    onSuccess: ({ data }) => {
      updateUser(data.data);
      toast.success('Profile updated!');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Update failed'),
  });

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">My Profile</h1>

      {/* Profile header */}
      <div className="card mb-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-2xl">
          {user?.fullName?.[0]?.toUpperCase()}
        </div>
        <div>
          <p className="font-bold text-lg">{user?.fullName}</p>
          <p className="text-sm text-gray-500 capitalize">{user?.role?.toLowerCase()}</p>
          <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
            <span className={user?.verified ? 'text-green-600' : 'text-yellow-600'}>
              {user?.verified ? '✓ Email verified' : '⚠ Email not verified'}
            </span>
          </div>
        </div>
      </div>

      {/* Edit form */}
      <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="card space-y-4">
        <h2 className="font-semibold">Edit Profile</h2>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">Full Name</label>
          <input {...register('fullName')} className="input" />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block flex items-center gap-1">
            <Mail size={14} />Email
          </label>
          <input value={user?.email} disabled className="input bg-gray-50 text-gray-400 cursor-not-allowed" />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block flex items-center gap-1">
            <Phone size={14} />Mobile
          </label>
          <input {...register('phone')} className="input" placeholder="9876543210" />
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
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Village / Town</label>
            <input {...register('village')} className="input" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Pincode</label>
            <input {...register('pincode')} className="input" maxLength={6} />
          </div>
        </div>

        <button type="submit" className="btn-primary w-full" disabled={mutation.isPending}>
          {mutation.isPending ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
