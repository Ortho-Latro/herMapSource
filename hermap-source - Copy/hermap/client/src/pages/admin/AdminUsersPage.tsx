import { Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { SkeletonCard, StatusBadge } from '../../components/common/UIPrimitives';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../services/api';

interface AdminUserRow {
  id: string;
  email: string;
  role: string;
  preferredLanguage: string;
  isActive: boolean;
  profile?: { fullName: string; city?: string | null } | null;
  verification?: { status: string } | null;
}

export function AdminUsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await apiRequest<{ users: AdminUserRow[] }>('/api/admin/users');
      setUsers(res.users);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateUser = async (id: string, payload: { role?: string; isActive?: boolean }) => {
    try {
      await apiRequest(`/api/admin/users/${id}`, { method: 'PATCH', body: payload });
      showToast('User updated.', 'success');
      load();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Update failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#24202B] flex items-center gap-2">
          <Users className="w-6 h-6 text-[#7546A5]" />
          User & Role Management
        </h1>
        <p className="text-sm text-gray-600">Manage account roles and active status.</p>
      </div>

      {loading ? (
        <SkeletonCard />
      ) : (
        <div className="hermap-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F2ECF8]/60 text-xs uppercase text-[#542C78]">
              <tr>
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Fayda Demo</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-[#24202B]">{u.profile?.fullName || u.email}</div>
                    <div className="text-xs text-gray-500">{u.email}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      aria-label={`Role for ${u.email}`}
                      value={u.role}
                      onChange={(e) => updateUser(u.id, { role: e.target.value })}
                      className="rounded-lg border border-purple-200 px-2.5 py-1 text-xs font-semibold text-[#542C78]"
                    >
                      <option value="GENERAL_USER">GENERAL_USER</option>
                      <option value="SUPPORT_ORG">SUPPORT_ORG</option>
                      <option value="ORG_STAFF">ORG_STAFF</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={u.verification?.status || 'UNVERIFIED'} />
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`text-xs font-semibold ${
                        u.isActive ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                      className="text-xs font-semibold text-[#7546A5] hover:underline"
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
