import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/common/UIPrimitives';
import { apiRequest, ApiError } from '../../services/api';

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: { token, password, confirmPassword },
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="hermap-card p-6 sm:p-8 space-y-5">
        <h1 className="text-2xl font-bold text-[#24202B]">Set New Password</h1>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {done ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
              Your password has been updated. All previous sessions have been invalidated for security.
            </div>
            <Link to="/login" className="block text-center px-4 py-2.5 rounded-xl bg-[#7546A5] text-white font-semibold text-sm">
              Sign In Now
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="rp-token" className="hermap-label">Reset Token</label>
              <input
                id="rp-token"
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="hermap-input"
              />
            </div>
            <div>
              <label htmlFor="rp-pass" className="hermap-label">New Password</label>
              <input
                id="rp-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="hermap-input"
              />
            </div>
            <div>
              <label htmlFor="rp-confirm" className="hermap-label">Confirm Password</label>
              <input
                id="rp-confirm"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="hermap-input"
              />
            </div>
            <Button type="submit" loading={loading} className="w-full">
              Update Password
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
