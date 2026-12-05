import { MailCheck } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/common/UIPrimitives';
import { apiRequest, ApiError } from '../../services/api';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ message: string; demoResetToken?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await apiRequest<{ message: string; demoResetToken?: string }>(
        '/api/auth/forgot-password',
        { method: 'POST', body: { email } },
      );
      setResult(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="hermap-card p-6 sm:p-8 space-y-5">
        <h1 className="text-2xl font-bold text-[#24202B]">Reset Your Password</h1>
        <p className="text-sm text-gray-600">
          Enter your registered email address to request a password reset link.
        </p>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {result ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900 flex gap-3">
              <MailCheck className="w-5 h-5 shrink-0" />
              <span>{result.message}</span>
            </div>
            {result.demoResetToken && (
              <div className="rounded-xl bg-[#F2ECF8] border border-purple-200 p-4 text-xs space-y-2">
                <p className="font-bold text-[#542C78]">Demo Mode Reset Preview (No SMTP Configured)</p>
                <Link
                  to={`/reset-password?token=${encodeURIComponent(result.demoResetToken)}`}
                  className="inline-block font-semibold text-[#7546A5] underline break-all"
                >
                  Open Password Reset Form →
                </Link>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="fp-email" className="hermap-label">Email Address</label>
              <input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="hermap-input"
              />
            </div>
            <Button type="submit" loading={loading} className="w-full">
              Send Reset Instructions
            </Button>
          </form>
        )}

        <Link to="/login" className="block text-center text-sm font-semibold text-[#542C78] hover:underline">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
