import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api/admin';
import Spinner from '../../components/Spinner';
import { Plus, Edit, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminCategoriesPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', sortOrder: 0 });

  const { data: categories, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => adminApi.getCategories().then(r => r.data.data),
  });

  const createMutation = useMutation({
    mutationFn: adminApi.createCategory,
    onSuccess: () => { toast.success('Category created!'); qc.invalidateQueries(['admin-categories']); setShowForm(false); setForm({ name: '', description: '', sortOrder: 0 }); },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => adminApi.updateCategory(id, data),
    onSuccess: () => { toast.success('Category updated!'); qc.invalidateQueries(['admin-categories']); setEditId(null); },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed'),
  });

  const toggleMutation = useMutation({
    mutationFn: adminApi.toggleCategory,
    onSuccess: () => qc.invalidateQueries(['admin-categories']),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editId) updateMutation.mutate({ id: editId, data: form });
    else createMutation.mutate(form);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Categories</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} />Add Category
        </button>
      </div>

      {(showForm || editId) && (
        <div className="card mb-6">
          <h2 className="font-semibold mb-4">{editId ? 'Edit Category' : 'New Category'}</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input className="input text-sm" placeholder="Category name" required
              value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            <input className="input text-sm" placeholder="Description (optional)"
              value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
            <input className="input text-sm" type="number" placeholder="Sort order"
              value={form.sortOrder} onChange={e => setForm(p => ({ ...p, sortOrder: parseInt(e.target.value) }))} />
            <div className="flex gap-2">
              <button type="submit" className="btn-primary text-sm"
                disabled={createMutation.isPending || updateMutation.isPending}>
                {editId ? 'Update' : 'Create'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); setForm({ name: '', description: '', sortOrder: 0 }); }}
                className="btn-outline text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {isLoading ? (
        <Spinner />
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Name', 'Slug', 'Sort', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {categories?.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs font-mono">{c.slug}</td>
                  <td className="px-4 py-3 text-gray-500">{c.sortOrder}</td>
                  <td className="px-4 py-3">
                    <span className={c.active ? 'badge-green' : 'badge-gray'}>
                      {c.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => { setEditId(c.id); setForm({ name: c.name, description: c.description || '', sortOrder: c.sortOrder }); }}
                        className="p-1.5 hover:bg-gray-100 rounded-lg">
                        <Edit size={14} className="text-gray-500" />
                      </button>
                      <button onClick={() => toggleMutation.mutate(c.id)}
                        className="p-1.5 hover:bg-gray-100 rounded-lg">
                        {c.active
                          ? <ToggleRight size={16} className="text-green-500" />
                          : <ToggleLeft size={16} className="text-gray-400" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
