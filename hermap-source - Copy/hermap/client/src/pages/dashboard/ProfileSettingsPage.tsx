import { BadgeCheck, ShieldAlert, UserCheck } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Button, DemoBanner, StatusBadge } from '../../components/common/UIPrimitives';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../services/api';
import { LANGUAGE_OPTIONS, type Language } from '../../types';

export function ProfileSettingsPage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || '');
  const [subCity, setSubCity] = useState(user?.subCity || '');
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(user?.preferredLanguage || 'en');
  const [saving, setSaving] = useState(false);

  const [faydaStatus, setFaydaStatus] = useState(user?.verificationStatus || 'UNVERIFIED');
  const [faydaRef, setFaydaRef] = useState(user?.demoReferenceCode || '');
  const [demoCodeInput, setDemoCodeInput] = useState('FAYDA-DEMO-USER-01');
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    apiRequest<{ verification: { status: string; demoReferenceCode?: string | null } }>(
      '/api/users/fayda-verification',
    )
      .then((res) => {
        setFaydaStatus(res.verification.status);
        setFaydaRef(res.verification.demoReferenceCode || '');
      })
      .catch(() => {});
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/users/profile', {
        method: 'PUT',
        body: { fullName, phone, city, subCity, preferredLanguage },
      });
      await refreshUser();
      showToast('Profile settings updated.', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Unable to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDemoVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    try {
      const res = await apiRequest<{ verification: { status: string; demoReferenceCode: string } }>(
        '/api/users/fayda-verification/demo',
        {
          method: 'POST',
          body: { demoCode: demoCodeInput },
        },
      );
      setFaydaStatus(res.verification.status);
      setFaydaRef(res.verification.demoReferenceCode);
      await refreshUser();
      showToast('Simulated Fayda demo verification completed.', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Verification failed.', 'error');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-[#24202B]">Profile & Verification Settings</h1>

      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={handleSaveProfile} className="hermap-card p-6 space-y-4">
          <h2 className="text-base font-bold text-[#24202B] flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-[#7546A5]" /> Account Profile
          </h2>
          <div>
            <label className="hermap-label">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="hermap-input"
            />
          </div>
          <div>
            <label className="hermap-label">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="hermap-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="hermap-label">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Addis Ababa"
                className="hermap-input"
              />
            </div>
            <div>
              <label className="hermap-label">Sub-City</label>
              <input
                type="text"
                value={subCity}
                onChange={(e) => setSubCity(e.target.value)}
                placeholder="Bole"
                className="hermap-input"
              />
            </div>
          </div>
          <div>
            <label className="hermap-label">Preferred Language</label>
            <select
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value as Language)}
              className="hermap-input"
            >
              {LANGUAGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <Button type="submit" loading={saving} className="w-full">
            Save Profile
          </Button>
        </form>

        {/* Simulated Fayda Integration Interface */}
        <div className="hermap-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#24202B] flex items-center gap-2">
              <BadgeCheck className="w-4 h-4 text-[#7546A5]" />
              Fayda / National ID Verification (Demo)
            </h2>
            <StatusBadge status={faydaStatus} />
          </div>

          <DemoBanner message="Simulated Integration Only: No real Fayda National ID API is connected. NEVER enter an actual national ID number—only synthetic test codes are accepted." />

          <div className="rounded-xl bg-[#F7F7FA] border border-purple-100 p-3.5 text-xs text-gray-600 space-y-1">
            <p className="font-semibold text-[#542C78] flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" /> Data Isolation Architecture
            </p>
            <p>
              Verification records are stored in an isolated table completely separate from confidential support requests so anonymous reporting stays protected.
            </p>
          </div>

          {faydaRef && (
            <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
              Active Demo Reference: <strong>{faydaRef}</strong>
            </div>
          )}

          <form onSubmit={handleDemoVerify} className="space-y-3">
            <div>
              <label className="hermap-label">Synthetic Demo Test Code</label>
              <select
                value={demoCodeInput}
                onChange={(e) => setDemoCodeInput(e.target.value)}
                className="hermap-input"
              >
                <option value="FAYDA-DEMO-USER-01">FAYDA-DEMO-USER-01 (Test Citizen)</option>
                <option value="FAYDA-DEMO-BIZ-02">FAYDA-DEMO-BIZ-02 (Test Business Owner)</option>
                <option value="FAYDA-DEMO-ADV-03">FAYDA-DEMO-ADV-03 (Test Advocate)</option>
              </select>
            </div>
            <Button type="submit" variant="secondary" loading={verifying} className="w-full">
              Run Simulated Demo Verification
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
