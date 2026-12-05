import { Bell, CheckCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, EmptyState, SkeletonCard } from '../../components/common/UIPrimitives';
import { apiRequest } from '../../services/api';
import type { NotificationItem } from '../../types';

export function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await apiRequest<{ notifications: NotificationItem[] }>('/api/users/notifications');
      setNotifications(res.notifications);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markAllRead = async () => {
    await apiRequest('/api/users/notifications/read-all', { method: 'POST' });
    load();
  };

  const markRead = async (id: string) => {
    await apiRequest(`/api/users/notifications/${id}/read`, { method: 'PATCH' });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#24202B]">Notifications</h1>
          <p className="text-sm text-gray-600">Updates on your requests, assignments, and approvals.</p>
        </div>
        {notifications.some((n) => !n.isRead) && (
          <Button variant="secondary" size="sm" onClick={markAllRead}>
            <CheckCheck className="w-4 h-4" /> Mark all read
          </Button>
        )}
      </div>

      {loading ? (
        <SkeletonCard />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-6 h-6" />}
          title="No notifications yet"
          description="You will be notified here when a support request status changes or a listing is reviewed."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.isRead && markRead(n.id)}
              className={`hermap-card p-4 cursor-pointer ${
                n.isRead ? 'opacity-80' : 'border-purple-300 bg-[#F2ECF8]/40'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-[#24202B]">{n.title}</h2>
                  <p className="text-sm text-gray-600 mt-0.5">{n.message}</p>
                  <p className="text-[11px] text-gray-400 mt-1">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
                {n.link && (
                  <Link
                    to={n.link}
                    className="text-xs font-semibold text-[#542C78] hover:underline shrink-0"
                  >
                    Open →
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
