import type { Locale } from "@/config/site";
import type { LeadIntent, LeadService, PreferredTime } from "@/backend/db/supabase/types";

export interface BotButton {
  id: string;
  title: string;
}

export interface BotListRow {
  id: string;
  title: string;
  description?: string;
}

export const BOT_IDS = {
  LANG_HI: "lang_hi",
  LANG_EN: "lang_en",
  MENU_EXPERT: "menu_expert",
  MENU_LANG: "menu_lang",
  TALK_EXPERT: "action_talk_expert",
  MAIN_MENU: "action_main_menu",
  TIME_MORNING: "time_morning",
  TIME_AFTERNOON: "time_afternoon",
  TIME_EVENING: "time_evening",
  INTENT_KNOW_MORE: "intent_know_more",
  INTENT_READY: "intent_ready_to_start",
  INTENT_CALLBACK: "intent_call_back",
  CONSENT_YES: "consent_yes",
  CONSENT_NO: "consent_no",
} as const;

export const SERVICE_ROW_PREFIX = "svc_";

export const SAFETY_LINE: Record<Locale, string> = {
  hi: "सुरक्षा सूचना: कभी भी WhatsApp पर OTP, पासवर्ड, PIN, PAN, आधार या कार्ड विवरण साझा न करें। हमारी टीम इन्हें यहाँ कभी नहीं माँगती।",
  en: "Safety note: Never share OTP, password, PIN, PAN, Aadhaar, or card details on WhatsApp. Our team will never ask for them here.",
};

export const SERVICE_LABELS: Record<
  LeadService,
  { hi: string; en: string; infoHi: string; infoEn: string }
> = {
  "share-market": {
    hi: "शेयर बाज़ार",
    en: "Share Market",
    infoHi:
      "डीमैट खाता खोलने और शेयर बाज़ार ट्रेडिंग की प्रक्रिया समझने में हम सहायता करते हैं। कोई भी निवेश बाज़ार जोखिम के अधीन है; हम रिटर्न की गारंटी नहीं देते।",
    infoEn:
      "We help you open a demat account and understand share market trading setup. Equity investments carry market risk and returns are never guaranteed.",
  },
  "mutual-funds": {
    hi: "म्यूचुअल फंड और SIP",
    en: "Mutual Funds & SIP",
    infoHi:
      "आसानी से SIP और म्यूचुअल फंड खाता शुरू करने की प्रक्रिया में हम मदद करते हैं। म्यूचुअल फंड निवेश बाज़ार जोखिमों के अधीन हैं।",
    infoEn:
      "We help you start SIP and mutual fund onboarding in simple steps. Mutual fund investments are subject to market risks.",
  },
  "gold-silver": {
    hi: "सोना और चाँदी",
    en: "Gold & Silver",
    infoHi:
      "सोने और चाँदी में निवेश के सुरक्षित और पारदर्शी माध्यमों की प्रक्रिया समझने में हम सहायता करते हैं।",
    infoEn:
      "We guide you through transparent options and account steps for gold and silver investment.",
  },
  "health-insurance": {
    hi: "स्वास्थ्य बीमा",
    en: "Health Insurance",
    infoHi:
      "अस्पताल के बड़े खर्चों से परिवार को सुरक्षित रखने के लिए सही स्वास्थ्य बीमा शर्तों को समझने में हम मदद करते हैं। बीमा अनुरोध का विषय है।",
    infoEn:
      "We help you understand health insurance coverage, hospital networks, and policy terms for your family. Insurance is the subject matter of solicitation.",
  },
  "life-insurance": {
    hi: "जीवन बीमा",
    en: "Life Insurance",
    infoHi:
      "अपने परिवार को आर्थिक सुरक्षा देने के लिए जीवन बीमा विकल्पों और शर्तों को सरल भाषा में समझें। बीमा अनुरोध का विषय है।",
    infoEn:
      "Understand life protection options and policy rules in plain language to support your family's security. Insurance is the subject matter of solicitation.",
  },
  "general-insurance": {
    hi: "सामान्य बीमा",
    en: "General Insurance",
    infoHi:
      "गाड़ी, घर, दुकान और यात्रा बीमा की नई पॉलिसी या रिन्यूअल प्रक्रिया में पूरी सहायता पाएँ। बीमा अनुरोध का विषय है।",
    infoEn:
      "Get simple guidance for motor, home, shop, and travel insurance policies and renewals. Insurance is the subject matter of solicitation.",
  },
  "csc-services": {
    hi: "CSC सेवाएँ (A से Z)",
    en: "CSC Services (A-Z)",
    infoHi:
      "पैन कार्ड और सभी CSC जनसेवा कार्यों के लिए सही दस्तावेज़ सूची और प्रक्रिया मार्गदर्शन पाएँ।",
    infoEn:
      "Get clear guidance and document checklists for PAN card and all A-to-Z CSC services.",
  },
  "sahara-refund": {
    hi: "सहारा रिफंड सहायता",
    en: "Sahara Refund Help",
    infoHi:
      "आधिकारिक सरकारी CRCS-सहारा रिफंड पोर्टल पर सहारा रिफंड क्लेम फ़ॉर्म भरने में हम मदद करते हैं। सरकारी क्लेम मुफ़्त है। काम शुरू करने से पहले हमारी टीम इस चैट पर सेवा शुल्क बताती है।",
    infoEn:
      "We help you fill the claim form on the official government CRCS-Sahara Refund portal. The government claim is free. Our team will tell you our service charges on this chat before starting.",
  },
  other: {
    hi: "विशेषज्ञ सहायता",
    en: "Expert Support",
    infoHi:
      "हमारी टीम आपकी ज़रूरत सुनकर सही प्रक्रिया और मार्गदर्शन देगी।",
    infoEn: "Our team will understand your query and guide you clearly.",
  },
};

