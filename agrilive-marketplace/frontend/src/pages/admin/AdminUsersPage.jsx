import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api/admin';
import Spinner from '../../components/Spinner';
import { UserCheck, UserX, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const ROLE_BADGE = {
  ADMIN:  'badge-blue',
  FARMER: 'badge-green',
  BUYER:  'badge-yellow',
};

export default function AdminUsersPage() {
  const [page, setPage] = useState(0);
  const [roleFilter, setRoleFilter] = useState('');
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, roleFilter],
    queryFn: () => adminApi.getUsers({ page, size: 15, role: roleFilter || undefined }).then(r => r.data.data),
  });

  const toggleMutation = useMutation({
    mutationFn: adminApi.toggleUser,
    onSuccess: () => { toast.success('User status updated'); qc.invalidateQueries(['admin-users']); },
    onError: () => toast.error('Failed to update'),
  });

  const promoteMutation = useMutation({
    mutationFn: adminApi.promoteAdmin,
    onSuccess: () => { toast.success('User promoted to Admin'); qc.invalidateQueries(['admin-users']); },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4">
        <h1 className="text-2xl font-bold">User Management</h1>
        <select className="input text-sm w-auto" value={roleFilter}
          onChange={e => { setRoleFilter(e.target.value); setPage(0); }}>
          <option value="">All Roles</option>
          <option value="FARMER">Farmers</option>
          <option value="BUYER">Buyers</option>
          <option value="ADMIN">Admins</option>
        </select>
      </div>

      {isLoading ? (
        <Spinner className="py-20" />
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['User', 'Role', 'Location', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data?.content?.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm flex-shrink-0">
                          {u.fullName?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium">{u.fullName}</p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={ROLE_BADGE[u.role] || 'badge-gray'}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {[u.district, u.state].filter(Boolean).join(', ') || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={u.active ? 'badge-green' : 'badge-red'}>
                        {u.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {format(new Date(u.createdAt), 'dd MMM yyyy')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => toggleMutation.mutate(u.id)}
                          className="p-1.5 rounded-lg hover:bg-gray-100" title={u.active ? 'Deactivate' : 'Activate'}>
                          {u.active
                            ? <UserX size={15} className="text-red-500" />
                            : <UserCheck size={15} className="text-green-600" />}
                        </button>
                        {u.role !== 'ADMIN' && (
                          <button onClick={() => {
                            if (confirm(`Promote ${u.fullName} to Admin?`)) promoteMutation.mutate(u.id);
                          }} className="p-1.5 rounded-lg hover:bg-gray-100" title="Promote to Admin">
                            <Shield size={15} className="text-blue-500" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data?.totalPages > 1 && (
            <div className="flex justify-center gap-2 p-4 border-t border-gray-50">
              <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="btn-outline text-sm disabled:opacity-40">← Prev</button>
              <span className="px-4 text-sm flex items-center">Page {page + 1} of {data.totalPages}</span>
              <button disabled={data.last} onClick={() => setPage(p => p + 1)} className="btn-outline text-sm disabled:opacity-40">Next →</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
