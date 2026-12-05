import { Building2, Check, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button, SkeletonCard, StatusBadge } from '../../components/common/UIPrimitives';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../services/api';

interface AdminOrg {
  id: string;
  name: string;
  city: string;
  region: string;
  email: string;
  phone: string;
  approvalStatus: string;
  serviceAvailability: string;
  serviceCategories: string[];
  _count: { staff: number; assignedRequests: number };
}

export function AdminOrganizationsPage() {
  const { showToast } = useToast();
  const [orgs, setOrgs] = useState<AdminOrg[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await apiRequest<{ organizations: AdminOrg[] }>('/api/admin/organizations');
      setOrgs(res.organizations);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateApproval = async (id: string, approvalStatus: string) => {
    try {
      await apiRequest(`/api/admin/organizations/${id}/approval`, {
        method: 'PATCH',
        body: { approvalStatus },
      });
      showToast(`Organization marked as ${approvalStatus}.`, 'success');
      load();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Action failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#24202B] flex items-center gap-2">
          <Building2 className="w-6 h-6 text-[#7546A5]" />
          Organization Approvals & Registry
        </h1>
        <p className="text-sm text-gray-600">
          Organizations must be Approved before accessing any assigned confidential support requests.
        </p>
      </div>

      {loading ? (
        <SkeletonCard />
      ) : (
        <div className="space-y-4">
          {orgs.map((org) => (
            <div key={org.id} className="hermap-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-base font-bold text-[#24202B]">{org.name}</h2>
                  <StatusBadge status={org.approvalStatus} />
                  <StatusBadge status={org.serviceAvailability} />
                </div>
                <p className="text-xs text-gray-600">
                  {org.city}, {org.region} • {org.email} • {org.phone}
                </p>
                <p className="text-xs text-gray-500">
                  Categories: {org.serviceCategories.join(', ')} • Staff: {org._count.staff} • Assigned Cases: {org._count.assignedRequests}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                {org.approvalStatus !== 'APPROVED' && (
                  <Button size="sm" onClick={() => updateApproval(org.id, 'APPROVED')}>
                    <Check className="w-3.5 h-3.5" /> Approve
                  </Button>
                )}
                {org.approvalStatus !== 'REJECTED' && (
                  <Button size="sm" variant="outline" onClick={() => updateApproval(org.id, 'REJECTED')}>
                    <X className="w-3.5 h-3.5" /> Reject
                  </Button>
                )}
                {org.approvalStatus === 'APPROVED' && (
                  <Button size="sm" variant="danger" onClick={() => updateApproval(org.id, 'SUSPENDED')}>
                    Suspend
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
