import { Clock, ExternalLink, MapPin, Phone, Search, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DemoBanner, EmptyState, SkeletonCard } from '../../components/common/UIPrimitives';
import { SafetyMap } from '../../components/maps/SafetyMap';
import { useI18n } from '../../i18n/translations';
import { apiRequest } from '../../services/api';
import type { ServiceCategory, ServiceLocation } from '../../types';

export function SafetyDirectoryPage({ isPublic = false }: { isPublic?: boolean }) {
  const { lang } = useI18n();
  const [locations, setLocations] = useState<ServiceLocation[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCity, setSelectedCity] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ categories: ServiceCategory[] }>('/api/locations/categories')
      .then((res) => setCategories(res.categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    if (selectedCity !== 'all') params.set('city', selectedCity);
    if (search.trim()) params.set('search', search.trim());

    apiRequest<{ locations: ServiceLocation[] }>(`/api/locations?${params.toString()}`)
      .then((res) => setLocations(res.locations))
      .finally(() => setLoading(false));
  }, [selectedCategory, selectedCity, search]);

  const cities = ['all', 'Addis Ababa', 'Adama', 'Bahir Dar', 'Hawassa'];

  return (
    <div className={isPublic ? 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6' : 'space-y-6'}>
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2ECF8] text-[#542C78] text-xs font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          Verified Support Service Directory
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#24202B]">
          Safety Map & Verified Support Locations
        </h1>
        <p className="text-sm text-gray-600">
          Locate verified hospitals, healthcare centers, legal aid, psychological support, women’s organizations, and emergency desks.
        </p>
      </div>

      <DemoBanner message="Demonstration Directory: All service markers represent fictional sample test locations in Ethiopia. Survivor identities and incident locations are NEVER displayed on any map." />

      {/* Search & Filters */}
      <div className="hermap-card p-4 grid sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by city, address, or organization..."
            className="hermap-input pl-10"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="hermap-input"
        >
          <option value="all">All Service Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {lang === 'am' ? cat.nameAm : cat.nameEn}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by city"
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          className="hermap-input"
        >
          {cities.map((c) => (
            <option key={c} value={c}>
              {c === 'all' ? 'All Ethiopian Cities (Sample)' : c}
            </option>
          ))}
        </select>
      </div>

      {/* Interactive Leaflet Map */}
      <SafetyMap
        locations={locations}
        selectedId={selectedId}
        onSelectLocation={(loc) => setSelectedId(loc.id)}
      />

      {/* Service Detail Cards */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : locations.length === 0 ? (
        <EmptyState
          icon={<MapPin className="w-6 h-6" />}
          title="No matching verified service providers"
          description="Try clearing your search query or switching city/category filters."
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {locations.map((loc) => {
            const isSelected = loc.id === selectedId;
            const directionsUrl = `https://www.openstreetmap.org/?mlat=${loc.latitude}&mlon=${loc.longitude}#map=15/${loc.latitude}/${loc.longitude}`;
            return (
              <div
                key={loc.id}
                onClick={() => setSelectedId(loc.id)}
                className={`hermap-card p-5 cursor-pointer flex flex-col justify-between ${
                  isSelected ? 'ring-2 ring-[#7546A5]' : ''
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F2ECF8] text-[#542C78]">
                      {lang === 'am' ? loc.category.nameAm : loc.category.nameEn}
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Verified Sample
                    </span>
                  </div>

                  <h2 className="text-base font-bold text-[#24202B]">
                    {lang === 'am' && loc.nameAm ? loc.nameAm : loc.name}
                  </h2>

                  <p className="text-xs text-gray-600 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#7546A5] shrink-0 mt-0.5" />
                    <span>
                      {loc.address} • <strong>{loc.city}</strong>
                    </span>
                  </p>

                  <p className="text-xs text-[#542C78] font-semibold flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    <span>{loc.phone}</span>
                  </p>

                  {loc.operatingHours && (
                    <p className="text-xs text-gray-500 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>{loc.operatingHours}</span>
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-purple-50 flex items-center justify-between text-xs">
                  <span className="text-gray-400">Click card to focus map</span>
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 font-semibold text-[#7546A5] hover:underline"
                  >
                    Directions <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
