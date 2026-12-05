import {
  ArrowRight,
  Bell,
  BookOpen,
  ClipboardList,
  FilePlus2,
  MapPin,
  MessageSquareHeart,
  Settings,
  ShoppingBag,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DemoBanner, SkeletonCard, StatusBadge } from '../../components/common/UIPrimitives';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n/translations';
import { apiRequest } from '../../services/api';
import type { NotificationItem, SupportRequestItem } from '../../types';

export function UserDashboardPage() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [requests, setRequests] = useState<SupportRequestItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<{ requests: SupportRequestItem[] }>('/api/reports/mine').catch(() => ({ requests: [] })),
      apiRequest<{ notifications: NotificationItem[] }>('/api/users/notifications').catch(() => ({
        notifications: [],
      })),
    ]).then(([reqRes, notifRes]) => {
      setRequests(reqRes.requests);
      setNotifications(notifRes.notifications);
      setLoading(false);
    });
  }, []);

  const quickActions = [
    {
      title: t.reportIncident,
      desc: 'Confidential or anonymous support request with status tracking.',
      to: '/dashboard/report',
      icon: FilePlus2,
      highlight: true,
    },
    {
      title: t.aiAssistant,
      desc: 'Compassionate bilingual EN/AM guidance & safety planning.',
      to: '/dashboard/assistant',
      icon: MessageSquareHeart,
    },
    {
      title: t.safetyMap,
      desc: 'Explore verified sample hospitals, legal aid & shelters.',
      to: '/dashboard/map',
      icon: MapPin,
    },
    {
      title: t.awarenessCenter,
      desc: 'Women’s rights, consent, and digital safety articles.',
      to: '/dashboard/awareness',
      icon: BookOpen,
    },
    {
      title: t.marketplace,
      desc: 'Support women-owned businesses & community discounts.',
      to: '/dashboard/marketplace',
      icon: ShoppingBag,
    },
    {
      title: t.profileSettings,
      desc: 'Language preference & simulated Fayda verification.',
      to: '/dashboard/profile',
      icon: Settings,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-gradient-to-r from-[#542C78] to-[#7546A5] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-card">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-purple-200">
            {t.welcomeBack}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold">
            {user?.fullName || user?.email}
          </h1>
          <p className="text-sm text-purple-100 max-w-xl">
            You are in a private, role-protected space. Access support services, speak with the AI assistant, or manage your requests at your own pace.
          </p>
        </div>
        <Link
          to="/dashboard/report"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-[#542C78] font-bold text-sm hover:bg-[#F2ECF8] transition shrink-0 shadow"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>Report an Incident / Get Support</span>
        </Link>
      </div>

      <DemoBanner message="Safety Reminder: Quick Exit leaves this page immediately but cannot erase your browser history. Use private browsing on shared devices." />

      {/* Quick Access Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {quickActions.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`hermap-card p-5 hover:-translate-y-0.5 flex flex-col justify-between ${
                item.highlight ? 'ring-2 ring-[#7546A5]/30 bg-gradient-to-br from-white to-[#F2ECF8]/40' : ''
              }`}
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#F2ECF8] text-[#7546A5] flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-[#24202B]">{item.title}</h2>
                <p className="text-xs sm:text-sm text-gray-600 mt-1 leading-relaxed">{item.desc}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#542C78]">
                Open <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          );
        })}
      </div>

      {/* Recent Support Requests & Notifications */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="hermap-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#24202B] flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#7546A5]" />
              My Recent Support Requests
            </h2>
            <Link to="/dashboard/requests" className="text-xs font-semibold text-[#7546A5] hover:underline">
              View All
            </Link>
          </div>
          {loading ? (
            <SkeletonCard />
          ) : requests.length === 0 ? (
            <p className="text-sm text-gray-500">
              You have not submitted any tracked support requests yet.
            </p>
          ) : (
            <div className="space-y-3">
              {requests.slice(0, 3).map((req) => (
                <Link
                  key={req.id}
                  to={`/dashboard/requests/${req.id}`}
                  className="block rounded-xl border border-purple-100 p-3.5 hover:bg-[#F7F7FA] transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#542C78]">{req.referenceNumber}</span>
                    <StatusBadge status={req.status} />
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    {req.category.replace(/_/g, ' ')} {req.isAnonymous ? '• Anonymous' : ''}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="hermap-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#24202B] flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#7546A5]" />
              Recent Notifications
            </h2>
            <Link to="/dashboard/notifications" className="text-xs font-semibold text-[#7546A5] hover:underline">
              View All
            </Link>
          </div>
          {loading ? (
            <SkeletonCard />
          ) : notifications.length === 0 ? (
            <p className="text-sm text-gray-500">No notifications right now.</p>
          ) : (
            <div className="space-y-3">
              {notifications.slice(0, 3).map((n) => (
                <div
                  key={n.id}
                  className={`rounded-xl border p-3.5 ${
                    n.isRead ? 'border-gray-100 bg-white' : 'border-purple-200 bg-[#F2ECF8]/50'
                  }`}
                >
                  <p className="text-sm font-semibold text-[#24202B]">{n.title}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
