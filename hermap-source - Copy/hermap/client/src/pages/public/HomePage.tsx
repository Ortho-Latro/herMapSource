import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HeartHandshake,
  Lock,
  MapPin,
  MessageSquareHeart,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n/translations';

const FAQS = [
  {
    q: 'Are my support requests visible to the public or on the map?',
    a: 'No. Support requests are strictly confidential and never published or plotted on any map. Only verified platform triage administrators and the specific approved organization assigned to assist you can review your request.',
  },
  {
    q: 'Can I submit a support request anonymously?',
    a: 'Yes. You can enable anonymous mode when submitting a request. When anonymous mode is active, your name, email, and phone number are masked from support organizations, or you can select no-contact anonymous submission.',
  },
  {
    q: 'Does the AI Assistant replace a lawyer, doctor, or counselor?',
    a: 'No. The የእሷMAP AI Assistant provides compassionate, general educational guidance in English and Amharic. It never diagnoses, blames, pressures you to report, or replaces qualified medical, legal, or psychological professionals.',
  },
  {
    q: 'Who can benefit from discounts in the Women Empowerment Marketplace?',
    a: 'Supporting women-owned businesses strengthens communities for everyone. Participating businesses may offer promotions and discounts to all eligible customers, not only women.',
  },
];

export function HomePage() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const supportTarget = user ? '/dashboard/report' : '/login';

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#542C78] via-[#65388F] to-[#7546A5] text-white">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(circle_at_top_right,#D98BB5,transparent_55%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold tracking-wide text-[#F2ECF8]">
              <ShieldCheck className="w-4 h-4 text-[#D98BB5]" />
              {t.heroBadge}
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold leading-tight tracking-tight">
              {t.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-purple-100/95 leading-relaxed max-w-2xl">
              {t.heroSubtitle}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to={supportTarget}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#542C78] font-bold text-sm sm:text-base shadow-lg hover:bg-[#F2ECF8] transition"
              >
                <span>{t.ctaSupport}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 border border-white/25 text-white font-semibold text-sm sm:text-base hover:bg-white/20 transition"
              >
                <span>{t.ctaExplore}</span>
              </a>
            </div>
            <div className="pt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-purple-200">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#D98BB5]" /> Role-isolated confidential reporting
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#D98BB5]" /> English & Amharic (አማርኛ)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#D98BB5]" /> Verified service directory
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white/10 backdrop-blur border border-white/20 p-6 sm:p-7 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-purple-200">
                  {lang === 'am' ? 'የድጋፍ አማራጮች' : 'Immediate Pathways'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-[#D98BB5]/25 text-white font-semibold">
                  Ethiopia
                </span>
              </div>
              <div className="space-y-3">
                {[
                  {
                    title: lang === 'am' ? 'ሚስጥራዊ የድጋፍ ጥያቄ' : 'Confidential Support Request',
                    desc: 'Submit privately or anonymously with a secure reference ID.',
                    icon: Lock,
                    to: supportTarget,
                  },
                  {
                    title: lang === 'am' ? 'በAI የታገዘ የመረጃ ረዳት' : 'Bilingual AI Guidance',
                    desc: 'Nonjudgmental guidance on rights, safety plans, and care.',
                    icon: MessageSquareHeart,
                    to: user ? '/dashboard/assistant' : '/login',
                  },
                  {
                    title: lang === 'am' ? 'የተረጋገጠ የደህንነት ካርታ' : 'Verified Safety Map',
                    desc: 'Locate verified hospitals, legal aid, and support centers.',
                    icon: MapPin,
                    to: '/safety',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.title}
                      to={item.to}
                      className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/10 transition"
                    >
                      <div className="w-10 h-10 rounded-xl bg-white text-[#542C78] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-white">{item.title}</p>
                        <p className="text-xs text-purple-100/90 mt-0.5">{item.desc}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Feature Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#7546A5]">
            Integrated Safety & Empowerment Ecosystem
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#24202B] mt-2">
            Designed for Dignity, Confidentiality & Real Support
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-3">
            Every module inside የእሷMAP is architected around survivor privacy, human-reviewed support, and community resilience.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: Lock,
              title: 'Confidential & Anonymous Reporting',
              desc: 'Submit support requests with reference tracking, strict data isolation, and optional anonymity.',
            },
            {
              icon: MessageSquareHeart,
              title: 'Compassionate AI Support Assistant',
              desc: 'Bilingual English & Amharic guidance with automatic emergency detection and safety planning.',
            },
            {
              icon: MapPin,
              title: 'Verified Support Service Map',
              desc: 'Interactive OpenStreetMap directory of verified hospitals, clinics, legal aid, and counseling hubs.',
            },
            {
              icon: Building2,
              title: 'Approved Organization Portal',
              desc: 'Vetted support organizations manage only explicitly assigned cases with secure internal notes.',
            },
            {
              icon: ShoppingBag,
              title: 'Women Empowerment Marketplace',
              desc: 'Discover women-owned businesses and community promotions open to all eligible customers.',
            },
            {
              icon: BookOpen,
              title: 'Bilingual Awareness Center',
              desc: 'Educational articles and video guides on women’s rights, consent, and digital safety.',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="hermap-card p-6 hover:-translate-y-0.5">
                <div className="w-11 h-11 rounded-2xl bg-[#F2ECF8] text-[#7546A5] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#24202B] mb-2">{feat.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How HERMAP Works */}
      <section id="how-it-works" className="bg-white border-y border-purple-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#7546A5]">
              How የእሷMAP Works
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#24202B] mt-2">
              Four Safe, Survivor-Centered Steps
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Explore Guidance Privately',
                desc: 'Read bilingual awareness guides, explore the verified service map, or talk to the AI assistant at your own pace.',
              },
              {
                step: '02',
                title: 'Submit a Request Safely',
                desc: 'When ready, submit a confidential or anonymous request choosing your preferred contact method.',
              },
              {
                step: '03',
                title: 'Verified Organization Assignment',
                desc: 'Human triage administrators route your request only to an approved, qualified support organization.',
              },
              {
                step: '04',
                title: 'Track Care & Empowerment',
                desc: 'Follow status updates, communicate securely in-app, and access economic empowerment listings.',
              },
            ].map((s) => (
              <div key={s.step} className="rounded-2xl bg-[#F7F7FA] border border-purple-100 p-6">
                <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-lg bg-[#542C78] text-white mb-4">
                  Step {s.step}
                </span>
                <h3 className="text-base font-bold text-[#24202B] mb-2">{s.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Assistant, Organizations & Empowerment Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="hermap-card p-7 bg-gradient-to-br from-white to-[#F2ECF8]/50">
            <MessageSquareHeart className="w-8 h-8 text-[#7546A5] mb-4" />
            <h3 className="text-lg font-bold text-[#24202B] mb-2">Ethical AI Assistant</h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Provides nonjudgmental English & Amharic information, identifies acute emergencies first, and clearly distinguishes general guidance from medical or legal advice.
            </p>
            <Link to={user ? '/dashboard/assistant' : '/register'} className="text-sm font-semibold text-[#542C78] hover:underline inline-flex items-center gap-1">
              Open Assistant <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="hermap-card p-7">
            <HeartHandshake className="w-8 h-8 text-[#7546A5] mb-4" />
            <h3 className="text-lg font-bold text-[#24202B] mb-2">Verified Support Organizations</h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Every partner organization undergoes administrator verification before accessing any assigned case, with strict role-based isolation and restricted internal notes.
            </p>
            <Link to="/safety" className="text-sm font-semibold text-[#542C78] hover:underline inline-flex items-center gap-1">
              View Safety Directory <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="hermap-card p-7 border-pink-200/70">
            <ShoppingBag className="w-8 h-8 text-[#D98BB5] mb-4" />
            <h3 className="text-lg font-bold text-[#24202B] mb-2">Women’s Economic Empowerment</h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Showcase and support women-owned Ethiopian enterprises across fashion, tech, food, crafts, and education—with promotions open to all eligible customers.
            </p>
            <Link to="/empowerment" className="text-sm font-semibold text-[#542C78] hover:underline inline-flex items-center gap-1">
              Explore Marketplace <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Safety, Privacy & Demo Metrics Section */}
      <section className="bg-[#542C78] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D98BB5]">
              Privacy & Cybersecurity First
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold">
              Built to Protect Survivor Dignity at Every Layer
            </h2>
            <ul className="space-y-2.5 text-sm text-purple-100">
              {[
                'Strict separation between identity verification records and support requests.',
                'No survivor names, identities, or incident locations ever appear on public maps.',
                'HttpOnly session cookies, CSRF protection, rate limiting, and RBAC isolation.',
                'Aggregated analytics only—AI never scores truthfulness or denies care.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#D98BB5] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-white/10 border border-white/15 p-6 sm:p-8 space-y-5">
            <div className="inline-block px-3 py-1 rounded-full bg-amber-300/20 border border-amber-200/40 text-amber-100 text-xs font-semibold">
              {t.demoMetricsBadge}
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: '6', label: 'Sample Care Categories' },
                { value: '8', label: 'Sample Ethiopia Map Hubs' },
                { value: '5', label: 'Languages' },
                { value: '100%', label: 'Human-Reviewed Triage Policy' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl bg-white/10 p-4 border border-white/10">
                  <div className="text-2xl sm:text-3xl font-bold text-white">{stat.value}</div>
                  <div className="text-xs text-purple-200 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#24202B]">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="hermap-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-[#24202B]"
                >
                  <span>{faq.q}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-[#7546A5]" /> : <ChevronDown className="w-4 h-4 text-[#7546A5]" />}
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-gray-600 leading-relaxed border-t border-purple-50 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
