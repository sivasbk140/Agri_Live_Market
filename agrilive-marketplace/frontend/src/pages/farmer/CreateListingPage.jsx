import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { listingsApi } from '../../api/listings';
import { adminApi } from '../../api/admin';
import toast from 'react-hot-toast';
import { Upload, X, CheckCircle, Image as ImageIcon } from 'lucide-react';

const schema = z.object({
  title:       z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().optional(),
  price:       z.number({ coerce: true }).positive('Price must be positive'),
  minPrice:    z.number({ coerce: true }).optional(),
  unit:        z.string().min(1, 'Select unit'),
  quantity:    z.number({ coerce: true }).int().positive(),
  categoryId:  z.string().uuid('Select a category'),
  breed:       z.string().optional(),
  ageMonths:   z.number({ coerce: true }).optional(),
  weightKg:    z.number({ coerce: true }).optional(),
  gender:      z.string().optional(),
  state:       z.string().optional(),
  district:    z.string().optional(),
  village:     z.string().optional(),
  pincode:     z.string().regex(/^\d{6}$/).optional().or(z.literal('')),
  negotiable:  z.boolean(),
});

const UNITS   = ['per_head', 'per_kg', 'per_lot', 'per_dozen'];
const GENDERS = ['MALE', 'FEMALE', 'MIXED', 'NA'];