export function getWelcomePrompt(): {
  text: string;
  buttons: BotButton[];
} {
  return {
    text: "नमस्ते! Money Maharaj (मनी महाराज) में आपका स्वागत है।\nWelcome to Money Maharaj.\n\nकृपया अपनी भाषा चुनें / Please choose your language:",
    buttons: [
      { id: BOT_IDS.LANG_HI, title: "हिंदी" },
      { id: BOT_IDS.LANG_EN, title: "English" },
    ],
  };
}

export function getMainMenu(locale: Locale): {
  body: string;
  buttonText: string;
  sectionTitle: string;
  rows: BotListRow[];
} {
  const services: LeadService[] = [
    "share-market",
    "mutual-funds",
    "gold-silver",
    "health-insurance",
    "life-insurance",
    "general-insurance",
    "csc-services",
    "sahara-refund",
  ];

  const rows: BotListRow[] = services.map((slug) => ({
    id: `${SERVICE_ROW_PREFIX}${slug}`,
    title: SERVICE_LABELS[slug][locale].slice(0, 24),
  }));

  rows.push({
    id: BOT_IDS.MENU_EXPERT,
    title: locale === "hi" ? "विशेषज्ञ से बात करें" : "Talk to our expert",
  });
  rows.push({
    id: BOT_IDS.MENU_LANG,
    title: locale === "hi" ? "भाषा बदलें (English)" : "Change language",
  });

  return {
    body:
      locale === "hi"
        ? "नमस्ते! नीचे दी गई सूची से अपनी सेवा चुनें या किसी भी समय 'मेनू' या 'एजेंट' लिखें:"
        : "Hello! Please select a service from the menu below, or type 'menu' or 'expert' anytime:",
    buttonText: locale === "hi" ? "सेवाएँ देखें" : "Open Menu",
    sectionTitle: locale === "hi" ? "मनी महाराज सेवाएँ" : "Money Maharaj Services",
    rows,
  };
}

export function getServiceInfoMessage(
  locale: Locale,
  service: LeadService
): { text: string; buttons: BotButton[] } {
  const entry = SERVICE_LABELS[service];
  return {
    text: `${entry[locale]}\n\n${locale === "hi" ? entry.infoHi : entry.infoEn}`,
    buttons: [
      {
        id: BOT_IDS.TALK_EXPERT,
        title: locale === "hi" ? "विशेषज्ञ से बात करें" : "Talk to expert",
      },
      {
        id: BOT_IDS.MAIN_MENU,
        title: locale === "hi" ? "मेनू" : "Main menu",
      },
    ],
  };
}

export function getAskNameText(locale: Locale): string {
  return locale === "hi"
    ? "कृपया अपना पूरा नाम लिखें (या मुख्य मेनू के लिए 'मेनू' लिखें):"
    : "Please type your full name (or type 'menu' for the main menu):";
}

export function getAskCityText(locale: Locale): string {
  return locale === "hi"
    ? "धन्यवाद! कृपया अपने शहर या गाँव का नाम लिखें:"
    : "Thank you! Please type your city or village name:";
}

export function getAskTimePrompt(locale: Locale): {
  text: string;
  buttons: BotButton[];
} {
  return {
    text:
      locale === "hi"
        ? "हमारे विशेषज्ञ के कॉल करने का सबसे सही समय चुनें:"
        : "Please choose the best time for our expert to call you:",
    buttons: [
      {
        id: BOT_IDS.TIME_MORNING,
        title: locale === "hi" ? "सुबह (10-1)" : "Morning",
      },
      {
        id: BOT_IDS.TIME_AFTERNOON,
        title: locale === "hi" ? "दोपहर (1-4)" : "Afternoon",
      },
      {
        id: BOT_IDS.TIME_EVENING,
        title: locale === "hi" ? "शाम (4-7)" : "Evening",
      },
    ],
  };
}

export function getAskIntentPrompt(locale: Locale): {
  text: string;
  buttons: BotButton[];
} {
  return {
    text:
      locale === "hi"
        ? "आप आगे क्या चाहते हैं?"
        : "What would you like to do next?",
    buttons: [
      {
        id: BOT_IDS.INTENT_KNOW_MORE,
        title: locale === "hi" ? "और जानना है" : "Know more",
      },
      {
        id: BOT_IDS.INTENT_READY,
        title: locale === "hi" ? "शुरू करना है" : "Ready to start",
      },
      {
        id: BOT_IDS.INTENT_CALLBACK,
        title: locale === "hi" ? "कॉल बैक चाहिए" : "Call me back",
      },
    ],
  };
}

