import {
  BarChart3,
  BookOpen,
  Building2,
  ClipboardList,
  ShieldAlert,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DemoBanner, SkeletonCard } from '../../components/common/UIPrimitives';
import { apiRequest } from '../../services/api';

interface OverviewStats {
  totalUsers: number;
  totalOrganizations: number;
  pendingOrganizations: number;
  totalRequests: number;
  pendingRequests: number;
  pendingBusinesses: number;
  totalResources: number;
}

export function AdminDashboardPage() {
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ overview: OverviewStats }>('/api/admin/overview')
      .then((res) => setOverview(res.overview))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonCard />;

  const kpis = [
    { label: 'Total Registered Users', value: overview?.totalUsers ?? 0, icon: Users, to: '/admin/users' },
    { label: 'Support Organizations', value: overview?.totalOrganizations ?? 0, icon: Building2, to: '/admin/organizations' },
    { label: 'Pending Org Approvals', value: overview?.pendingOrganizations ?? 0, icon: ShieldAlert, to: '/admin/organizations', alert: (overview?.pendingOrganizations ?? 0) > 0 },
    { label: 'Total Support Requests', value: overview?.totalRequests ?? 0, icon: ClipboardList, to: '/admin/requests' },
    { label: 'Pending Request Triage', value: overview?.pendingRequests ?? 0, icon: ClipboardList, to: '/admin/requests', alert: (overview?.pendingRequests ?? 0) > 0 },
    { label: 'Pending Business Approvals', value: overview?.pendingBusinesses ?? 0, icon: ShoppingBag, to: '/admin/businesses', alert: (overview?.pendingBusinesses ?? 0) > 0 },
    { label: 'Awareness Resources', value: overview?.totalResources ?? 0, icon: BookOpen, to: '/admin/awareness' },
    { label: 'AI Demand Analytics', value: 'View', icon: BarChart3, to: '/admin/analytics' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#24202B]">Platform Administrator Console</h1>
        <p className="text-sm text-gray-600">
          Privacy-protected oversight, organization vetting, request routing, and aggregated analytics.
        </p>
      </div>

      <DemoBanner message="Privacy Enforcement: General administrator analytics strictly exclude individual survivor identities and raw incident narratives." />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.to}
              className={`hermap-card p-5 hover:-translate-y-0.5 ${
                item.alert ? 'border-amber-300 bg-amber-50/40' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-[#F2ECF8] text-[#7546A5] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                {item.alert && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                    Action Needed
                  </span>
                )}
              </div>
              <p className="text-2xl font-bold text-[#542C78]">{item.value}</p>
              <p className="text-xs font-medium text-gray-600 mt-1">{item.label}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
