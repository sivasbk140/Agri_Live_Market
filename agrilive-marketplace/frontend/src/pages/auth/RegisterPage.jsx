import React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

const schema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile number'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['FARMER', 'BUYER']),
  state: z.string().optional(),
  district: z.string().optional(),
});

export default function RegisterPage() {
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: searchParams.get('role') || 'BUYER' },
  });

  const role = watch('role');

  const mutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: ({ data }) => {
      setAuth(data.data);
      toast.success('Account created! Please verify your email.');
      navigate(data.data.user.role === 'FARMER' ? '/farmer' : '/buyer');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Registration failed'),
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block"><span className="text-4xl">🌾</span></Link>
          <h1 className="text-2xl font-bold mt-3">Create your account</h1>
          <p className="text-gray-500 text-sm mt-1">Join thousands of farmers and buyers</p>
        </div>

        <div className="card">
          {/* Role selector */}
          <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-6">
            {['BUYER', 'FARMER'].map(r => (
              <label key={r} className={`flex-1 flex items-center justify-center gap-2 py-3 cursor-pointer text-sm font-medium transition-colors
                ${role === r ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>
                <input type="radio" value={r} {...register('role')} className="sr-only" />
                {r === 'BUYER' ? '🛒' : '🧑‍🌾'} {r === 'BUYER' ? 'I want to buy' : 'I want to sell'}
              </label>
            ))}
          </div>

          <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Full Name</label>
              <input {...register('fullName')} className="input" placeholder="Ramesh Kumar" />
              {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Email Address</label>
              <input {...register('email')} type="email" className="input" placeholder="you@example.com" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Mobile Number</label>
              <input {...register('phone')} type="tel" className="input" placeholder="9876543210" maxLength={10} />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Password</label>
              <input {...register('password')} type="password" className="input" placeholder="Min. 8 characters" />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">State</label>
                <input {...register('state')} className="input" placeholder="Maharashtra" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">District</label>
                <input {...register('district')} className="input" placeholder="Pune" />
              </div>
            </div>

            <button type="submit" className="btn-primary w-full py-2.5 text-base mt-2"
              disabled={mutation.isPending}>
              {mutation.isPending ? 'Creating account...' : `Register as ${role === 'FARMER' ? 'Farmer' : 'Buyer'}`}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
