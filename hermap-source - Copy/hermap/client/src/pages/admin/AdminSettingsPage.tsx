import { Settings } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button, SkeletonCard } from '../../components/common/UIPrimitives';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../services/api';

interface ConfigRow {
  id: string;
  key: string;
  value: string;
  updatedAt: string;
}

export function AdminSettingsPage() {
  const { showToast } = useToast();
  const [configs, setConfigs] = useState<ConfigRow[]>([]);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ configs: ConfigRow[] }>('/api/admin/config')
      .then((res) => {
        setConfigs(res.configs);
        const map: Record<string, string> = {};
        res.configs.forEach((c) => (map[c.key] = c.value));
        setEdits(map);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveKey = async (key: string) => {
    try {
      await apiRequest('/api/admin/config', {
        method: 'PUT',
        body: { key, value: edits[key] ?? '' },
      });
      showToast(`Saved ${key}.`, 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Save failed.', 'error');
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#24202B] flex items-center gap-2">
          <Settings className="w-6 h-6 text-[#7546A5]" />
          Platform Configuration & Data Retention
        </h1>
        <p className="text-sm text-gray-600">
          Manage privacy, retention policy, and demonstration mode parameters.
        </p>
      </div>

      {loading ? (
        <SkeletonCard />
      ) : (
        <div className="hermap-card p-6 space-y-4">
          {configs.map((cfg) => (
            <div key={cfg.id} className="flex flex-col sm:flex-row sm:items-center gap-3 pb-4 border-b border-purple-50 last:border-b-0 last:pb-0">
              <div className="flex-1">
                <label className="text-xs font-bold text-[#542C78] block mb-1">{cfg.key}</label>
                <input
                  value={edits[cfg.key] ?? ''}
                  onChange={(e) => setEdits((prev) => ({ ...prev, [cfg.key]: e.target.value }))}
                  className="hermap-input"
                />
              </div>
              <Button size="sm" onClick={() => saveKey(cfg.key)} className="sm:mt-5">
                Save
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
