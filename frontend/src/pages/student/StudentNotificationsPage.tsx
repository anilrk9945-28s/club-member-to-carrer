import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { NotificationItem } from '../../types';

export default function StudentNotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);

  const load = async () => {
    const res = await api.get<{ notifications: NotificationItem[] }>('/notifications');
    setItems(res.data.notifications);
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id: number) => {
    await api.patch(`/notifications/${id}/read`);
    load();
  };

  const markAll = async () => {
    await api.patch('/notifications/read-all');
    load();
  };

  return (
    <DashboardLayout
      title="Notifications"
      subtitle="Stay updated on application reviews, certificate verification, and matching opportunities"
    >
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={markAll}
            className="px-4 py-2 rounded-xl glass-panel text-xs text-[#2DD4BF] flex items-center gap-1.5"
          >
            <CheckCheck className="w-4 h-4" /> Mark all as read
          </button>
        </div>
        {items.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center text-sm text-white/60">
            No notifications yet.
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((n) => (
              <div
                key={n.id}
                className={`rounded-2xl p-4 border flex items-start justify-between gap-4 ${
                  n.is_read
                    ? 'bg-white/[0.02] border-white/10 text-white/70'
                    : 'bg-[#A78BFA]/10 border-[#A78BFA]/30 text-white'
                }`}
              >
                <div className="flex items-start gap-3">
                  <Bell className="w-4 h-4 mt-1 text-[#fbcfe8] shrink-0" />
                  <div>
                    <div className="font-heading font-semibold text-sm">{n.title}</div>
                    <p className="text-xs text-white/75 mt-0.5">{n.message}</p>
                    <div className="text-[11px] text-white/45 mt-1">
                      {new Date(n.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
                {!n.is_read && (
                  <button
                    type="button"
                    onClick={() => markRead(n.id)}
                    className="shrink-0 px-3 py-1 rounded-lg bg-white/10 text-xs hover:bg-white/15"
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
