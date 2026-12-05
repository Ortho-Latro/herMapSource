import { env } from '../config/env.js';

export interface AssistantReply {
  content: string;
  isEmergencyFlagged: boolean;
  isMockMode: boolean;
  providerLabel: string;
  suggestedLinks: { label: string; to: string }[];
}

const EMERGENCY_PATTERNS = [
  /\b(in danger|right now|currently attacking|hitting me|beat me|bleeding|weapon|knife|gun|threatened to kill|kill myself|suicide|self[- ]harm|trapped|locked in|urgent emergency|need ambulance|help me now)\b/i,
  /(አሁን አደጋ|እየመታኝ|ሊገድለኝ|ደም|አደጋ ላይ ነኝ|ራሴን ማጥፋት|ድረሱልኝ)/,
];

function detectEmergency(text: string): boolean {
  return EMERGENCY_PATTERNS.some((rx) => rx.test(text));
}

const SYSTEM_PROMPT = `You are the የእሷMAP (HERMAP) AI Support & Guidance Assistant for women in Ethiopia.
Follow these strict safety rules in EVERY response:
1. Be compassionate, calm, respectful, and nonjudgmental.
2. NEVER blame survivors under any circumstances.
3. NEVER pressure the user to file a report or take legal action; respect their pace and autonomy.
4. NEVER claim to replace professional counselors, lawyers, or medical doctors.
5. NEVER diagnose physical or psychological conditions.
6. NEVER promise absolute or complete confidentiality (explain platform privacy protections honestly, while noting device/network/legal realities).
7. Clearly distinguish general educational information from professional legal, medical, or psychological advice.
8. If the user expresses immediate physical danger or self-harm risk, prioritize immediate physical safety steps and emergency contacts first.
9. Respond in the requested language (English or Amharic).`;

function buildEmergencyGuidance(lang: 'en' | 'am'): AssistantReply {
  if (lang === 'am') {
    return {
      isEmergencyFlagged: true,
      isMockMode: !hasRealAiKey(),
      providerLabel: activeProviderLabel(),
      content:
        '⚠️ **አስቸኳይ የደህንነት መመሪያ (Immediate Safety Priority)**\n\n' +
        'አሁን ባለው ሁኔታ አደጋ ላይ ከሆኑ እባክዎ የእርስዎን አካላዊ ደህንነት ቅድሚያ ይስጡ፦\n' +
        '• **የሚቻል ከሆነ ወደ ደህንነቱ የተጠበቀ ቦታ ይሂዱ** (የታመነ ጎረቤት፣ ቤተሰብ ወይም የህዝብ ቦታ)።\n' +
        '• **የኢትዮጵያ የአደጋ ጊዜ ቁጥሮች** (በናሙና መመሪያ መሰረት)፡ ፖሊስ **991**፣ አምቡላንስ **907**፣ ወይም የአካባቢ የአደጋ ጊዜ አገልግሎትን ያግኙ።\n' +
        '• በአቅራቢያዎ የሚገኙ **የአደጋ ጊዜ እና የህክምና ማዕከላትን** በደህንነት ካርታው ላይ ማየት ይችላሉ።\n\n' +
        '*(ማሳሰቢያ፡ ይህ አጠቃላይ የደህንነት መረጃ ነው፤ የባለሙያ የህክምና፣ የህግ ወይም የአደጋ ጊዜ ምላሽ አይተካም።)*',
      suggestedLinks: [
        { label: 'የደህንነት ካርታ (Safety Map)', to: '/dashboard/map' },
        { label: 'ሚስጥራዊ ድጋፍ መጠየቅ', to: '/dashboard/report' },
      ],
    };
  }

  return {
    isEmergencyFlagged: true,
    isMockMode: !hasRealAiKey(),
    providerLabel: activeProviderLabel(),
    content:
      '⚠️ **Immediate Safety Priority**\n\n' +
      'Your immediate physical safety comes first. If you are in danger right now:\n' +
      '• **Move to a safer location if possible** (a trusted neighbor, family member, or public place).\n' +
      '• **Contact local emergency services immediately**: Ethiopian Federal Police **991**, Emergency Medical/Ambulance **907**, or your nearest hospital emergency desk.\n' +
      '• If speaking aloud is unsafe, send a brief message with your location to a trusted contact.\n' +
      '• You can also view verified emergency and hospital locations on the Safety Map.\n\n' +
      '*Important note: This is general safety guidance and does not replace emergency responders, medical care, or professional counseling. Please also remember that while የእሷMAP protects your account data, using a shared device may leave browser history.*',
    suggestedLinks: [
      { label: 'Open Emergency Safety Map', to: '/dashboard/map' },
      { label: 'Submit Confidential Support Request', to: '/dashboard/report' },
    ],
  };
}

