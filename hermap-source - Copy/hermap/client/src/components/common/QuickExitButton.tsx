import { LogOut, Info } from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '../../i18n/translations';

export function QuickExitButton({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const [showInfo, setShowInfo] = useState(false);

  const handleQuickExit = () => {
    window.location.replace('https://www.google.com');
  };

  return (
    <div className="relative inline-flex items-center gap-1">
      <button
        type="button"
        onClick={handleQuickExit}
        title={t.quickExitExplain}
        className={`inline-flex items-center gap-1.5 rounded-xl font-semibold transition shadow-sm ${
          compact
            ? 'bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 text-xs'
            : 'bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-2 text-xs sm:text-sm'
        }`}
      >
        <LogOut className="w-3.5 h-3.5" />
        <span>{t.quickExit}</span>
      </button>
      <button
        type="button"
        onClick={() => setShowInfo((v) => !v)}
        aria-label="Quick Exit privacy note"
        className="p-1.5 rounded-lg text-gray-500 hover:text-[#542C78] hover:bg-[#F2ECF8] transition"
      >
        <Info className="w-4 h-4" />
      </button>
      {showInfo && (
        <div className="absolute right-0 top-full mt-2 w-72 rounded-xl border border-purple-200 bg-white p-3 text-xs text-[#24202B] shadow-xl z-50">
          <p className="font-semibold text-[#542C78] mb-1">{t.quickExitTitle}</p>
          <p className="text-gray-600 leading-relaxed">{t.quickExitExplain}</p>
        </div>
      )}
    </div>
  );
}
