import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi } from '../../api/notifications';
import Spinner from '../../components/Spinner';
import { Bell, CheckCheck } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import clsx from 'clsx';

export default function NotificationsPage() {
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.getAll({ size: 50 }).then(r => r.data.data),
  });

  const markAllMutation = useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess: () => qc.invalidateQueries(['notifications']),
  });

  const markOneMutation = useMutation({
    mutationFn: notificationsApi.markRead,
    onSuccess: () => qc.invalidateQueries(['notifications']),
  });

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <button onClick={() => markAllMutation.mutate()}
          className="flex items-center gap-1 text-sm text-primary-600 hover:underline">
          <CheckCheck size={14} />Mark all read
        </button>
      </div>

      {isLoading ? (
        <Spinner className="py-20" />
      ) : data?.content?.length === 0 ? (
        <div className="text-center py-24 text-gray-400">
          <Bell size={48} className="mx-auto mb-4 opacity-30" />
          <p>No notifications</p>
        </div>
      ) : (
        <div className="space-y-2">
          {data.content.map(n => (
            <div key={n.id}
              onClick={() => !n.read && markOneMutation.mutate(n.id)}
              className={clsx('card cursor-pointer transition-colors flex gap-4',
                !n.read ? 'border-primary-200 bg-primary-50/30' : '')}>
              <div className={clsx('w-2 h-2 rounded-full mt-1.5 flex-shrink-0',
                n.read ? 'bg-gray-200' : 'bg-primary-500')} />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{n.title}</p>
                <p className="text-sm text-gray-600 mt-0.5">{n.body}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
