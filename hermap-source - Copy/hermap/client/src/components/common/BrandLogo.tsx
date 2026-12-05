import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export function BrandLogo({ to = '/', light = false }: { to?: string; light?: boolean }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-transform group-hover:scale-105 ${
          light
            ? 'bg-white/15 text-white border border-white/25'
            : 'bg-gradient-to-br from-[#542C78] to-[#7546A5] text-white'
        }`}
      >
        <ShieldCheck className="w-5 h-5" />
      </div>
      <div className="leading-tight">
        <div className={`text-lg font-bold tracking-tight ${light ? 'text-white' : 'text-[#542C78]'}`}>
          የእሷ<span className={light ? 'text-[#F2ECF8]' : 'text-[#7546A5]'}>MAP</span>
        </div>
        <div
          className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${
            light ? 'text-purple-200' : 'text-[#7546A5]/80'
          }`}
        >
          HERMAP ETHIOPIA
        </div>
      </div>
    </Link>
  );
}
