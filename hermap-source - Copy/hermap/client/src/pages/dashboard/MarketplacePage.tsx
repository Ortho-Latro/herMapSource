import { MapPin, Phone, Plus, Search, ShoppingBag, Tag, X } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Button,
  DemoBanner,
  EmptyState,
  SkeletonCard,
  StatusBadge,
} from '../../components/common/UIPrimitives';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useI18n } from '../../i18n/translations';
import { apiRequest, ApiError } from '../../services/api';
import type { BusinessCategory, BusinessItem } from '../../types';

export function MarketplacePage({ isPublic = false }: { isPublic?: boolean }) {
  const { user } = useAuth();
  const { lang } = useI18n();
  const { showToast } = useToast();

  const [businesses, setBusinesses] = useState<BusinessItem[]>([]);
  const [mySubmissions, setMySubmissions] = useState<BusinessItem[]>([]);
  const [categories, setCategories] = useState<BusinessCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeBiz, setActiveBiz] = useState<BusinessItem | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  // Business submission form state
  const [form, setForm] = useState({
    categorySlug: 'fashion',
    name: '',
    description: '',
    location: '',
    city: 'Addis Ababa',
    phone: '',
    email: '',
    imageUrl: '',
    promotionTitle: '',
    promotionDiscount: '',
    promotionDescription: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    if (search.trim()) params.set('search', search.trim());

    try {
      const [catRes, bizRes] = await Promise.all([
        apiRequest<{ categories: BusinessCategory[] }>('/api/marketplace/categories'),
        apiRequest<{ businesses: BusinessItem[] }>(`/api/marketplace?${params.toString()}`),
      ]);
      setCategories(catRes.categories);
      setBusinesses(bizRes.businesses);

      if (user) {
        const myRes = await apiRequest<{ businesses: BusinessItem[] }>('/api/marketplace/mine');
        setMySubmissions(myRes.businesses);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, search, user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmitBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest('/api/marketplace', {
        method: 'POST',
        body: form,
      });
      showToast('Business submitted! An administrator will review it before publication.', 'success');
      setShowSubmitModal(false);
      setForm({
        categorySlug: 'fashion',
        name: '',
        description: '',
        location: '',
        city: 'Addis Ababa',
        phone: '',
        email: '',
        imageUrl: '',
        promotionTitle: '',
        promotionDiscount: '',
        promotionDescription: '',
      });
      loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Unable to submit listing.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={isPublic ? 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6' : 'space-y-6'}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50 text-[#542C78] text-xs font-bold border border-pink-200">
            <ShoppingBag className="w-3.5 h-3.5 text-[#D98BB5]" />
            Women Empowerment Marketplace
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#24202B] mt-2">
            Women-Owned Businesses & Community Promotions
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Discover and support verified women-led Ethiopian businesses.
          </p>
        </div>

        {user && (
          <Button onClick={() => setShowSubmitModal(true)}>
            <Plus className="w-4 h-4" /> Submit Business Listing
          </Button>
        )}
      </div>

      <DemoBanner message="Marketplace Policy: Participating supporter businesses may offer special discounts to ALL eligible customers, not only women. No online payment gateway is active in this directory." />

      {/* Search & Category Filter */}
      <div className="hermap-card p-4 grid sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search businesses, products, or cities..."
            className="hermap-input pl-10"
          />
        </div>
        <select
          aria-label="Filter business category"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="hermap-input"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {lang === 'am' ? cat.nameAm : cat.nameEn}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : businesses.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="w-6 h-6" />}
          title="No businesses match your search"
          description="Try selecting another category or clearing your search."
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {businesses.map((biz) => {
            const activePromo = biz.promotions[0];
            return (
              <div
                key={biz.id}
                onClick={() => setActiveBiz(biz)}
                className="hermap-card overflow-hidden cursor-pointer hover:-translate-y-0.5 flex flex-col justify-between"
              >
                <div>
                  <div className="h-44 bg-[#F2ECF8] relative overflow-hidden">
                    {biz.imageUrl ? (
                      <img
                        src={biz.imageUrl}
                        alt={biz.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#7546A5]">
                        <ShoppingBag className="w-10 h-10 opacity-40" />
                      </div>
                    )}
                    {activePromo && (
                      <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#542C78] text-white text-xs font-bold shadow">
                        {activePromo.discountText}
                      </span>
                    )}
                  </div>

                  <div className="p-5 space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#7546A5]">
                      {lang === 'am' ? biz.category.nameAm : biz.category.nameEn}
                    </span>
                    <h2 className="text-base font-bold text-[#24202B]">
                      {lang === 'am' && biz.nameAm ? biz.nameAm : biz.name}
                    </h2>
                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                      {lang === 'am' && biz.descriptionAm ? biz.descriptionAm : biz.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 border-t border-purple-50 flex items-center justify-between text-xs text-gray-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#7546A5]" /> {biz.city}
                  </span>
                  <span className="font-semibold text-[#542C78]">View Profile →</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* My Submissions */}
      {user && mySubmissions.length > 0 && (
        <div className="hermap-card p-6 space-y-4">
          <h2 className="text-base font-bold text-[#24202B]">My Submitted Business Listings</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {mySubmissions.map((sub) => (
              <div
                key={sub.id}
                className="rounded-xl border border-purple-100 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#24202B]">{sub.name}</p>
                  <p className="text-xs text-gray-500">{sub.category.nameEn} • {sub.city}</p>
                </div>
                <StatusBadge status={sub.approvalStatus} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Business Detail Modal */}
      {activeBiz && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl">
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase text-[#7546A5]">
                    {activeBiz.category.nameEn}
                  </span>
                  <h2 className="text-xl font-bold text-[#24202B] mt-0.5">{activeBiz.name}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveBiz(null)}
                  aria-label="Close business profile"
                  className="p-1.5 rounded-lg hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">{activeBiz.description}</p>
              <div className="space-y-1.5 text-sm text-[#24202B]">
                <p className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#7546A5]" />
                  {activeBiz.location}, {activeBiz.city}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#7546A5]" />
                  {activeBiz.phone}
                </p>
              </div>
              {activeBiz.promotions.length > 0 && (
                <div className="rounded-2xl bg-[#F2ECF8] p-4 border border-purple-200 space-y-1">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#542C78]">
                    <Tag className="w-4 h-4" />
                    <span>
                      {activeBiz.promotions[0].title} ({activeBiz.promotions[0].discountText})
                    </span>
                  </div>
                  <p className="text-xs text-gray-700">{activeBiz.promotions[0].description}</p>
                  <p className="text-[11px] font-semibold text-[#7546A5]">
                    Eligibility: {activeBiz.promotions[0].eligibleAudienceNote}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Submit Business Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-4 my-8 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#24202B]">Submit Women-Owned Business</h2>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitBusiness} className="space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="hermap-label">Business Name</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="hermap-input"
                  />
                </div>
                <div>
                  <label className="hermap-label">Category</label>
                  <select
                    value={form.categorySlug}
                    onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
                    className="hermap-input"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>{c.nameEn}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="hermap-label">Description</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="hermap-input"
                />
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="hermap-label">City</label>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="hermap-input"
                  />
                </div>
                <div>
                  <label className="hermap-label">Location / Street</label>
                  <input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="hermap-input"
                  />
                </div>
                <div>
                  <label className="hermap-label">Phone</label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="hermap-input"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="hermap-label">Promotion Title (Optional)</label>
                  <input
                    value={form.promotionTitle}
                    onChange={(e) => setForm({ ...form, promotionTitle: e.target.value })}
                    placeholder="e.g. Community Discount"
                    className="hermap-input"
                  />
                </div>
                <div>
                  <label className="hermap-label">Discount Text (Optional)</label>
                  <input
                    value={form.promotionDiscount}
                    onChange={(e) => setForm({ ...form, promotionDiscount: e.target.value })}
                    placeholder="e.g. 15% OFF"
                    className="hermap-input"
                  />
                </div>
              </div>
              <p className="text-[11px] text-gray-500">
                All submitted promotions apply to all eligible customers and require administrator approval before publishing.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowSubmitModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" loading={submitting}>
                  Submit for Approval
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
