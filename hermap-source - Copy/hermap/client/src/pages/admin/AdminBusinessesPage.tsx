import { Check, ShoppingBag, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button, SkeletonCard, StatusBadge } from '../../components/common/UIPrimitives';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../services/api';
import type { BusinessItem } from '../../types';

export function AdminBusinessesPage() {
  const { showToast } = useToast();
  const [businesses, setBusinesses] = useState<BusinessItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await apiRequest<{ businesses: BusinessItem[] }>('/api/admin/businesses');
      setBusinesses(res.businesses);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateApproval = async (id: string, approvalStatus: string) => {
    try {
      await apiRequest(`/api/admin/businesses/${id}/approval`, {
        method: 'PATCH',
        body: { approvalStatus },
      });
      showToast(`Business listing marked ${approvalStatus}.`, 'success');
      load();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Update failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#24202B] flex items-center gap-2">
          <ShoppingBag className="w-6 h-6 text-[#7546A5]" />
          Marketplace Business Approvals
        </h1>
        <p className="text-sm text-gray-600">
          Review women-owned business submissions before publication in the empowerment directory.
        </p>
      </div>

      {loading ? (
        <SkeletonCard />
      ) : (
        <div className="space-y-4">
          {businesses.map((biz) => (
            <div key={biz.id} className="hermap-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-base font-bold text-[#24202B]">{biz.name}</h2>
                  <StatusBadge status={biz.approvalStatus} />
                </div>
                <p className="text-xs text-gray-600">
                  {biz.category.nameEn} • {biz.location}, {biz.city} • {biz.phone}
                </p>
                <p className="text-xs text-gray-500">
                  Submitted by: {biz.owner?.profile?.fullName || biz.owner?.email}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                {biz.approvalStatus !== 'APPROVED' && (
                  <Button size="sm" onClick={() => updateApproval(biz.id, 'APPROVED')}>
                    <Check className="w-3.5 h-3.5" /> Approve
                  </Button>
                )}
                {biz.approvalStatus !== 'REJECTED' && (
                  <Button size="sm" variant="outline" onClick={() => updateApproval(biz.id, 'REJECTED')}>
                    <X className="w-3.5 h-3.5" /> Reject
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
