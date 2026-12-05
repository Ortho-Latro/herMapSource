import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/translations';
import { BrandLogo } from '../components/common/BrandLogo';
import { LanguageSelector } from '../components/common/LanguageSelector';
import { QuickExitButton } from '../components/common/QuickExitButton';

export function PublicLayout() {
  const { t } = useI18n();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/', label: t.navHome },
    { to: '/about', label: t.navAbout },
    { to: '/services', label: t.navServices },
    { to: '/safety', label: t.navSafety },
    { to: '/empowerment', label: t.navEmpowerment },
    { to: '/contact', label: t.navContact },
  ];

  const dashboardHref =
    user?.role === 'ADMIN'
      ? '/admin'
      : user?.role === 'SUPPORT_ORG' || user?.role === 'ORG_STAFF'
        ? '/org'
        : '/dashboard';

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7FA]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <BrandLogo />

          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#F2ECF8] text-[#542C78] font-semibold'
                      : 'text-[#24202B] hover:text-[#7546A5] hover:bg-[#F7F7FA]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <LanguageSelector />

            <QuickExitButton compact />

            {user ? (
              <Link
                to={dashboardHref}
                className="px-4 py-2 rounded-xl bg-[#7546A5] hover:bg-[#542C78] text-white text-sm font-semibold transition shadow-sm"
              >
                {t.dashboard}
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-[#542C78] hover:bg-[#F2ECF8] transition"
                >
                  {t.login}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-[#7546A5] hover:bg-[#542C78] text-white text-sm font-semibold transition shadow-sm"
                >
                  {t.register}
                </Link>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <QuickExitButton compact />
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="p-2 rounded-xl border border-purple-200 text-[#542C78]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-purple-100 bg-white px-4 py-4 space-y-2">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-[#F2ECF8] text-[#542C78] font-semibold' : 'text-[#24202B]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-purple-100 flex flex-wrap gap-2">
              <LanguageSelector className="py-2" />
              {user ? (
                <Link
                  to={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#7546A5] text-white text-sm font-semibold"
                >
                  {t.dashboard}
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2 rounded-xl border border-purple-200 text-sm font-semibold text-[#542C78]"
                  >
                    {t.login}
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2 rounded-xl bg-[#7546A5] text-white text-sm font-semibold"
                  >
                    {t.register}
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#542C78] text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-4">
            <BrandLogo light />
            <p className="text-sm text-purple-100/90 max-w-md leading-relaxed">
              {t.footerTagline}
            </p>
            <p className="text-xs text-purple-200/80">
              Demonstration environment: Sample organizations, metrics, and locations shown are synthetic test data for platform demonstration.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Platform</h4>
            <ul className="space-y-2 text-sm text-purple-100/85">
              <li><Link to="/about" className="hover:text-white">About የእሷMAP</Link></li>
              <li><Link to="/services" className="hover:text-white">Support Services</Link></li>
              <li><Link to="/safety" className="hover:text-white">Safety Directory Map</Link></li>
              <li><Link to="/empowerment" className="hover:text-white">Empowerment Marketplace</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Access & Safety</h4>
            <ul className="space-y-2 text-sm text-purple-100/85">
              <li><Link to="/login" className="hover:text-white">Sign In</Link></li>
              <li><Link to="/register" className="hover:text-white">Create Account</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact Platform Team</Link></li>
              <li className="text-xs text-[#D98BB5] pt-1">
                Emergency? Prioritize immediate physical safety (Ethiopia Police: 991, Medical: 907).
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-purple-200/80 px-4">
          © {new Date().getFullYear()} የእሷMAP (HERMAP). Privacy-First Women&apos;s Safety & Empowerment Platform.
        </div>
      </footer>
    </div>
  );
}
