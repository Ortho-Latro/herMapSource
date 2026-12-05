import { ClipboardList, FilePlus2, MessageSquare } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, SkeletonCard, StatusBadge } from '../../components/common/UIPrimitives';
import { apiRequest } from '../../services/api';
import type { SupportRequestItem } from '../../types';

export function MyRequestsPage() {
  const [requests, setRequests] = useState<SupportRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    apiRequest<{ requests: SupportRequestItem[] }>('/api/reports/mine')
      .then((res) => setRequests(res.requests))
      .finally(() => setLoading(false));
  }, []);

  const filtered = requests.filter((r) => statusFilter === 'ALL' || r.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#24202B]">My Support Requests</h1>
          <p className="text-sm text-gray-600">
            Track status updates and communicate confidentially with your assigned support organization.
          </p>
        </div>
        <Link
          to="/dashboard/report"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7546A5] text-white text-sm font-semibold hover:bg-[#542C78] transition shrink-0"
        >
          <FilePlus2 className="w-4 h-4" />
          New Support Request
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {['ALL', 'SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map(
          (st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                statusFilter === st
                  ? 'bg-[#542C78] text-white border-[#542C78]'
                  : 'bg-white text-gray-600 border-purple-100 hover:bg-[#F2ECF8]'
              }`}
            >
              {st.replace(/_/g, ' ')}
            </button>
          ),
        )}
      </div>

      {loading ? (
        <div className="space-y-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="w-6 h-6" />}
          title="No support requests found"
          description="You do not have any requests matching this filter. When you submit a tracked request, it will appear here."
          action={
            <Link
              to="/dashboard/report"
              className="px-4 py-2 rounded-xl bg-[#7546A5] text-white text-sm font-semibold"
            >
              Submit a Request
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => (
            <Link
              key={req.id}
              to={`/dashboard/requests/${req.id}`}
              className="block hermap-card p-5 hover:border-[#7546A5]/50"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-[#542C78]">{req.referenceNumber}</span>
                    {req.isAnonymous && (
                      <span className="px-2 py-0.5 rounded-full bg-purple-100 text-[#542C78] text-[11px] font-semibold">
                        Anonymous Mode
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-[#24202B]">
                    {req.category.replace(/_/g, ' ')}
                    {req.generalLocation ? ` • ${req.generalLocation}` : ''}
                  </p>
                  <p className="text-xs text-gray-500">
                    Assistance: {req.assistanceTypes.join(', ')}
                    {req.assignedOrg ? ` • Assigned to ${req.assignedOrg.name}` : ' • Pending triage assignment'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                    <MessageSquare className="w-3.5 h-3.5" /> {req.messageCount ?? 0}
                  </span>
                  <StatusBadge status={req.status} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
