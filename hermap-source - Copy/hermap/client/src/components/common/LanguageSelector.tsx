import { Globe } from 'lucide-react';
import { LANGUAGE_OPTIONS, isLanguage } from '../../types';
import { useI18n } from '../../i18n/translations';

interface LanguageSelectorProps {
  className?: string;
}

export function LanguageSelector({ className = '' }: LanguageSelectorProps) {
  const { lang, setLang, t } = useI18n();

  return (
    <label
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-purple-200 text-xs font-semibold text-[#542C78] hover:bg-[#F2ECF8] transition ${className}`}
    >
      <Globe aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
      <select
        aria-label={t.langLabel}
        value={lang}
        onChange={(event) => {
          if (isLanguage(event.target.value)) setLang(event.target.value);
        }}
        className="max-w-40 bg-transparent outline-none cursor-pointer"
      >
        {LANGUAGE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
