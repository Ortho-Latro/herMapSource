import {
  BookOpen,
  Brain,
  HeartPulse,
  Lock,
  MapPin,
  MessageSquareHeart,
  Scale,
  ShoppingBag,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const SERVICE_PILLARS = [
  {
    icon: Lock,
    title: 'Confidential Reporting',
    desc: 'Submit privacy-protected or anonymous support requests with a trackable reference number and preferred contact method.',
    to: '/dashboard/report',
  },
  {
    icon: Scale,
    title: 'Legal Assistance Navigation',
    desc: 'Connect with verified legal aid providers for guidance on protective measures, family law, and rights advocacy.',
    to: '/safety',
  },
  {
    icon: HeartPulse,
    title: 'Medical Assistance',
    desc: 'Locate verified hospitals and healthcare clinics equipped for compassionate, confidential medical attention.',
    to: '/safety',
  },
  {
    icon: Brain,
    title: 'Psychological Support',
    desc: 'Access trauma-informed counseling organizations and mental health professionals through secure referrals.',
    to: '/safety',
  },
  {
    icon: MessageSquareHeart,
    title: 'AI Support Guidance',
    desc: '24/7 bilingual English and Amharic assistant for safety planning, general rights info, and service navigation.',
    to: '/dashboard/assistant',
  },
  {
    icon: BookOpen,
    title: 'Awareness Resources',
    desc: 'Bilingual educational articles and video guides on consent, digital safety, and GBV prevention.',
    to: '/dashboard/awareness',
  },
  {
    icon: MapPin,
    title: 'Verified Safety Directory',
    desc: 'Interactive OpenStreetMap directory showing verified sample service providers across Ethiopian cities.',
    to: '/safety',
  },
  {
    icon: ShoppingBag,
    title: 'Economic Empowerment',
    desc: 'Women-owned business marketplace supporting financial independence with community promotions open to all.',
    to: '/empowerment',
  },
];

export function ServicesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="max-w-3xl space-y-3">
        <span className="inline-block px-3.5 py-1 rounded-full bg-[#F2ECF8] text-[#542C78] text-xs font-bold uppercase tracking-wider">
          Support & Empowerment Services
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#24202B]">
          Eight Integrated Pillars of Care & Empowerment
        </h1>
        <p className="text-base text-gray-600">
          Explore how የእሷMAP brings confidential support, verified institutions, education, and economic opportunity together.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {SERVICE_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div key={pillar.title} className="hermap-card p-6 flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-[#F2ECF8] text-[#7546A5] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-[#24202B] mb-2">{pillar.title}</h2>
                <p className="text-sm text-gray-600 leading-relaxed mb-4">{pillar.desc}</p>
              </div>
              <Link
                to={pillar.to}
                className="text-xs font-bold text-[#542C78] hover:text-[#7546A5] uppercase tracking-wider"
              >
                Access Service →
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
