import React, { useEffect, useState } from 'react';
import { Button, SkeletonCard, StatusBadge } from '../../components/common/UIPrimitives';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../services/api';

export function OrgProfilePage() {
  const { showToast } = useToast();
  const [org, setOrg] = useState<{
    name: string;
    description: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    approvalStatus: string;
    serviceAvailability: string;
    serviceCategories: string[];
  } | null>(null);
  const [availability, setAvailability] = useState('ACCEPTING');
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest<{ organization: NonNullable<typeof org> }>('/api/organizations/me')
      .then((res) => {
        setOrg(res.organization);
        setAvailability(res.organization.serviceAvailability);
        setDescription(res.organization.description);
        setPhone(res.organization.phone);
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/organizations/me/availability', {
        method: 'PATCH',
        body: { serviceAvailability: availability, description, phone },
      });
      showToast('Organization availability & details updated.', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Unable to save.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!org) return <SkeletonCard />;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#24202B]">{org.name}</h1>
          <p className="text-sm text-gray-600">{org.address}, {org.city}</p>
        </div>
        <StatusBadge status={org.approvalStatus} />
      </div>

      <form onSubmit={handleSave} className="hermap-card p-6 space-y-4">
        <div>
          <label className="hermap-label">Service Availability</label>
          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="hermap-input"
          >
            <option value="ACCEPTING">Accepting New Support Requests</option>
            <option value="LIMITED">Limited Capacity</option>
            <option value="PAUSED">Paused Intake</option>
          </select>
        </div>
        <div>
          <label className="hermap-label">Organization Phone</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className="hermap-input" />
        </div>
        <div>
          <label className="hermap-label">Organization Description</label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="hermap-input"
          />
        </div>
        <div>
          <span className="hermap-label">Registered Service Categories</span>
          <div className="flex flex-wrap gap-2">
            {org.serviceCategories.map((c) => (
              <span key={c} className="px-3 py-1 rounded-full bg-[#F2ECF8] text-[#542C78] text-xs font-semibold">
                {c}
              </span>
            ))}
          </div>
        </div>
        <Button type="submit" loading={saving}>Save Organization Settings</Button>
      </form>
    </div>
  );
}
