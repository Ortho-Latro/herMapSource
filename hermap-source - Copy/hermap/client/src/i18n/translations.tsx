import React, { createContext, useContext, useEffect, useState } from 'react';
import { isLanguage, type Language } from '../types';

const translations = {
  en: {
    brand: 'የእሷMAP',
    brandSub: 'HERMAP',
    navHome: 'Home',
    navAbout: 'About',
    navServices: 'Services',
    navSafety: 'Safety',
    navEmpowerment: 'Empowerment',
    navContact: 'Contact',
    login: 'Login',
    register: 'Register',
    dashboard: 'Dashboard',
    logout: 'Sign Out',
    quickExit: 'Quick Exit',
    quickExitTitle: 'Quick Exit (Safety Redirect)',
    quickExitExplain:
      'Leaves this page immediately. Note: Quick Exit cannot erase your browser history or guarantee physical device safety.',
    heroBadge: 'Confidential Support & Empowerment Platform • Ethiopia',
    heroTitle: 'A Safer Digital Sanctuary for Women’s Support, Guidance & Empowerment',
    heroSubtitle:
      'የእሷMAP (HERMAP) connects women across Ethiopia with confidential support requests, verified care organizations, bilingual AI guidance, awareness education, and women-owned economic opportunities.',
    ctaSupport: 'Get Support',
    ctaExplore: 'Explore HERMAP',
    demoMetricsBadge: 'Demonstration Metrics (Sample Data — Not Real-World Statistics)',
    langLabel: 'Language',
    footerTagline:
      'Built with strict privacy isolation, trauma-informed design, and verified support partnerships for Ethiopia.',
    welcomeBack: 'Welcome back',
    reportIncident: 'Submit Confidential Request',
    aiAssistant: 'AI Support Assistant',
    safetyMap: 'Verified Safety Map',
    marketplace: 'Empowerment Marketplace',
    awarenessCenter: 'Awareness & Education',
    myRequests: 'My Support Requests',
    notifications: 'Notifications',
    profileSettings: 'Profile & Verification',
    orgPortal: 'Organization Portal',
    adminPortal: 'Admin Console',
  },
  am: {
    brand: 'የእሷMAP',
    brandSub: 'HERMAP',
    navHome: 'መነሻ',
    navAbout: 'ስለ እኛ',
    navServices: 'አገልግሎቶች',
    navSafety: 'ደህንነት',
    navEmpowerment: 'ብቃትና ገበያ',
    navContact: 'ያግኙን',
    login: 'ግባ',
    register: 'ተመዝገብ',
    dashboard: 'ዳሽቦርድ',
    logout: 'ውጣ',
    quickExit: 'ፈጣን መውጫ',
    quickExitTitle: 'ፈጣን መውጫ (Quick Exit)',
    quickExitExplain:
      'ገጹን በፍጥነት ይዘጋል። ማሳሰቢያ፡ የአሳሽ ታሪክን (Browser History) አያጠፋም።',
    heroBadge: 'ሚስጥራዊ ድጋፍ እና የሴቶች ብቃት መድረክ • ኢትዮጵያ',
    heroTitle: 'ለሴቶች ደህንነት፣ ሚስጥራዊ ድጋፍ እና ኢኮኖሚያዊ ብቃት የተገነባ ዲጂታል መድረክ',
    heroSubtitle:
      'የእሷMAP በኢትዮጵያ ለሚገኙ ሴቶች ሚስጥራዊ የድጋፍ ጥያቄዎችን፣ የተረጋገጡ የድጋፍ ድርጅቶችን፣ በአማርኛና በእንግሊዝኛ የሚሰራ የAI መረጃ ረዳት እና በሴቶች የሚመሩ ንግዶችን ያገናኛል።',
    ctaSupport: 'ድጋፍ ያግኙ',
    ctaExplore: 'የእሷMAPን ይዳስሱ',
    demoMetricsBadge: 'የናሙና መረጃዎች (ለማሳያ ብቻ — እውነተኛ ስታቲስቲክስ አይደለም)',
    langLabel: 'ቋንቋ',
    footerTagline: 'በጠንካራ የግላዊነት ጥበቃ፣ በክብር እና በተረጋገጡ አጋሮች ለኢትዮጵያ የተገነባ።',
    welcomeBack: 'እንኳን ደህና መጡ',
    reportIncident: 'ሚስጥራዊ የድጋፍ ጥያቄ',
    aiAssistant: 'የAI ድጋፍ ረዳት',
    safetyMap: 'የደህንነት ካርታ',
    marketplace: 'የሴቶች ንግድ ማዕከል',
    awarenessCenter: 'የግንዛቤ ማዕከል',
    myRequests: 'የእኔ ጥያቄዎች',
    notifications: 'ማሳወቂያዎች',
    profileSettings: 'መገለጫ እና ማረጋገጫ',
    orgPortal: 'የድርጅት ፖርታል',
    adminPortal: 'የአስተዳዳሪ ፖርታል',
  },
  om: {
    brand: 'የእሷMAP',
    brandSub: 'HERMAP',
    navHome: 'Fuula jalqabaa',
    navAbout: 'Waa’ee keenya',
    navServices: 'Tajaajiloota',
    navSafety: 'Nageenya',
    navEmpowerment: 'Cimsuu',
    navContact: 'Nu qunnamaa',
    login: 'Seeni',
    register: 'Galmaa’i',
    dashboard: 'Daashboordii',
    logout: 'Ba’i',
    quickExit: 'Ba’i saffisaan',
    quickExitTitle: 'Ba’i saffisaan (gara nageenyaatti)',
    quickExitExplain:
      'Fuula kana battalumatti dhiisa. Hubachiisa: Ba’i saffisaan seenaa biraawzaraa hin haqxu yookaan nageenya meeshaa hin mirkaneessu.',
    heroBadge: 'Deeggarsa iccitii fi cimsuu • Itoophiyaa',
    heroTitle: 'Deeggarsa, qajeelfama fi cimsuu dubartootaaf iddoo dijitaalaa nageenya qabu',
    heroSubtitle:
      'የእሷMAP (HERMAP) dubartoota Itoophiyaa keessa jiran gaaffii deeggarsa iccitii, dhaabbilee deeggarsa mirkanaa’an, qajeelfama AI, barnoota hubannoo fi carraa dinagdee walitti hidha.',
    ctaSupport: 'Deeggarsa argadhu',
    ctaExplore: 'HERMAP ilaali',
    demoMetricsBadge: 'Lakkoofsota agarsiisaa (ragaa fakkeenyaa — istaatistiksii dhugaa miti)',
    langLabel: 'Afaan',
    footerTagline: 'Dhuunfaa eeguu, kabaja namummaa fi michoota deeggarsa mirkanaa’an irratti hundaa’ee Itoophiyaaf hojjetame.',
    welcomeBack: 'Baga nagaan deebite',
    reportIncident: 'Gaaffii deeggarsa iccitii dhiyeessi',
    aiAssistant: 'Gargaaraa deeggarsa AI',
    safetyMap: 'Kaartaa nageenyaa mirkanaa’e',
    marketplace: 'Gabaa cimsuu',
    awarenessCenter: 'Hubannoo fi barnoota',
    myRequests: 'Gaaffiiwwan deeggarsa koo',
    notifications: 'Beeksisota',
    profileSettings: 'Piroofaayilii fi mirkaneessa',
    orgPortal: 'Poortala dhaabbataa',
    adminPortal: 'To’annoo bulchiinsaa',
  },
  ti: {
    brand: 'የእሷMAP',
    brandSub: 'HERMAP',
    navHome: 'መበገሲ',
    navAbout: 'ብዛዕባና',
    navServices: 'ኣገልግሎታት',
    navSafety: 'ድሕነት',
    navEmpowerment: 'ምብርታዕ',
    navContact: 'ርኸቡና',
    login: 'እቶ',
    register: 'ተመዝገቡ',
    dashboard: 'ዳሽቦርድ',
    logout: 'ውጻእ',
    quickExit: 'ቅልጡፍ መውጽኢ',
    quickExitTitle: 'ቅልጡፍ መውጽኢ (ናብ ድሕነት)',
    quickExitExplain:
      'ካብዚ ገጽ ብቕልጡፍ የውጽኣካ። መጠንቀቕታ፦ ታሪኽ መበገሲ ኣይድምስስን ወይ ድሕነት መሳርሒ ኣየረጋግጽን።',
    heroBadge: 'ምስጢራዊ ደገፍን ምብርታዕን • ኢትዮጵያ',
    heroTitle: 'ንደቂ ኣንስትዮ ደገፍ፣ መምርሒን ምብርታዕን ዝህብ ውሑስ ዲጂታላዊ ቦታ',
    heroSubtitle:
      'የእሷMAP (HERMAP) ኣብ ኢትዮጵያ ንዝርከባ ደቂ ኣንስትዮ ምስጢራዊ ሕቶታት ደገፍ፣ ዝተረጋገጹ ትካላት ክንክን፣ መምርሒ AI፣ ትምህርቲ ግንዛበን ቁጠባዊ ዕድላትን የራኽብ።',
    ctaSupport: 'ደገፍ ርኸቡ',
    ctaExplore: 'HERMAP ዳህስሱ',
    demoMetricsBadge: 'ናይ ምርኢት ቁጽርታት (ናይ ኣብነት ሓበሬታ — ሓቀኛ ስታቲስቲክስ ኣይኮነን)',
    langLabel: 'ቋንቋ',
    footerTagline: 'ጥብቂ ምሕላው ግላዊነት፣ ኣኽብሮትን ዝተረጋገጹ መሻርኽቲ ደገፍን ብምምርኳስ ንኢትዮጵያ ዝተሰርሐ።',
    welcomeBack: 'እንቋዕ ብደሓን ተመለስኩም',
    reportIncident: 'ምስጢራዊ ሕቶ ደገፍ ኣቕርቡ',
    aiAssistant: 'AI ሓጋዚ ደገፍ',
    safetyMap: 'ዝተረጋገጸ ካርታ ድሕነት',
    marketplace: 'ዕዳጋ ምብርታዕ',
    awarenessCenter: 'ግንዛበን ትምህርትን',
    myRequests: 'ናይ ደገፍ ሕቶታተይ',
    notifications: 'ምልክታታት',
    profileSettings: 'ፕሮፋይልን ምርግጋጽን',
    orgPortal: 'ፖርታል ትካል',
    adminPortal: 'ምምሕዳራዊ መቆጻጸሪ',
  },
  so: {
    brand: 'የእሷMAP',
    brandSub: 'HERMAP',
    navHome: 'Bogga hore',
    navAbout: 'Nagu saabsan',
    navServices: 'Adeegyada',
    navSafety: 'Badbaado',
    navEmpowerment: 'Awood-siinta',
    navContact: 'Nala soo xiriir',
    login: 'Soo gal',
    register: 'Isdiiwaangeli',
    dashboard: 'Guddi-xakamayneed',
    logout: 'Ka bax',
    quickExit: 'Ka bixid degdeg ah',
    quickExitTitle: 'Ka bixid degdeg ah (badbaado)',
    quickExitExplain:
      'Boggan si degdeg ah ayuu uga baxayaa. Ogeysiis: kama tirtirayo taariikhda biraawsarka mana dammaanad qaadayo badbaadada qalabka.',
    heroBadge: 'Taageero qarsoodi ah iyo awood-siinta • Itoobiya',
    heroTitle: 'Goob dijitaal ah oo ammaan u ah taageerada, hagidda iyo awood-siinta haweenka',
    heroSubtitle:
      'የእሷMAP (HERMAP) waxay haweenka Itoobiya ku xidhaa codsiyo taageero oo qarsoodi ah, ururro daryeel oo la xaqiijiyey, hagid AI, waxbarasho wacyigelin iyo fursado dhaqaale.',
    ctaSupport: 'Hel taageero',
    ctaExplore: 'Baadh HERMAP',
    demoMetricsBadge: 'Tirooyin bandhig ah (xog tusaale ah — ma aha tirakoob dhab ah)',
    langLabel: 'Luqad',
    footerTagline: 'Waxaa Itoobiya loogu dhisay ilaalinta asturnaanta, ixtiraam iyo iskaashiyo taageero oo la xaqiijiyey.',
    welcomeBack: 'Soo dhowow',
    reportIncident: 'Gudbi codsi taageero oo qarsoodi ah',
    aiAssistant: 'Kaaliyaha taageerada AI',
    safetyMap: 'Khariidad badbaado oo la xaqiijiyey',
    marketplace: 'Suuqa awood-siinta',
    awarenessCenter: 'Wacyigelin iyo waxbarasho',
    myRequests: 'Codsiyadayda taageero',
    notifications: 'Ogeysiisyo',
    profileSettings: 'Xogta qofka iyo xaqiijin',
    orgPortal: 'Bogga ururka',
    adminPortal: 'Maamulka',
  },
} as const;

export type TranslationDict = { [K in keyof (typeof translations)['en']]: string };

interface I18nContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: TranslationDict;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>(() => {
    const savedLanguage = window.localStorage.getItem('hermap-language');
    return savedLanguage && isLanguage(savedLanguage) ? savedLanguage : 'en';
  });

  useEffect(() => {
    window.localStorage.setItem('hermap-language', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <I18nContext.Provider value={{ lang, setLang, t: translations[lang] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
