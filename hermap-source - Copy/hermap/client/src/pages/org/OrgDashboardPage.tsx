import { Building2, ClipboardList, ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HorizontalBarChart } from '../../components/charts/AnalyticsCharts';
import { DemoBanner, SkeletonCard, StatusBadge } from '../../components/common/UIPrimitives';
import { apiRequest, ApiError } from '../../services/api';

interface OrgInfo {
  id: string;
  name: string;
  city: string;
  region: string;
  approvalStatus: string;
  serviceAvailability: string;
  serviceCategories: string[];
  staff: { id: string; title: string; user: { id: string; email: string; profile?: { fullName: string } | null } }[];
}

export function OrgDashboardPage() {
  const [org, setOrg] = useState<OrgInfo | null>(null);
  const [stats, setStats] = useState<{
    totalAssigned: number;
    byStatus: Record<string, number>;
    byCategory: Record<string, number>;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingError, setPendingError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ organization: OrgInfo }>('/api/organizations/me')
      .then(async (res) => {
        setOrg(res.organization);
        if (res.organization.approvalStatus === 'APPROVED') {
          const s = await apiRequest<{
            totalAssigned: number;
            byStatus: Record<string, number>;
            byCategory: Record<string, number>;
          }>('/api/organizations/stats');
          setStats(s);
        } else {
          setPendingError(
            'Your organization account is awaiting administrator approval before accessing assigned support cases.',
          );
        }
      })
      .catch((err) => {
        if (err instanceof ApiError) setPendingError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonCard />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#24202B] flex items-center gap-2">
            <Building2 className="w-6 h-6 text-[#7546A5]" />
            {org?.name || 'Organization Portal'}
          </h1>
          <p className="text-sm text-gray-600">
            {org ? `${org.city}, ${org.region} • Availability: ${org.serviceAvailability}` : ''}
          </p>
        </div>
        {org && <StatusBadge status={org.approvalStatus} />}
      </div>

      {pendingError && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 flex items-start gap-3 text-amber-900">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-sm">Verification Gate Active</p>
            <p className="text-sm mt-1">{pendingError}</p>
          </div>
        </div>
      )}

      <DemoBanner message="Strict Case Isolation: Organizations can only view support requests explicitly assigned to them by platform triage administrators." />

      {stats && (
        <>
          <div className="grid sm:grid-cols-3 gap-5">
            <div className="hermap-card p-5">
              <p className="text-xs font-semibold text-gray-500 uppercase">Total Assigned Cases</p>
              <p className="text-3xl font-bold text-[#542C78] mt-1">{stats.totalAssigned}</p>
            </div>
            <div className="hermap-card p-5">
              <p className="text-xs font-semibold text-gray-500 uppercase">Active / In Progress</p>
              <p className="text-3xl font-bold text-[#7546A5] mt-1">
                {(stats.byStatus['ASSIGNED'] || 0) + (stats.byStatus['IN_PROGRESS'] || 0)}
              </p>
            </div>
            <div className="hermap-card p-5">
              <p className="text-xs font-semibold text-gray-500 uppercase">Resolved / Closed</p>
              <p className="text-3xl font-bold text-emerald-700 mt-1">
                {(stats.byStatus['RESOLVED'] || 0) + (stats.byStatus['CLOSED'] || 0)}
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <HorizontalBarChart
              title="Assigned Cases by Status"
              items={Object.entries(stats.byStatus).map(([k, v]) => ({
                label: k.replace(/_/g, ' '),
                value: v,
              }))}
            />
            <HorizontalBarChart
              title="Assigned Cases by Category"
              items={Object.entries(stats.byCategory).map(([k, v]) => ({
                label: k.replace(/_/g, ' '),
                value: v,
              }))}
            />
          </div>

          <div className="hermap-card p-6 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#24202B]">Manage Assigned Support Requests</h2>
              <p className="text-xs text-gray-600">
                Review assigned requests, assign case workers, add restricted internal notes, and reply via consented channels.
              </p>
            </div>
            <Link
              to="/org/requests"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7546A5] text-white text-sm font-semibold hover:bg-[#542C78]"
            >
              <ClipboardList className="w-4 h-4" /> Open Queue
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