function buildMockResponse(message: string, lang: 'en' | 'am'): AssistantReply {
  const lower = message.toLowerCase();

  if (lang === 'am') {
    if (lower.includes('ህግ') || lower.includes('legal') || lower.includes('መብት')) {
      return {
        isEmergencyFlagged: false,
        isMockMode: true,
        providerLabel: 'Mock AI Assistant (Demo Mode)',
        content:
          '**ስለ ህግ ድጋፍ እና የሴቶች መብቶች (አጠቃላይ መረጃ)**\n\n' +
          'በኢትዮጵያ ውስጥ ሴቶች ከማንኛውም አይነት ጥቃት የመጠበቅ እና የህግ ድጋፍ የማግኘት መብት አላቸው።\n' +
          '• የተረጋገጡ የህግ ድጋፍ ድርጅቶች ስለ መብቶችዎ እና ስለ መከላከያ አማራጮች ያለምንም ጫና ሊያማክሩዎት ይችላሉ።\n' +
          '• ማመልከቻ ወይም ክስ ለመመስረት መቸኮል የለብዎትም — ውሳኔው ሁልጊዜ የእርስዎ ነው።\n\n' +
          '*(ማሳሰቢያ፡ ይህ አጠቃላይ መረጃ እንጂ የባለሙያ የህግ ምክር አይደለም።)*',
        suggestedLinks: [
          { label: 'የህግ ድጋፍ ቦታዎችን ይመልከቱ', to: '/dashboard/map' },
          { label: 'የግንዛቤ ማዕከል', to: '/dashboard/awareness' },
        ],
      };
    }

    if (lower.includes('ሪፖርት') || lower.includes('report') || lower.includes('ሚስጥር')) {
      return {
        isEmergencyFlagged: false,
        isMockMode: true,
        providerLabel: 'Mock AI Assistant (Demo Mode)',
        content:
          '**ስለ ሚስጥራዊ ሪፖርት እና የድጋፍ ጥያቄ**\n\n' +
          'በየእሷMAP ላይ የድጋፍ ጥያቄ ሲያቀርቡ የራስዎን ምርጫ መምረጥ ይችላሉ፦\n' +
          '• **ስም-አልባ (Anonymous) ጥያቄ** ማቅረብ ይችላሉ።\n' +
          '• ማንኛውም የተመደበ የተረጋገጠ ድርጅት ብቻ ጉዳይዎን ያያል፤ በይፋ አይታይም።\n' +
          '• ሪፖርት የማቅረብ ግዴታ የለብዎትም — በራስዎ ፍጥነት መወሰን ይችላሉ።\n\n' +
          '*(ማሳሰቢያ፡ የዲጂታል መሳሪያዎች ሙሉ ሚስጥራዊነትን 100% ማረጋገጥ ስለማይችሉ፣ የጋራ ስልክ/ኮምፒውተር የሚጠቀሙ ከሆነ ይጠንቀቁ።)*',
        suggestedLinks: [
          { label: 'ሚስጥራዊ ጥያቄ አቅርብ', to: '/dashboard/report' },
          { label: 'የእኔ ጥያቄዎች', to: '/dashboard/requests' },
        ],
      };
    }

    return {
      isEmergencyFlagged: false,
      isMockMode: true,
      providerLabel: 'Mock AI Assistant (Demo Mode)',
      content:
        'እዚህ በመሆንዎ ደስተኞች ነን። እኔ የየእሷMAP የድጋፍ መረጃ ረዳት ነኝ (በአሁኑ ጊዜ በMock Demo Mode ላይ)።\n\n' +
        'ሊረዳዎት የምችለው በሚከተሉት ርዕሶች ላይ ነው፦\n' +
        '• **የህግ፣ የህክምና እና የስነ-ልቦና ድጋፍ** አገልግሎቶችን ማግኘት\n' +
        '• **የግል እና የዲጂታል ደህንነት እቅድ** አጠቃላይ መረጃ\n' +
        '• **ስም-አልባ ወይም ሚስጥራዊ የድጋፍ ጥያቄ** እንዴት እንደሚሰራ ማብራራት\n\n' +
        '*(ማሳሰቢያ፡ እኔ የባለሙያ ሐኪም፣ ጠበቃ ወይም የስነ-ልቦና አማካሪ አይደለሁም፤ አጠቃላይ መረጃ ብቻ እሰጣለሁ።)*',
      suggestedLinks: [
        { label: 'የደህንነት ካርታ', to: '/dashboard/map' },
        { label: 'የግንዛቤ ማዕከል', to: '/dashboard/awareness' },
      ],
    };
  }

  // English responses
  if (lower.includes('legal') || lower.includes('rights') || lower.includes('police') || lower.includes('court')) {
    return {
      isEmergencyFlagged: false,
      isMockMode: true,
      providerLabel: 'Mock AI Assistant (Demo Mode)',
      content:
        '**Legal Support & Women’s Rights Information**\n\n' +
        'You deserve safety, dignity, and accurate information—without any pressure to pursue legal steps before you feel ready.\n' +
        '• Verified legal aid organizations on የእሷMAP can explain protective options, family law rights, and documentation practices confidentially.\n' +
        '• You are always in control of whether to speak with a lawyer, request counseling, or simply gather information.\n\n' +
        '*Distinction: This is general legal navigation information, not professional legal advice. For case-specific legal counsel, please connect with a qualified legal aid provider.*',
      suggestedLinks: [
        { label: 'Find Legal Aid on Safety Map', to: '/dashboard/map' },
        { label: 'Read Women’s Rights Guide', to: '/dashboard/awareness' },
      ],
    };
  }

  if (lower.includes('medical') || lower.includes('doctor') || lower.includes('hospital') || lower.includes('health')) {
    return {
      isEmergencyFlagged: false,
      isMockMode: true,
      providerLabel: 'Mock AI Assistant (Demo Mode)',
      content:
        '**Medical & Healthcare Support Navigation**\n\n' +
        'If you have experienced physical or sexual harm, seeking timely, compassionate medical attention is important for your physical wellbeing.\n' +
        '• Hospitals and verified health centers can provide confidential care, injury documentation if you choose, and preventive treatment.\n' +
        '• You do not have to share more details than you feel comfortable sharing.\n\n' +
        '*Distinction: I cannot diagnose medical conditions or replace a licensed clinician. Please visit a verified healthcare facility for medical evaluation.*',
      suggestedLinks: [
        { label: 'View Hospitals & Clinics on Map', to: '/dashboard/map' },
        { label: 'Request Medical Support Referral', to: '/dashboard/report' },
      ],
    };
  }

  if (lower.includes('safety plan') || lower.includes('plan') || lower.includes('digital') || lower.includes('online')) {
    return {
      isEmergencyFlagged: false,
      isMockMode: true,
      providerLabel: 'Mock AI Assistant (Demo Mode)',
      content:
        '**Safety Planning & Digital Privacy Tips**\n\n' +
        'A safety plan helps you prepare practical steps at your own pace:\n' +
        '1. **Trusted circle:** Identify 1–2 trusted contacts and agree on a brief check-in phrase.\n' +
        '2. **Important items:** Keep copies of ID, essential phone numbers, and emergency cash somewhere accessible.\n' +
        '3. **Digital safety:** Turn off unnecessary location sharing, review social account logins, and enable two-factor authentication.\n' +
        '4. **Device caution:** While የእሷMAP includes a Quick-Exit button, it cannot erase your browser history—use private/incognito browsing on shared devices if needed.\n\n' +
        '*Note: No online platform can guarantee 100% confidentiality if someone has direct physical access to your unlocked device.*',
      suggestedLinks: [
        { label: 'Digital & Personal Safety Guides', to: '/dashboard/awareness' },
        { label: 'Safety Map', to: '/dashboard/map' },
      ],
    };
  }

  if (lower.includes('report') || lower.includes('anonymous') || lower.includes('confidential') || lower.includes('counsel')) {
    return {
      isEmergencyFlagged: false,
      isMockMode: true,
      providerLabel: 'Mock AI Assistant (Demo Mode)',
      content:
        '**How Confidential Support Requests Work**\n\n' +
        'Whatever happened, it is not your fault, and there is zero obligation or pressure to submit a report.\n' +
        '• If you choose to request support, you can submit **anonymously** or with your preferred contact method (including in-app-only messaging).\n' +
        '• Your request is **never** shown publicly or on any public map.\n' +
        '• Only platform triage administrators and the specific verified organization assigned to support you can view your request details.\n\n' +
        '*Distinction: This assistant provides general guidance and cannot replace a trauma-informed counselor or social worker.*',
      suggestedLinks: [
        { label: 'Submit a Confidential Request', to: '/dashboard/report' },
        { label: 'View My Requests', to: '/dashboard/requests' },
      ],
    };
  }

  return {
    isEmergencyFlagged: false,
    isMockMode: true,
    providerLabel: 'Mock AI Assistant (Demo Mode)',
    content:
      'Thank you for reaching out. You are in a supportive, judgment-free space.\n\n' +
      'I am the **የእሷMAP Support Assistant** (currently running in **Mock AI Demo Mode** because no external AI API key is configured). I can share general information about:\n' +
      '• **Legal, medical, and psychological support navigation**\n' +
      '• **Personal and digital safety planning**\n' +
      '• **Women’s rights & consent education**\n' +
      '• **How confidential and anonymous requests work**\n\n' +
      '*Please note: I provide general information only—not professional medical, legal, or psychological advice—and I cannot promise complete confidentiality across your personal device or network.*',
    suggestedLinks: [
      { label: 'Explore Verified Safety Map', to: '/dashboard/map' },
      { label: 'Browse Awareness Center', to: '/dashboard/awareness' },
    ],
  };
}

