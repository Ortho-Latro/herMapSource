import { ClipboardList } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button, DemoBanner, SkeletonCard, StatusBadge } from '../../components/common/UIPrimitives';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../services/api';

interface AdminRequestRow {
  id: string;
  referenceNumber: string;
  isAnonymous: boolean;
  category: string;
  generalLocation?: string | null;
  assistanceTypes: string[];
  preferredContactMethod: string;
  status: string;
  assignedOrgId?: string | null;
  aiTopicTag?: string | null;
  assignedOrg?: { id: string; name: string } | null;
  createdAt: string;
}

interface ApprovedOrgOption {
  id: string;
  name: string;
  city: string;
  approvalStatus: string;
}

export function AdminRequestsPage() {
  const { showToast } = useToast();
  const [requests, setRequests] = useState<AdminRequestRow[]>([]);
  const [orgs, setOrgs] = useState<ApprovedOrgOption[]>([]);
  const [selectedOrgByReq, setSelectedOrgByReq] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [reqRes, orgRes] = await Promise.all([
        apiRequest<{ requests: AdminRequestRow[] }>('/api/admin/requests'),
        apiRequest<{ organizations: ApprovedOrgOption[] }>('/api/admin/organizations'),
      ]);
      setRequests(reqRes.requests);
      setOrgs(orgRes.organizations.filter((o) => o.approvalStatus === 'APPROVED'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAssign = async (requestId: string) => {
    const orgId = selectedOrgByReq[requestId];
    if (!orgId) {
      showToast('Select an approved organization first.', 'error');
      return;
    }
    try {
      await apiRequest(`/api/admin/requests/${requestId}/assign`, {
        method: 'POST',
        body: { organizationId: orgId },
      });
      showToast('Support request assigned to verified organization.', 'success');
      load();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Assignment failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#24202B] flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-[#7546A5]" />
          Support Request Triage & Assignment
        </h1>
        <p className="text-sm text-gray-600">
          Human-reviewed routing to approved support organizations. Survivor identities and narratives remain shielded.
        </p>
      </div>

      <DemoBanner message="Triage Privacy Protection: Only non-identifying routing metadata (reference number, category, assistance requested, general region) is shown in the admin triage queue." />

      {loading ? (
        <SkeletonCard />
      ) : (
        <div className="space-y-4">
          {requests.map((r) => (
            <div key={r.id} className="hermap-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[#542C78]">{r.referenceNumber}</span>
                  <StatusBadge status={r.status} />
                  {r.isAnonymous && (
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-[#542C78] text-[11px] font-semibold">
                      Anonymous
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium text-[#24202B]">
                  {r.category.replace(/_/g, ' ')} {r.generalLocation ? `• ${r.generalLocation}` : ''}
                </p>
                <p className="text-xs text-gray-500">
                  Requested: {r.assistanceTypes.join(', ')} • Topic: {r.aiTopicTag || 'General'}
                  {r.assignedOrg ? ` • Assigned: ${r.assignedOrg.name}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                <select
                  aria-label={`Assign organization for ${r.referenceNumber}`}
                  value={selectedOrgByReq[r.id] || r.assignedOrgId || ''}
                  onChange={(e) =>
                    setSelectedOrgByReq((prev) => ({ ...prev, [r.id]: e.target.value }))
                  }
                  className="hermap-input sm:w-64"
                >
                  <option value="">Select approved org...</option>
                  {orgs.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name} ({o.city})
                    </option>
                  ))}
                </select>
                <Button size="sm" onClick={() => handleAssign(r.id)}>
                  Assign
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
