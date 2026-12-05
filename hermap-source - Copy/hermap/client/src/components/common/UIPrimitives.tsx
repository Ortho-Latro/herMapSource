import React from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  children,
  disabled,
  ...props
}: ButtonProps) {
  const variants = {
    primary: 'bg-[#7546A5] hover:bg-[#542C78] text-white shadow-sm',
    secondary: 'bg-[#F2ECF8] hover:bg-purple-200/70 text-[#542C78]',
    outline: 'border border-purple-200 bg-white hover:bg-[#F2ECF8] text-[#542C78]',
    ghost: 'hover:bg-[#F2ECF8] text-[#24202B]',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2.5 text-sm rounded-xl',
    lg: 'px-6 py-3 text-base rounded-xl',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#7546A5]/30 disabled:opacity-60 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    SUBMITTED: 'bg-purple-100 text-[#542C78] border-purple-200',
    UNDER_REVIEW: 'bg-amber-50 text-amber-800 border-amber-200',
    ASSIGNED: 'bg-blue-50 text-blue-800 border-blue-200',
    IN_PROGRESS: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    RESOLVED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    CLOSED: 'bg-gray-100 text-gray-700 border-gray-200',
    APPROVED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    VERIFIED_DEMO: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
    UNVERIFIED: 'bg-gray-100 text-gray-700 border-gray-200',
    REJECTED: 'bg-rose-50 text-rose-800 border-rose-200',
    SUSPENDED: 'bg-rose-50 text-rose-800 border-rose-200',
    ACCEPTING: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    LIMITED: 'bg-amber-50 text-amber-800 border-amber-200',
    PAUSED: 'bg-gray-100 text-gray-700 border-gray-200',
  };
  const cls = map[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="hermap-card p-10 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-2xl bg-[#F2ECF8] text-[#7546A5] flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-[#24202B] mb-1">{title}</h3>
      <p className="text-sm text-gray-500 max-w-md mb-5">{description}</p>
      {action}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="hermap-card p-6 animate-pulse space-y-3">
      <div className="h-4 bg-purple-100 rounded w-1/3" />
      <div className="h-3 bg-gray-100 rounded w-3/4" />
      <div className="h-3 bg-gray-100 rounded w-1/2" />
    </div>
  );
}

export function DemoBanner({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-purple-200 bg-[#F2ECF8]/80 px-4 py-2.5 text-xs sm:text-sm text-[#542C78] flex items-center gap-2.5">
      <AlertTriangle className="w-4 h-4 shrink-0 text-[#7546A5]" />
      <span>{message}</span>
    </div>
  );
}