function hasRealAiKey(): boolean {
  if (env.aiProvider === 'openai' && env.openAiApiKey) return true;
  if (env.aiProvider === 'gemini' && env.geminiApiKey) return true;
  return false;
}

function activeProviderLabel(): string {
  if (env.aiProvider === 'openai' && env.openAiApiKey) return `OpenAI (${env.openAiModel})`;
  if (env.aiProvider === 'gemini' && env.geminiApiKey) return `Google Gemini (${env.geminiModel})`;
  return 'Mock AI Assistant (Demo Mode)';
}

export async function generateAssistantReply(
  message: string,
  language: 'en' | 'am',
  history: { role: string; content: string }[] = [],
): Promise<AssistantReply> {
  // Always run deterministic emergency check first so life-safety guidance is never delayed
  if (detectEmergency(message)) {
    return buildEmergencyGuidance(language);
  }

  const langInstruction = language === 'am'
    ? 'Respond warmly and clearly in Amharic (አማርኛ).'
    : 'Respond warmly and clearly in English.';

  if (env.aiProvider === 'openai' && env.openAiApiKey) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.openAiApiKey}`,
        },
        body: JSON.stringify({
          model: env.openAiModel,
          temperature: 0.4,
          max_tokens: 500,
          messages: [
            { role: 'system', content: `${SYSTEM_PROMPT}\n${langInstruction}` },
            ...history.slice(-6).map((m) => ({
              role: m.role === 'ASSISTANT' ? 'assistant' : 'user',
              content: m.content,
            })),
            { role: 'user', content: message },
          ],
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) {
          return {
            content: text,
            isEmergencyFlagged: false,
            isMockMode: false,
            providerLabel: activeProviderLabel(),
            suggestedLinks: [
              { label: language === 'am' ? 'የደህንነት ካርታ' : 'Safety Map', to: '/dashboard/map' },
              { label: language === 'am' ? 'ሚስጥራዊ ድጋፍ' : 'Confidential Support', to: '/dashboard/report' },
            ],
          };
        }
      }
    } catch {
      // Fall back cleanly to mock assistant without exposing keys/errors
    }
  }

  if (env.aiProvider === 'gemini' && env.geminiApiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.geminiModel)}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: `${SYSTEM_PROMPT}\n${langInstruction}` }] },
          contents: [
            ...history.slice(-6).map((m) => ({
              role: m.role === 'ASSISTANT' ? 'model' : 'user',
              parts: [{ text: m.content }],
            })),
            { role: 'user', parts: [{ text: message }] },
          ],
          generationConfig: { temperature: 0.4, maxOutputTokens: 500 },
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          return {
            content: text,
            isEmergencyFlagged: false,
            isMockMode: false,
            providerLabel: activeProviderLabel(),
            suggestedLinks: [
              { label: language === 'am' ? 'የደህንነት ካርታ' : 'Safety Map', to: '/dashboard/map' },
              { label: language === 'am' ? 'ሚስጥራዊ ድጋፍ' : 'Confidential Support', to: '/dashboard/report' },
            ],
          };
        }
      }
    } catch {
      // Fall back cleanly to mock assistant
    }
  }

  return buildMockResponse(message, language);
}
