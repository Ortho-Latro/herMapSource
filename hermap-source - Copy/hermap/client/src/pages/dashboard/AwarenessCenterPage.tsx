import { BookOpen, Clock, PlayCircle, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { EmptyState, SkeletonCard } from '../../components/common/UIPrimitives';
import { useI18n } from '../../i18n/translations';
import { apiRequest } from '../../services/api';
import type { EducationalResource } from '../../types';

const RESOURCE_CATEGORIES = [
  { value: 'ALL', label: 'All Topics' },
  { value: 'WOMENS_RIGHTS', label: "Women's Rights" },
  { value: 'CONSENT', label: 'Consent Education' },
  { value: 'GBV_PREVENTION', label: 'GBV Prevention' },
  { value: 'DIGITAL_SAFETY', label: 'Digital Safety' },
  { value: 'PERSONAL_SAFETY', label: 'Personal Safety' },
  { value: 'FAQ', label: 'FAQs' },
];

export function AwarenessCenterPage() {
  const { lang } = useI18n();
  const [resources, setResources] = useState<EducationalResource[]>([]);
  const [category, setCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeItem, setActiveItem] = useState<EducationalResource | null>(null);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== 'ALL') params.set('category', category);
    if (search.trim()) params.set('search', search.trim());
    apiRequest<{ resources: EducationalResource[] }>(`/api/awareness?${params.toString()}`)
      .then((res) => setResources(res.resources))
      .finally(() => setLoading(false));
  }, [category, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#24202B]">Awareness & Education Center</h1>
        <p className="text-sm text-gray-600">
          Bilingual English & Amharic guides on women’s rights, consent, digital safety, and personal safety.
        </p>
      </div>

      <div className="hermap-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles, videos, or topics..."
            className="hermap-input pl-10"
          />
        </div>
        <select
          aria-label="Filter educational topic"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="hermap-input sm:w-64"
        >
          {RESOURCE_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : resources.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-6 h-6" />}
          title="No educational resources found"
          description="Try clearing your search or selecting another category."
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {resources.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveItem(item)}
              className="hermap-card p-6 cursor-pointer hover:-translate-y-0.5 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F2ECF8] text-[#542C78]">
                    {item.category.replace(/_/g, ' ')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                    {item.type === 'VIDEO' ? (
                      <PlayCircle className="w-3.5 h-3.5 text-[#D98BB5]" />
                    ) : (
                      <BookOpen className="w-3.5 h-3.5 text-[#7546A5]" />
                    )}
                    {item.type}
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#24202B]">
                  {lang === 'am' ? item.titleAm : item.titleEn}
                </h2>
                <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                  {lang === 'am' ? item.summaryAm : item.summaryEn}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-purple-50 flex items-center justify-between text-xs">
                <span className="text-gray-400 inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {item.readMinutes} min
                </span>
                <span className="font-semibold text-[#542C78]">Read / View →</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-4 my-8 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase text-[#7546A5]">
                  {activeItem.category.replace(/_/g, ' ')}
                </span>
                <h2 className="text-xl font-bold text-[#24202B] mt-1">
                  {lang === 'am' ? activeItem.titleAm : activeItem.titleEn}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="p-1.5 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeItem.type === 'VIDEO' && activeItem.videoUrl && (
              <div className="aspect-video rounded-2xl overflow-hidden bg-black">
                <iframe
                  src={activeItem.videoUrl}
                  title={activeItem.titleEn}
                  className="w-full h-full"
                  allowFullScreen
                />
              </div>
            )}

            <div className="text-sm text-[#24202B] whitespace-pre-wrap leading-relaxed">
              {lang === 'am' ? activeItem.contentAm : activeItem.contentEn}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
