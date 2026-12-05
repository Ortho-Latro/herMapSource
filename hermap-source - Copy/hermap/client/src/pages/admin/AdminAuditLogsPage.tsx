import { ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SkeletonCard } from '../../components/common/UIPrimitives';
import { apiRequest } from '../../services/api';

interface AuditEntry {
  id: string;
  action: string;
  targetType: string;
  targetId?: string | null;
  actorRole?: string | null;
  metadataJson?: string | null;
  createdAt: string;
  actor?: { email: string; role: string } | null;
}

export function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ logs: AuditEntry[] }>('/api/admin/audit-logs')
      .then((res) => setLogs(res.logs))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#24202B] flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-[#7546A5]" />
          Security & Compliance Audit Logs
        </h1>
        <p className="text-sm text-gray-600">
          Logs administrative and security actions without exposing passwords, tokens, or incident descriptions.
        </p>
      </div>

      {loading ? (
        <SkeletonCard />
      ) : (
        <div className="hermap-card overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#F2ECF8]/60 text-xs uppercase text-[#542C78]">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#542C78]">{log.action}</td>
                  <td className="px-4 py-3 text-gray-700">
                    {log.actor?.email || 'Anonymous / System'} ({log.actorRole || 'N/A'})
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {log.targetType} {log.targetId ? `(${log.targetId.slice(0, 10)}…)` : ''}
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