export default function CreateListingPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Step tracking: 'form' | 'images'
  const [step, setStep]             = useState('form');
  const [createdListing, setCreatedListing] = useState(null);
  const [imageFiles, setImageFiles] = useState([]);   // { file, preview, uploading, done, error }

  const { data: categories, isLoading: catLoading, error: catError } = useQuery({
    queryKey: ['categories'],
    queryFn: () => adminApi.getCategories().then(r => r.data.data),
  });

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { unit: 'per_head', quantity: 1, negotiable: true, gender: 'NA' },
  });

  const createMutation = useMutation({
    mutationFn: listingsApi.create,
    onSuccess: ({ data }) => {
      setCreatedListing(data.data);
      setStep('images');
      toast.success('Listing created! Now add photos.');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to create listing'),
  });

  const onSubmit = (data) => {
    const payload = {
      ...data,
      price:     parseFloat(data.price),
      minPrice:  data.minPrice ? parseFloat(data.minPrice) : undefined,
      quantity:  parseInt(data.quantity),
      ageMonths: data.ageMonths ? parseInt(data.ageMonths) : undefined,
      weightKg:  data.weightKg ? parseFloat(data.weightKg) : undefined,
    };
    createMutation.mutate(payload);
  };

  // ── Image upload step ──────────────────────────────────────────
  const handleFileSelect = (e) => {
    const selected = Array.from(e.target.files).slice(0, 6 - imageFiles.length);
    const newFiles = selected.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      uploading: false,
      done: false,
      error: null,
    }));
    setImageFiles(prev => [...prev, ...newFiles]);
    e.target.value = '';
  };

  const removeFile = (idx) => {
    setImageFiles(prev => {
      URL.revokeObjectURL(prev[idx].preview);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const uploadAll = async () => {
    const pending = imageFiles.filter(f => !f.done);
    if (!pending.length) {
      navigate('/farmer/listings');
      return;
    }

    for (let i = 0; i < imageFiles.length; i++) {
      if (imageFiles[i].done) continue;

      setImageFiles(prev => prev.map((f, idx) =>
        idx === i ? { ...f, uploading: true, error: null } : f));

      const formData = new FormData();
      formData.append('file', imageFiles[i].file);
      formData.append('primary', i === 0 ? 'true' : 'false');

      try {
        await listingsApi.uploadImage(createdListing.id, formData);
        setImageFiles(prev => prev.map((f, idx) =>
          idx === i ? { ...f, uploading: false, done: true } : f));
      } catch (err) {
        const msg = err.response?.data?.error || 'Upload failed';
        setImageFiles(prev => prev.map((f, idx) =>
          idx === i ? { ...f, uploading: false, error: msg } : f));
        toast.error(`Image ${i + 1}: ${msg}`);
      }
    }
    toast.success('All images uploaded!');
  };

  const Field = ({ label, error, children, required }) => (
    <div>
      <label className="text-sm font-medium text-gray-700 mb-1 block">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );

  // ── Step 2: Image upload UI ────────────────────────────────────
  if (step === 'images') {
    const allDone = imageFiles.length > 0 && imageFiles.every(f => f.done);
    const anyUploading = imageFiles.some(f => f.uploading);

    return (
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <CheckCircle className="text-primary-600" size={24} />
          <div>
            <h1 className="text-2xl font-bold">Listing Created!</h1>
            <p className="text-sm text-gray-500">Now add photos to attract buyers (optional — max 6)</p>
          </div>
        </div>

        <div className="card space-y-5">
          <h2 className="font-semibold text-gray-700 flex items-center gap-2">
            <ImageIcon size={18} /> Upload Product Photos
          </h2>

          {/* Drop zone */}
          {imageFiles.length < 6 && (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer
                         hover:border-primary-400 hover:bg-primary-50 transition-colors"
            >
              <Upload className="mx-auto text-gray-400 mb-2" size={32} />
              <p className="text-sm font-medium text-gray-600">Click to select photos</p>
              <p className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP · Max 10 MB each · Up to {6 - imageFiles.length} more</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleFileSelect}
              />
            </div>
          )}

          {/* Preview grid */}
          {imageFiles.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {imageFiles.map((item, idx) => (
                <div key={idx} className="relative rounded-lg overflow-hidden border border-gray-200 aspect-square bg-gray-50">
                  <img src={item.preview} alt="" className="w-full h-full object-cover" />

                  {/* Overlay states */}
                  {item.uploading && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                  {item.done && (
                    <div className="absolute inset-0 bg-primary-600/30 flex items-center justify-center">
                      <CheckCircle className="text-white" size={28} />
                    </div>
                  )}
                  {item.error && (
                    <div className="absolute bottom-0 inset-x-0 bg-red-500 text-white text-xs text-center py-1">
                      {item.error}
                    </div>
                  )}

                  {idx === 0 && (
                    <span className="absolute top-1 left-1 bg-primary-600 text-white text-xs px-1.5 py-0.5 rounded">
                      Primary
                    </span>
                  )}

                  {!item.uploading && !item.done && (
                    <button
                      onClick={() => removeFile(idx)}
                      className="absolute top-1 right-1 bg-white rounded-full p-0.5 shadow hover:bg-red-50"
                    >
                      <X size={14} className="text-gray-600" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => navigate('/farmer/listings')}
              className="btn-outline flex-1"
              disabled={anyUploading}
            >
              Skip — Go to My Listings
            </button>
            <button
              onClick={uploadAll}
              disabled={imageFiles.length === 0 || anyUploading || allDone}
              className="btn-primary flex-1 py-3"
            >
              {anyUploading ? 'Uploading...' : allDone ? 'Done!' : `Upload ${imageFiles.length} Photo${imageFiles.length !== 1 ? 's' : ''}`}
            </button>
          </div>
          {allDone && (
            <button onClick={() => navigate('/farmer/listings')} className="btn-primary w-full py-3">
              Go to My Listings →
            </button>
          )}
        </div>

        <p className="text-xs text-gray-400 text-center mt-4">
          Your listing is submitted for admin review and will go live once approved.
        </p>
      </div>
    );
  }

  // ── Step 1: Listing form ───────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Create New Listing</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-700">Basic Information</h2>

          <Field label="Listing Title" error={errors.title?.message} required>
            <input {...register('title')} className="input"
              placeholder="e.g. 5 Holstein Friesian Cows — High Yield Dairy" />
          </Field>

          <Field label="Category" error={errors.categoryId?.message} required>
            <select {...register('categoryId')} className="input">
              <option value="">
                {catLoading ? 'Loading...' : catError ? 'Error loading categories' : 'Select a category'}
              </option>
              {categories?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {catError && <p className="text-red-500 text-xs mt-1">Failed to load: {catError.message}</p>}
          </Field>

          <Field label="Description">
            <textarea {...register('description')} className="input h-28 resize-none"
              placeholder="Describe your livestock/product in detail..." />
          </Field>
        </div>

        {/* Pricing */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-700">Pricing & Quantity</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Price (₹)" error={errors.price?.message} required>
              <input {...register('price')} type="number" className="input" placeholder="15000" />
            </Field>
            <Field label="Unit" error={errors.unit?.message} required>
              <select {...register('unit')} className="input">
                {UNITS.map(u => <option key={u} value={u}>{u.replace('per_', 'Per ').replace('_', ' ')}</option>)}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Min Acceptable Price (₹)">
              <input {...register('minPrice')} type="number" className="input" placeholder="Optional" />
            </Field>
            <Field label="Quantity" error={errors.quantity?.message} required>
              <input {...register('quantity')} type="number" min={1} className="input" />
            </Field>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" {...register('negotiable')} className="w-4 h-4 accent-primary-600" />
            <span className="text-sm text-gray-700">Price is negotiable</span>
          </label>
        </div>

        {/* Animal Details */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-700">Animal / Product Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Breed">
              <input {...register('breed')} className="input" placeholder="e.g. HF, Gir, Sahiwal" />
            </Field>
            <Field label="Gender">
              <select {...register('gender')} className="input">
                {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </Field>
            <Field label="Age (months)">
              <input {...register('ageMonths')} type="number" className="input" placeholder="24" />
            </Field>
            <Field label="Weight (kg)">
              <input {...register('weightKg')} type="number" className="input" placeholder="450" />
            </Field>
          </div>
        </div>

        {/* Location */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-700">Location</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="State">
              <input {...register('state')} className="input" placeholder="Maharashtra" />
            </Field>
            <Field label="District">
              <input {...register('district')} className="input" placeholder="Pune" />
            </Field>
            <Field label="Village / Town">
              <input {...register('village')} className="input" placeholder="Alandi" />
            </Field>
            <Field label="Pincode" error={errors.pincode?.message}>
              <input {...register('pincode')} className="input" placeholder="411001" maxLength={6} />
            </Field>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn-outline flex-1">Cancel</button>
          <button type="submit" className="btn-primary flex-1 py-3" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Submitting...' : 'Next: Add Photos →'}
          </button>
        </div>
      </form>
    </div>
  );
}
