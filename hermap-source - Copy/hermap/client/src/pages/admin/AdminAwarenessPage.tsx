import { BookOpen, Plus, Trash2 } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { Button, SkeletonCard } from '../../components/common/UIPrimitives';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../services/api';
import type { EducationalResource } from '../../types';

export function AdminAwarenessPage() {
  const { showToast } = useToast();
  const [resources, setResources] = useState<EducationalResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    type: 'ARTICLE' as 'ARTICLE' | 'VIDEO',
    category: 'WOMENS_RIGHTS',
    titleEn: '',
    titleAm: '',
    summaryEn: '',
    summaryAm: '',
    contentEn: '',
    contentAm: '',
    videoUrl: '',
    readMinutes: 4,
    isPublished: true,
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await apiRequest<{ resources: EducationalResource[] }>('/api/admin/resources');
      setResources(res.resources);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/admin/resources', { method: 'POST', body: form });
      showToast('Educational resource published.', 'success');
      setShowForm(false);
      setForm({
        type: 'ARTICLE',
        category: 'WOMENS_RIGHTS',
        titleEn: '',
        titleAm: '',
        summaryEn: '',
        summaryAm: '',
        contentEn: '',
        contentAm: '',
        videoUrl: '',
        readMinutes: 4,
        isPublished: true,
      });
      load();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Unable to create resource.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/api/admin/resources/${id}`, { method: 'DELETE' });
      showToast('Resource removed.', 'success');
      load();
    } catch {
      showToast('Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#24202B] flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[#7546A5]" />
            Educational Content Management
          </h1>
          <p className="text-sm text-gray-600">
            Create and manage bilingual English & Amharic awareness articles and video guides.
          </p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)}>
          <Plus className="w-4 h-4" /> {showForm ? 'Close Form' : 'New Resource'}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="hermap-card p-6 space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="hermap-label">Format</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as 'ARTICLE' | 'VIDEO' })}
                className="hermap-input"
              >
                <option value="ARTICLE">Article</option>
                <option value="VIDEO">Video</option>
              </select>
            </div>
            <div>
              <label className="hermap-label">Topic Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="hermap-input"
              >
                <option value="WOMENS_RIGHTS">Women's Rights</option>
                <option value="CONSENT">Consent Education</option>
                <option value="GBV_PREVENTION">GBV Prevention</option>
                <option value="DIGITAL_SAFETY">Digital Safety</option>
                <option value="PERSONAL_SAFETY">Personal Safety</option>
                <option value="FAQ">FAQ</option>
              </select>
            </div>
            <div>
              <label className="hermap-label">Read Minutes</label>
              <input
                type="number"
                min={1}
                max={60}
                value={form.readMinutes}
                onChange={(e) => setForm({ ...form, readMinutes: Number(e.target.value) })}
                className="hermap-input"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="hermap-label">Title (English)</label>
              <input
                required
                value={form.titleEn}
                onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                className="hermap-input"
              />
            </div>
            <div>
              <label className="hermap-label">Title (Amharic / አማርኛ)</label>
              <input
                required
                value={form.titleAm}
                onChange={(e) => setForm({ ...form, titleAm: e.target.value })}
                className="hermap-input"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="hermap-label">Summary (English)</label>
              <input
                required
                value={form.summaryEn}
                onChange={(e) => setForm({ ...form, summaryEn: e.target.value })}
                className="hermap-input"
              />
            </div>
            <div>
              <label className="hermap-label">Summary (Amharic)</label>
              <input
                required
                value={form.summaryAm}
                onChange={(e) => setForm({ ...form, summaryAm: e.target.value })}
                className="hermap-input"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="hermap-label">Full Content (English)</label>
              <textarea
                rows={4}
                required
                value={form.contentEn}
                onChange={(e) => setForm({ ...form, contentEn: e.target.value })}
                className="hermap-input"
              />
            </div>
            <div>
              <label className="hermap-label">Full Content (Amharic)</label>
              <textarea
                rows={4}
                required
                value={form.contentAm}
                onChange={(e) => setForm({ ...form, contentAm: e.target.value })}
                className="hermap-input"
              />
            </div>
          </div>

          {form.type === 'VIDEO' && (
            <div>
              <label className="hermap-label">Embed Video URL (Optional)</label>
              <input
                type="url"
                value={form.videoUrl}
                onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                placeholder="https://www.youtube.com/embed/..."
                className="hermap-input"
              />
            </div>
          )}

          <Button type="submit" loading={saving}>Publish Bilingual Resource</Button>
        </form>
      )}

      {loading ? (
        <SkeletonCard />
      ) : (
        <div className="space-y-3">
          {resources.map((res) => (
            <div key={res.id} className="hermap-card p-5 flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase text-[#7546A5]">
                  {res.type} • {res.category.replace(/_/g, ' ')}
                </span>
                <h2 className="text-base font-bold text-[#24202B]">{res.titleEn}</h2>
                <p className="text-xs text-gray-500">{res.titleAm}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => handleDelete(res.id)}>
                <Trash2 className="w-3.5 h-3.5 text-rose-600" /> Delete
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
