/**
 * Single source of truth for Money Maharaj brand details, contact number,
 * address, placeholder registrations, and working hours.
 * Phone and WhatsApp numbers must ONLY live here.
 */
export const siteConfig = {
  brandName: "Money Maharaj",
  brandNameHi: "मनी महाराज",
  tagline: "Invest | Grow | Prosper",
  subTagline: "Smart Investment • Better Future",
  legalName: "Complete Capital Market Consultancy Services",
  address: {
    street: "Saidpur",
    district: "District Ghazipur",
    state: "Uttar Pradesh",
    postalCode: "233304",
    country: "IN",
    full: "Saidpur, District Ghazipur, Uttar Pradesh - 233304",
    fullHi: "सैदपुर, जिला गाज़ीपुर, उत्तर प्रदेश - 233304",
    mapUrl: "https://maps.app.goo.gl/ZvAvF7m3Kt49GWFb6",
  },
  contact: {
    phoneDisplay: "+91 75708 94518",
    whatsappDigits: "917570894518",
    whatsappChannelUrl: "https://whatsapp.com/channel/0029VbD2aImDeON7Frh4bb3H",
    email: "rudrapratapchaurasiya86@gmail.com",
  },
  registrations: {
    // TODO: replace with real number
    amfiArn: "ARN-XXXXX",
    // TODO: replace with real number
    sebiReg: "SEBI Reg. No.: XXXXXXXX",
    // TODO: replace with real number
    irdaiPosp: "IRDAI POSP Code: XXXXXXXX",
    // TODO: replace with real number
    cscVle: "CSC VLE ID: XXXXXXXX",
  },
  workingHours: {
    // TODO: confirm working hours with owner
    labelEn: "Mon – Sat, 10:00 AM – 7:00 PM IST",
    labelHi: "सोमवार – शनिवार, सुबह 10:00 – शाम 7:00 बजे (IST)",
    timezone: "Asia/Kolkata",
    // 1 = Mon ... 6 = Sat
    days: [1, 2, 3, 4, 5, 6] as readonly number[],
    startHourIst: 10,
    endHourIst: 19,
  },
  locales: ["en", "hi"] as const,
  defaultLocale: "en" as const,
} as const;

export type Locale = (typeof siteConfig.locales)[number];
