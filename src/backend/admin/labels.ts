import type { LeadIntent, LeadService, LeadStatus, PreferredTime } from "@/backend/db/supabase/types";

export type AdminLang = "en" | "hi";

export const ADMIN_STATUS_COLORS: Record<LeadStatus, string> = {
  new: "bg-gold-light/50 text-navy border-gold/50",
  contacted: "bg-slate-100 text-slate-700 border-slate-300",
  in_progress: "bg-navy/10 text-navy border-navy/30",
  converted: "bg-green-light text-green border-green/35",
  closed: "bg-gray-100 text-gray-600 border-gray-300",
};

export const ADMIN_LABELS = {
  en: {
    brand: "Money Maharaj Admin",
    nav: {
      overview: "Overview",
      leads: "Leads",
      analytics: "Analytics",
      staff: "Staff",
      audit: "Audit Log",
      signOut: "Sign Out",
    },
    statuses: {
      new: "New",
      contacted: "Contacted",
      in_progress: "In Progress",
      converted: "Converted",
      closed: "Closed",
    } satisfies Record<LeadStatus, string>,
    intents: {
      know_more: "Know more",
      ready_to_start: "Ready to start",
      call_back: "Call me back",
    } satisfies Record<LeadIntent, string>,
    times: {
      morning: "Morning",
      afternoon: "Afternoon",
      evening: "Evening",
    } satisfies Record<PreferredTime, string>,
    services: {
      "share-market": "Share Market",
      "mutual-funds": "Mutual Funds & SIP",
      "gold-silver": "Gold & Silver",
      "health-insurance": "Health Insurance",
      "life-insurance": "Life Insurance",
      "general-insurance": "General Insurance",
      "csc-services": "CSC Services",
      "sahara-refund": "Sahara Refund Help",
      other: "Expert Support",
    } satisfies Record<LeadService, string>,
  },
  hi: {
    brand: "मनी महाराज एडमिन",
    nav: {
      overview: "सारांश",
      leads: "लीड्स",
      analytics: "एनालिटिक्स",
      staff: "स्टाफ़",
      audit: "ऑडिट लॉग",
      signOut: "साइन आउट",
    },
    statuses: {
      new: "नया",
      contacted: "संपर्क किया",
      in_progress: "प्रक्रिया में",
      converted: "सफल",
      closed: "बंद",
    } satisfies Record<LeadStatus, string>,
    intents: {
      know_more: "जानकारी चाहिए",
      ready_to_start: "शुरू करने के लिए तैयार",
      call_back: "कॉल बैक",
    } satisfies Record<LeadIntent, string>,
    times: {
      morning: "सुबह",
      afternoon: "दोपहर",
      evening: "शाम",
    } satisfies Record<PreferredTime, string>,
    services: {
      "share-market": "शेयर बाज़ार",
      "mutual-funds": "म्यूचुअल फंड व SIP",
      "gold-silver": "सोना व चाँदी",
      "health-insurance": "स्वास्थ्य बीमा",
      "life-insurance": "जीवन बीमा",
      "general-insurance": "सामान्य बीमा",
      "csc-services": "CSC सेवाएँ",
      "sahara-refund": "सहारा रिफंड सहायता",
      other: "विशेषज्ञ सहायता",
    } satisfies Record<LeadService, string>,
  },
} as const;

export function isLeadOverdue(status: LeadStatus, createdAt: string, nowMs = Date.now()): boolean {
  if (status !== "new") return false;
  const createdMs = new Date(createdAt).getTime();
  return nowMs - createdMs > 2 * 60 * 60 * 1000;
}

export function getDaysAgoIso(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}
