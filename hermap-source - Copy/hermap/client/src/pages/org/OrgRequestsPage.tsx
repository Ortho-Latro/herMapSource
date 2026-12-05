import { ClipboardList, MessageSquare, StickyNote } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, SkeletonCard, StatusBadge } from '../../components/common/UIPrimitives';
import { apiRequest, ApiError } from '../../services/api';
import type { SupportRequestItem } from '../../types';

export function OrgRequestsPage() {
  const [requests, setRequests] = useState<SupportRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ requests: SupportRequestItem[] }>('/api/organizations/requests')
      .then((res) => setRequests(res.requests))
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Unable to load requests.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#24202B]">Assigned Support Requests</h1>
        <p className="text-sm text-gray-600">
          Only cases explicitly routed to your verified organization appear in this queue.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
          {error}
        </div>
      )}

      {loading ? (
        <SkeletonCard />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="w-6 h-6" />}
          title="No assigned requests"
          description="When platform administrators assign a support request to your organization, it will appear here."
        />
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <Link
              key={req.id}
              to={`/org/requests/${req.id}`}
              className="block hermap-card p-5 hover:border-[#7546A5]/50"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#542C78]">{req.referenceNumber}</span>
                    {req.isAnonymous && (
                      <span className="px-2 py-0.5 rounded-full bg-purple-100 text-[#542C78] text-[11px] font-semibold">
                        Identity Masked
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-[#24202B]">
                    {req.category.replace(/_/g, ' ')} {req.generalLocation ? `• ${req.generalLocation}` : ''}
                  </p>
                  <p className="text-xs text-gray-500">
                    Contact: {req.preferredContactMethod.replace(/_/g, ' ')}
                    {req.assignedStaff ? ` • Staff: ${req.assignedStaff.fullName}` : ' • Unassigned staff'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                    <MessageSquare className="w-3.5 h-3.5" /> {req.messageCount ?? 0}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                    <StickyNote className="w-3.5 h-3.5" /> {req.noteCount ?? 0}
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
