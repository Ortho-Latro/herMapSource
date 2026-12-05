import { Compass, Eye, Heart, ShieldCheck, Target } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="inline-block px-3.5 py-1 rounded-full bg-[#F2ECF8] text-[#542C78] text-xs font-bold uppercase tracking-wider">
          About የእሷMAP (HERMAP)
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#24202B]">
          Technology Centered on Women’s Safety, Dignity, and Opportunity in Ethiopia
        </h1>
        <p className="text-base text-gray-600 leading-relaxed">
          የእሷMAP bridges confidential support access, bilingual educational awareness, verified service navigation, and women-led economic empowerment inside one privacy-first platform.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="hermap-card p-8 space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-[#F2ECF8] text-[#7546A5] flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-[#24202B]">Our Mission</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            To create a safer digital and physical support ecosystem for women in Ethiopia by enabling confidential reporting, connecting users with vetted medical, legal, and psychological care, offering ethical AI guidance, and strengthening women-owned enterprises.
          </p>
        </div>

        <div className="hermap-card p-8 space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-[#F2ECF8] text-[#7546A5] flex items-center justify-center">
            <Eye className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-[#24202B]">Our Vision</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            A society where every woman can access trusted support without fear, stigma, or barriers—and participate fully in economic, digital, and community life with confidence.
          </p>
        </div>
      </div>

      <div className="hermap-card p-8">
        <h2 className="text-xl font-bold text-[#24202B] mb-6">Core Values</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: ShieldCheck, title: 'Confidentiality & Safety', text: 'Strict access isolation, data minimization, and zero public exposure of survivor identities.' },
            { icon: Heart, title: 'Survivor-Centered Dignity', text: 'Zero blame, zero pressure to report, and full respect for each user’s chosen pace.' },
            { icon: Compass, title: 'Verified Accountability', text: 'Support organizations are verified before accessing assigned cases; AI never replaces human care.' },
            { icon: Target, title: 'Inclusive Empowerment', text: 'Connecting women-owned businesses to broader community support and sustainable livelihoods.' },
          ].map((v) => {
            const Icon = v.icon;
            return (
              <div key={v.title} className="rounded-2xl bg-[#F7F7FA] p-5 border border-purple-100">
                <Icon className="w-5 h-5 text-[#7546A5] mb-3" />
                <h3 className="font-bold text-sm text-[#24202B] mb-1.5">{v.title}</h3>
                <p className="text-xs text-gray-600 leading-relaxed">{v.text}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="hermap-card p-8 space-y-3">
          <h2 className="text-xl font-bold text-[#24202B]">Platform Objectives</h2>
          <ul className="space-y-2 text-sm text-gray-600 list-disc pl-5">
            <li>Make confidential reporting and support navigation simpler and bilingual.</li>
            <li>Protect user privacy through role-based authorization and separated verification records.</li>
            <li>Provide compassionate AI-powered guidance without replacing professionals.</li>
            <li>Connect individuals with verified medical, legal, and psychological organizations.</li>
            <li>Promote women’s economic empowerment through a vetted marketplace directory.</li>
            <li>Equip organizations and administrators with aggregated, non-identifying demand insights.</li>
          </ul>
        </div>

        <div className="hermap-card p-8 space-y-3 bg-gradient-to-br from-[#542C78] to-[#7546A5] text-white">
          <h2 className="text-xl font-bold">Social Impact Approach</h2>
          <p className="text-sm text-purple-100 leading-relaxed">
            Effective GBV response requires both immediate care and long-term economic independence. By pairing trauma-informed support routing with bilingual education and women-owned enterprise visibility, የእሷMAP addresses both urgent safety needs and structural empowerment.
          </p>
          <p className="text-xs text-purple-200 pt-2">
            Note: Demonstration metrics and sample providers are clearly labeled throughout this platform until connected to verified live partner registries.
          </p>
        </div>
      </div>
    </div>
  );
}
