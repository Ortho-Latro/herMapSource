import {
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  ClipboardList,
  FilePlus2,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquareHeart,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/common/BrandLogo';
import { LanguageSelector } from '../components/common/LanguageSelector';
import { QuickExitButton } from '../components/common/QuickExitButton';
import { StatusBadge } from '../components/common/UIPrimitives';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/translations';
import { apiRequest } from '../services/api';
import type { NotificationItem } from '../types';

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    apiRequest<{ notifications: NotificationItem[] }>('/api/users/notifications')
      .then((res) => setUnreadCount(res.notifications.filter((n) => !n.isRead).length))
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const userLinks = [
    { to: '/dashboard', label: t.dashboard, icon: LayoutDashboard, end: true },
    { to: '/dashboard/report', label: t.reportIncident, icon: FilePlus2 },
    { to: '/dashboard/requests', label: t.myRequests, icon: ClipboardList },
    { to: '/dashboard/assistant', label: t.aiAssistant, icon: MessageSquareHeart },
    { to: '/dashboard/map', label: t.safetyMap, icon: MapPin },
    { to: '/dashboard/marketplace', label: t.marketplace, icon: ShoppingBag },
    { to: '/dashboard/awareness', label: t.awarenessCenter, icon: BookOpen },
    { to: '/dashboard/notifications', label: t.notifications, icon: Bell, badge: unreadCount },
    { to: '/dashboard/profile', label: t.profileSettings, icon: Settings },
  ];

  const orgLinks = [
    { to: '/org', label: 'Org Overview', icon: Building2, end: true },
    { to: '/org/requests', label: 'Assigned Requests', icon: ClipboardList },
    { to: '/org/profile', label: 'Organization Profile', icon: Settings },
    { to: '/dashboard/map', label: t.safetyMap, icon: MapPin },
    { to: '/dashboard/awareness', label: t.awarenessCenter, icon: BookOpen },
    { to: '/dashboard/profile', label: t.profileSettings, icon: Settings },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Admin Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/organizations', label: 'Organizations', icon: Building2 },
    { to: '/admin/requests', label: 'Request Triage', icon: ClipboardList },
    { to: '/admin/businesses', label: 'Business Approvals', icon: ShoppingBag },
    { to: '/admin/awareness', label: 'Education CMS', icon: BookOpen },
    { to: '/admin/users', label: 'Users & Roles', icon: Users },
    { to: '/admin/analytics', label: 'AI Analytics', icon: BarChart3 },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: ShieldAlert },
    { to: '/admin/settings', label: 'Platform Settings', icon: Settings },
  ];

  const navItems =
    user?.role === 'ADMIN'
      ? adminLinks
      : user?.role === 'SUPPORT_ORG' || user?.role === 'ORG_STAFF'
        ? orgLinks
        : userLinks;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-purple-100">
        <BrandLogo to="/" />
      </div>

      <div className="px-4 py-3 border-b border-purple-100 bg-[#F2ECF8]/50">
        <p className="text-xs font-medium text-gray-500">Signed in as</p>
        <p className="text-sm font-semibold text-[#24202B] truncate">{user?.fullName || user?.email}</p>
        <div className="mt-1.5 flex items-center gap-2">
          <StatusBadge status={user?.role || 'GENERAL_USER'} />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={'end' in item ? Boolean(item.end) : false}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#7546A5] text-white shadow-sm'
                    : 'text-[#24202B] hover:bg-[#F2ECF8] hover:text-[#542C78]'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {'badge' in item && typeof item.badge === 'number' && item.badge > 0 && (
                <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#D98BB5] text-white">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-purple-100 space-y-1.5">
        <Link
          to="/"
          className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-[#F2ECF8] hover:text-[#542C78]"
        >
          <Home className="w-4 h-4" />
          <span>Public Website</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.logout}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F7FA]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 bg-white border-r border-purple-100 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl z-10">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-purple-100 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-xl border border-purple-200 text-[#542C78]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-semibold text-[#542C78] hidden sm:inline">
              {user?.organizationName ? user.organizationName : 'የእሷMAP Secure Portal'}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <LanguageSelector />
            <QuickExitButton />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
