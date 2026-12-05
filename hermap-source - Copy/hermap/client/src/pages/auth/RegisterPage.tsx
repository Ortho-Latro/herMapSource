import { UserPlus } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/UIPrimitives';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../services/api';
import { LANGUAGE_OPTIONS, type AuthUser, type Language } from '../../types';
import { useI18n } from '../../i18n/translations';

export function RegisterPage() {
  const { setUser } = useAuth();
  const { setLang } = useI18n();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<Language>('en');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!termsAccepted) {
      setError('Please accept the Terms and Privacy Policy to continue.');
      return;
    }
    setLoading(true);
    try {
      const data = await apiRequest<{ user: AuthUser }>('/api/auth/register', {
        method: 'POST',
        body: {
          fullName,
          email,
          phone,
          password,
          confirmPassword,
          preferredLanguage,
          termsAccepted: true,
        },
      });
      setUser(data.user);
      setLang(data.user.preferredLanguage);
      showToast('Account created securely. Welcome to የእሷMAP.', 'success');
      navigate('/dashboard');
    } catch (err) {
      if (err instanceof ApiError && err.details?.length) {
        setError(err.details.map((d) => d.message).join(' • '));
      } else {
        setError(err instanceof ApiError ? err.message : 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="hermap-card p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#F2ECF8] text-[#542C78] flex items-center justify-center mx-auto">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#24202B]">Create Your Account</h1>
          <p className="text-sm text-gray-500">Private, role-protected access to support & empowerment</p>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="hermap-label">Full Name</label>
            <input
              id="reg-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Selamawit Kebede"
              className="hermap-input"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-email" className="hermap-label">Email</label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="hermap-input"
              />
            </div>
            <div>
              <label htmlFor="reg-phone" className="hermap-label">Phone Number</label>
              <input
                id="reg-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+251 911 000 000"
                className="hermap-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-lang" className="hermap-label">Preferred Language</label>
            <select
              id="reg-lang"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value as Language)}
              className="hermap-input"
            >
              {LANGUAGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-pass" className="hermap-label">Password</label>
              <input
                id="reg-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars, 1 upper, 1 number"
                className="hermap-input"
              />
            </div>
            <div>
              <label htmlFor="reg-confirm" className="hermap-label">Confirm Password</label>
              <input
                id="reg-confirm"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="hermap-input"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-gray-600 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-0.5 rounded border-purple-300 text-[#7546A5]"
            />
            <span>
              I agree to the የእሷMAP Terms of Use and Privacy Policy. I understand my support requests remain confidential and identity verification records are stored separately.
            </span>
          </label>

          <Button type="submit" loading={loading} className="w-full">
            Create Account
          </Button>
        </form>

        <p className="text-center text-sm text-gray-600">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#542C78] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
