import { KeyRound, Lock } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/UIPrimitives';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../services/api';
import type { AuthUser } from '../../types';
import { useI18n } from '../../i18n/translations';

const DEMO_ACCOUNTS = [
  { label: 'General User', email: 'user@hermap.demo', pass: 'DemoUser!2026' },
  { label: 'Approved Org Lead', email: 'org@hermap.demo', pass: 'DemoOrg!2026' },
  { label: 'Org Case Worker', email: 'staff@hermap.demo', pass: 'DemoStaff!2026' },
  { label: 'Platform Admin', email: 'admin@hermap.demo', pass: 'DemoAdmin!2026' },
];

export function LoginPage() {
  const { setUser } = useAuth();
  const { setLang } = useI18n();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await apiRequest<{ user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: { email, password, rememberMe },
      });
      setUser(data.user);
      setLang(data.user.preferredLanguage);
      showToast(`Welcome back, ${data.user.fullName || data.user.email}`, 'success');
      if (data.user.role === 'ADMIN') navigate('/admin');
      else if (data.user.role === 'SUPPORT_ORG' || data.user.role === 'ORG_STAFF') navigate('/org');
      else navigate('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="hermap-card p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#F2ECF8] text-[#542C78] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#24202B]">Sign in to የእሷMAP</h1>
          <p className="text-sm text-gray-500">Access confidential support, AI guidance, and services</p>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="hermap-label">Email Address</label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="hermap-input"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="hermap-label">Password</label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="hermap-input"
            />
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="inline-flex items-center gap-2 text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-purple-300 text-[#7546A5] focus:ring-[#7546A5]"
              />
              <span>Remember session</span>
            </label>
            <Link to="/forgot-password" className="font-semibold text-[#7546A5] hover:underline">
              Forgot password?
            </Link>
          </div>

          <Button type="submit" loading={loading} className="w-full">
            Sign In
          </Button>
        </form>

        <div className="rounded-xl bg-[#F7F7FA] border border-purple-100 p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#542C78]">
            <KeyRound className="w-3.5 h-3.5" />
            <span>Demo Test Accounts (Click to Autofill)</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.pass);
                }}
                className="text-left px-2.5 py-2 rounded-lg bg-white border border-purple-100 hover:border-[#7546A5] text-[11px] transition"
              >
                <div className="font-semibold text-[#24202B]">{acc.label}</div>
                <div className="text-gray-500 truncate">{acc.email}</div>
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-sm text-gray-600">
          Need an account?{' '}
          <Link to="/register" className="font-semibold text-[#542C78] hover:underline">
            Register securely
          </Link>
        </p>
      </div>
    </div>
  );
}