export function getAskConsentPrompt(locale: Locale): {
  text: string;
  buttons: BotButton[];
} {
  return {
    text:
      locale === "hi"
        ? "क्या हम आपकी यह जानकारी सुरक्षित रखकर इस नंबर पर आपसे संपर्क कर सकते हैं?"
        : "May we save these details and contact you on this number?",
    buttons: [
      { id: BOT_IDS.CONSENT_YES, title: locale === "hi" ? "हाँ (Yes)" : "Yes" },
      { id: BOT_IDS.CONSENT_NO, title: locale === "hi" ? "नहीं (No)" : "No" },
    ],
  };
}

export function getDoneMessage(params: {
  locale: Locale;
  name: string;
  city: string;
  service: LeadService;
  preferredTime: PreferredTime;
  intent: LeadIntent;
  withinHours: boolean;
}): { text: string; buttons: BotButton[] } {
  const { locale, name, city, service, preferredTime, intent, withinHours } =
    params;

  const timeLabels: Record<PreferredTime, { hi: string; en: string }> = {
    morning: { hi: "सुबह", en: "Morning" },
    afternoon: { hi: "दोपहर", en: "Afternoon" },
    evening: { hi: "शाम", en: "Evening" },
  };
  const intentLabels: Record<LeadIntent, { hi: string; en: string }> = {
    know_more: { hi: "जानकारी चाहिए", en: "Know more" },
    ready_to_start: { hi: "शुरू करने के लिए तैयार", en: "Ready to start" },
    call_back: { hi: "कॉल बैक अनुरोध", en: "Call me back" },
  };

  const serviceTitle = SERVICE_LABELS[service][locale];
  const hoursLine =
    locale === "hi"
      ? withinHours
        ? "हमारे विशेषज्ञ कार्य समय (सोम–शनि, सुबह 10 से शाम 7 बजे IST) में आपसे संपर्क करेंगे।"
        : "अभी कार्य समय समाप्त है। हमारे विशेषज्ञ अगले कार्य समय (सोम–शनि, सुबह 10 से शाम 7 बजे IST) में आपसे संपर्क करेंगे।"
      : withinHours
        ? "Our expert will contact you during working hours (Mon–Sat, 10:00 AM – 7:00 PM IST)."
        : "We are currently outside working hours. Our expert will contact you in the next working hours (Mon–Sat, 10:00 AM – 7:00 PM IST).";

  const summary =
    locale === "hi"
      ? `धन्यवाद ${name} जी! आपका अनुरोध दर्ज हो गया है:\n• सेवा: ${serviceTitle}\n• शहर/गाँव: ${city}\n• कॉल समय: ${timeLabels[preferredTime].hi}\n• अनुरोध: ${intentLabels[intent].hi}\n\n${hoursLine}\n\n${SAFETY_LINE.hi}`
      : `Thank you ${name}! Your request is noted:\n• Service: ${serviceTitle}\n• City/Village: ${city}\n• Call time: ${timeLabels[preferredTime].en}\n• Request: ${intentLabels[intent].en}\n\n${hoursLine}\n\n${SAFETY_LINE.en}`;

  return {
    text: summary,
    buttons: [
      {
        id: BOT_IDS.MAIN_MENU,
        title: locale === "hi" ? "मेनू" : "Main menu",
      },
    ],
  };
}

export function getConsentDeclinedMessage(locale: Locale): {
  text: string;
  buttons: BotButton[];
} {
  return {
    text:
      locale === "hi"
        ? "कोई बात नहीं! हमने आपका कोई लीड विवरण सेव नहीं किया है। जब चाहें 'मेनू' लिखकर सेवा देख सकते हैं।"
        : "No problem! We did not save your enquiry details. You can type 'menu' anytime to explore services.",
    buttons: [
      {
        id: BOT_IDS.MAIN_MENU,
        title: locale === "hi" ? "मेनू" : "Main menu",
      },
    ],
  };
}

export function getMediaAckText(locale: Locale): string {
  return locale === "hi"
    ? "कृपया अपना संदेश लिखकर भेजें। हमारे विशेषज्ञ आपसे कॉल पर भी बात करेंगे।"
    : "Please type your message. Our expert will also call you.";
}

export function getOptOutMessage(locale: Locale): string {
  return locale === "hi"
    ? "आपने संदेश सेवा बंद कर दी है। अब हम आपको कोई बॉट संदेश नहीं भेजेंगे। दोबारा शुरू करने के लिए 'start' लिखें।"
    : "You have opted out of automated messages. We will not message you again until you reply 'start'.";
}

export function getInvalidRepeatNotice(locale: Locale): string {
  return locale === "hi"
    ? "कृपया सही विकल्प चुनें या मान्य उत्तर लिखें।"
    : "Please choose one of the options or enter a valid reply.";
}
