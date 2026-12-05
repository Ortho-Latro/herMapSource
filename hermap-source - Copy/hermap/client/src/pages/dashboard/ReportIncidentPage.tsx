import { CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/common/UIPrimitives';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../services/api';

const CATEGORIES = [
  { value: 'DOMESTIC_VIOLENCE', label: 'Domestic Violence' },
  { value: 'PHYSICAL_VIOLENCE', label: 'Physical Violence' },
  { value: 'SEXUAL_HARASSMENT', label: 'Sexual Harassment' },
  { value: 'SEXUAL_VIOLENCE', label: 'Sexual Violence' },
  { value: 'EMOTIONAL_ABUSE', label: 'Emotional Abuse' },
  { value: 'ONLINE_HARASSMENT', label: 'Online Harassment' },
  { value: 'ECONOMIC_ABUSE', label: 'Economic Abuse' },
  { value: 'OTHER', label: 'Other' },
];

const ASSISTANCE_OPTIONS = [
  { value: 'PSYCHOLOGICAL', label: 'Psychological Counseling' },
  { value: 'LEGAL', label: 'Legal Assistance' },
  { value: 'MEDICAL', label: 'Medical Care Referral' },
  { value: 'SHELTER', label: 'Safe Shelter / Emergency' },
  { value: 'DIGITAL_SAFETY', label: 'Digital Safety Guidance' },
  { value: 'ECONOMIC_EMPOWERMENT', label: 'Economic Support Info' },
];

export function ReportIncidentPage() {
  const { showToast } = useToast();
  const [category, setCategory] = useState('EMOTIONAL_ABUSE');
  const [incidentDate, setIncidentDate] = useState('');
  const [generalLocation, setGeneralLocation] = useState('');
  const [description, setDescription] = useState('');
  const [assistanceTypes, setAssistanceTypes] = useState<string[]>(['PSYCHOLOGICAL']);
  const [preferredContactMethod, setPreferredContactMethod] = useState('IN_APP_ONLY');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<{
    id: string;
    referenceNumber: string;
    detachedFromAccount: boolean;
  } | null>(null);

  const toggleAssistance = (val: string) => {
    setAssistanceTypes((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (assistanceTypes.length === 0) {
      setError('Please select at least one type of assistance requested.');
      return;
    }
    if (!consentConfirmed) {
      setError('Please confirm consent and privacy terms before submitting.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest<{
        request: { id: string; referenceNumber: string; detachedFromAccount: boolean };
      }>('/api/reports', {
        method: 'POST',
        body: {
          category,
          incidentDate: incidentDate || null,
          generalLocation: generalLocation || null,
          description,
          assistanceTypes,
          preferredContactMethod,
          isAnonymous,
          consentConfirmed: true,
        },
      });
      setSubmittedRef(res.request);
      showToast('Confidential support request submitted.', 'success');
    } catch (err) {
      if (err instanceof ApiError && err.details?.length) {
        setError(err.details.map((d) => d.message).join(' • '));
      } else {
        setError(err instanceof ApiError ? err.message : 'Submission failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="max-w-2xl mx-auto hermap-card p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-[#24202B]">Confidential Request Received</h1>
        <p className="text-sm text-gray-600 max-w-md mx-auto">
          Save your reference number below. Your report is never made public and will only be reviewed by authorized triage administrators and an approved care organization.
        </p>
        <div className="rounded-2xl bg-[#F2ECF8] border border-purple-200 py-4 px-6 inline-block">
          <div className="text-xs uppercase font-bold text-[#7546A5]">Reference Number</div>
          <div className="text-2xl font-extrabold tracking-wider text-[#542C78] mt-1">
            {submittedRef.referenceNumber}
          </div>
        </div>
        {submittedRef.detachedFromAccount && (
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
            You chose No-Contact Anonymous submission, so this request is not linked to your account list for extra privacy.
          </p>
        )}
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          {!submittedRef.detachedFromAccount && (
            <Link
              to={`/dashboard/requests/${submittedRef.id}`}
              className="px-5 py-2.5 rounded-xl bg-[#7546A5] text-white text-sm font-semibold hover:bg-[#542C78]"
            >
              Track Request Status
            </Link>
          )}
          <Button
            variant="outline"
            onClick={() => {
              setSubmittedRef(null);
              setDescription('');
            }}
          >
            Submit Another Request
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2ECF8] text-[#542C78] text-xs font-bold">
          <Lock className="w-3.5 h-3.5" />
          Confidential & Privacy-Protected Workflow
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#24202B]">
          Submit a Confidential Support Request
        </h1>
        <p className="text-sm text-gray-600">
          Share only what you feel comfortable sharing. You control anonymity and how a verified support team may contact you.
        </p>
      </div>

      <div className="hermap-card p-6 sm:p-8">
        {error && (
          <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rep-category" className="hermap-label">Incident Category</label>
              <select
                id="rep-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="hermap-input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="rep-date" className="hermap-label">
                Approximate Date <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <input
                id="rep-date"
                type="date"
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
                className="hermap-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="rep-loc" className="hermap-label">
              General City / Region <span className="text-gray-400 font-normal">(Optional — do not enter exact home address)</span>
            </label>
            <input
              id="rep-loc"
              type="text"
              value={generalLocation}
              onChange={(e) => setGeneralLocation(e.target.value)}
              placeholder="e.g. Addis Ababa - Bole Sub-City, or Adama"
              className="hermap-input"
            />
          </div>

          <div>
            <label htmlFor="rep-desc" className="hermap-label">Incident & Support Description</label>
            <textarea
              id="rep-desc"
              rows={5}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the situation and what kind of support would help you right now..."
              className="hermap-input"
            />
          </div>

          <div>
            <span className="hermap-label">Type of Assistance Requested</span>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {ASSISTANCE_OPTIONS.map((opt) => {
                const checked = assistanceTypes.includes(opt.value);
                return (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-sm cursor-pointer transition ${
                      checked
                        ? 'border-[#7546A5] bg-[#F2ECF8]/60 text-[#542C78] font-semibold'
                        : 'border-purple-100 bg-white text-gray-700 hover:bg-[#F7F7FA]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAssistance(opt.value)}
                      className="rounded border-purple-300 text-[#7546A5]"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rep-contact" className="hermap-label">Preferred Contact Method</label>
              <select
                id="rep-contact"
                value={preferredContactMethod}
                onChange={(e) => setPreferredContactMethod(e.target.value)}
                className="hermap-input"
              >
                <option value="IN_APP_ONLY">In-App Secure Messaging Only (Recommended)</option>
                <option value="PHONE">Phone Call / SMS</option>
                <option value="EMAIL">Email</option>
                <option value="NO_CONTACT_ANONYMOUS">No Contact (Unlinked Anonymous Record)</option>
              </select>
            </div>

            <div className="flex items-end pb-1">
              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-purple-200 bg-[#F7F7FA] text-xs text-[#24202B] cursor-pointer w-full">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="mt-0.5 rounded border-purple-300 text-[#7546A5]"
                />
                <span>
                  <strong>Submit Anonymously:</strong> Mask my name, email, and phone number from support organizations.
                </span>
              </label>
            </div>
          </div>

          <label className="flex items-start gap-2.5 p-4 rounded-xl bg-[#F2ECF8]/60 border border-purple-200 text-xs text-[#24202B] cursor-pointer">
            <input
              type="checkbox"
              checked={consentConfirmed}
              onChange={(e) => setConsentConfirmed(e.target.checked)}
              className="mt-0.5 rounded border-purple-300 text-[#7546A5]"
            />
            <span className="leading-relaxed">
              <ShieldCheck className="w-4 h-4 inline text-[#542C78] mr-1" />
              <strong>Consent & Privacy Confirmation:</strong> I consent to authorized platform administrators routing this request to one verified support organization strictly for assistance. My personal details will never be shown publicly.
            </span>
          </label>

          <Button type="submit" loading={loading} size="lg" className="w-full">
            Submit Confidential Request
          </Button>
        </form>
      </div>
    </div>
  );
}
