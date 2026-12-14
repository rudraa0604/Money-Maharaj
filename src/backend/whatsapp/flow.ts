import { siteConfig, type Locale } from "@/config/site";
import type { LeadIntent, LeadService, PreferredTime } from "@/backend/db/supabase/types";
import {
  BOT_IDS,
  SAFETY_LINE,
  SERVICE_ROW_PREFIX,
  getAskCityText,
  getAskConsentPrompt,
  getAskIntentPrompt,
  getAskNameText,
  getAskTimePrompt,
  getConsentDeclinedMessage,
  getDoneMessage,
  getInvalidRepeatNotice,
  getMainMenu,
  getMediaAckText,
  getOptOutMessage,
  getServiceInfoMessage,
  getWelcomePrompt,
  type BotButton,
  type BotListRow,
} from "./messages";
import { redactSensitiveText } from "./redact";

export type BotState =
  | "start"
  | "language"
  | "menu"
  | "service_info"
  | "ask_name"
  | "ask_city"
  | "ask_time"
  | "ask_intent"
  | "ask_consent"
  | "done";

export interface BotSessionData {
  service?: LeadService;
  name?: string;
  city?: string;
  preferredTime?: PreferredTime;
  intent?: LeadIntent;
}

export type OutgoingBotReply =
  | { type: "text"; text: string }
  | { type: "buttons"; text: string; buttons: BotButton[] }
  | {
      type: "list";
      body: string;
      buttonText: string;
      sectionTitle: string;
      rows: BotListRow[];
    };

export interface BotInput {
  state: BotState;
  data: BotSessionData;
  invalidCount: number;
  language: Locale;
  optedOut: boolean;
  sessionUpdatedAt: Date;
  now?: Date;
  msgType: "text" | "interactive" | "image" | "audio" | "document";
  text?: string;
  interactiveId?: string;
}

export interface BotOutput {
  nextState: BotState;
  nextData: BotSessionData;
  nextInvalidCount: number;
  nextLanguage: Locale;
  nextOptedOut: boolean;
  replies: OutgoingBotReply[];
  ignored: boolean;
  hadSensitiveData: boolean;
  redactedText: string;
  addMediaNote: boolean;
  saveLead?: {
    service: LeadService;
    name: string;
    city: string;
    preferredTime: PreferredTime;
    intent: LeadIntent;
  };
}

const SESSION_TIMEOUT_MS = 24 * 60 * 60 * 1000;

const VALID_SERVICES: readonly LeadService[] = [
  "share-market",
  "mutual-funds",
  "gold-silver",
  "health-insurance",
  "life-insurance",
  "general-insurance",
  "csc-services",
  "sahara-refund",
];

export function isWithinWorkingHoursIst(now: Date = new Date()): boolean {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: siteConfig.workingHours.timezone,
    weekday: "short",
    hour: "numeric",
    hour12: false,
  });
  const parts = formatter.formatToParts(now);
  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const dayMap: Record<string, number> = {
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
    Sun: 0,
  };
  const dayNum = dayMap[weekday] ?? 0;
  return (
    siteConfig.workingHours.days.includes(dayNum) &&
    hour >= siteConfig.workingHours.startHourIst &&
    hour < siteConfig.workingHours.endHourIst
  );
}

function replyForMenu(locale: Locale): OutgoingBotReply {
  const menu = getMainMenu(locale);
  return {
    type: "list",
    body: menu.body,
    buttonText: menu.buttonText,
    sectionTitle: menu.sectionTitle,
    rows: menu.rows,
  };
}

function promptForState(
  state: BotState,
  locale: Locale,
  data: BotSessionData
): OutgoingBotReply {
  switch (state) {
    case "start":
    case "language":
      return { type: "buttons", ...getWelcomePrompt() };
    case "menu":
    case "done":
      return replyForMenu(locale);
    case "service_info":
      return {
        type: "buttons",
        ...getServiceInfoMessage(locale, data.service ?? "other"),
      };
    case "ask_name":
      return { type: "text", text: getAskNameText(locale) };
    case "ask_city":
      return { type: "text", text: getAskCityText(locale) };
    case "ask_time":
      return { type: "buttons", ...getAskTimePrompt(locale) };
    case "ask_intent":
      return { type: "buttons", ...getAskIntentPrompt(locale) };
    case "ask_consent":
      return { type: "buttons", ...getAskConsentPrompt(locale) };
  }
}

export function processBotEvent(input: BotInput): BotOutput {
  const now = input.now ?? new Date();
  const rawText = (input.text ?? "").trim();
  const { redacted, hadSensitiveData } = redactSensitiveText(rawText);
  const normalized = redacted.trim().toLowerCase();
  const interactiveId = (input.interactiveId ?? "").trim();

  // Reset expired sessions (>24h idle)
  const expired =
    now.getTime() - input.sessionUpdatedAt.getTime() > SESSION_TIMEOUT_MS;
  const state: BotState = expired ? "start" : input.state;
  const data: BotSessionData = expired ? {} : { ...input.data };
  const invalidCount = expired ? 0 : input.invalidCount;
  let language: Locale = input.language;

  // Opt-out gate: ignore everything until customer writes "start"
  if (input.optedOut) {
    if (normalized === "start") {
      return {
        nextState: "language",
        nextData: {},
        nextInvalidCount: 0,
        nextLanguage: language,
        nextOptedOut: false,
        replies: [{ type: "buttons", ...getWelcomePrompt() }],
        ignored: false,
        hadSensitiveData,
        redactedText: redacted,
        addMediaNote: false,
      };
    }

    return {
      nextState: state,
      nextData: data,
      nextInvalidCount: invalidCount,
      nextLanguage: language,
      nextOptedOut: true,
      replies: [],
      ignored: true,
      hadSensitiveData,
      redactedText: redacted,
      addMediaNote: false,
    };
  }

  // Handle voice, image, document gracefully
  if (
    input.msgType === "image" ||
    input.msgType === "audio" ||
    input.msgType === "document"
  ) {
    return {
      nextState: state,
      nextData: data,
      nextInvalidCount: invalidCount,
      nextLanguage: language,
      nextOptedOut: false,
      replies: [{ type: "text", text: getMediaAckText(language) }],
      ignored: false,
      hadSensitiveData: false,
      redactedText: `[${input.msgType}]`,
      addMediaNote: true,
    };
  }

  // Global STOP command
  if (normalized === "stop" || normalized === "बंद") {
    return {
      nextState: "start",
      nextData: {},
      nextInvalidCount: 0,
      nextLanguage: language,
      nextOptedOut: true,
      replies: [{ type: "text", text: getOptOutMessage(language) }],
      ignored: false,
      hadSensitiveData,
      redactedText: redacted,
      addMediaNote: false,
    };
  }

  // Global language commands
  if (
    interactiveId === BOT_IDS.LANG_HI ||
    normalized === "hindi" ||
    normalized === "हिंदी" ||
    normalized === "हिन्दी"
  ) {
    language = "hi";
    return {
      nextState: "menu",
      nextData: data,
      nextInvalidCount: 0,
      nextLanguage: "hi",
      nextOptedOut: false,
      replies: [replyForMenu("hi")],
      ignored: false,
      hadSensitiveData,
      redactedText: redacted,
      addMediaNote: false,
    };
  }

  if (interactiveId === BOT_IDS.LANG_EN || normalized === "english") {
    language = "en";
    return {
      nextState: "menu",
      nextData: data,
      nextInvalidCount: 0,
      nextLanguage: "en",
      nextOptedOut: false,
      replies: [replyForMenu("en")],
      ignored: false,
      hadSensitiveData,
      redactedText: redacted,
      addMediaNote: false,
    };
  }

  // Global MENU command
  if (
    interactiveId === BOT_IDS.MAIN_MENU ||
    normalized === "menu" ||
    normalized === "मेनू"
  ) {
    return {
      nextState: "menu",
      nextData: {},
      nextInvalidCount: 0,
      nextLanguage: language,
      nextOptedOut: false,
      replies: [replyForMenu(language)],
      ignored: false,
      hadSensitiveData,
      redactedText: redacted,
      addMediaNote: false,
    };
  }

  // Global EXPERT command
  if (
    interactiveId === BOT_IDS.MENU_EXPERT ||
    interactiveId === BOT_IDS.TALK_EXPERT ||
    normalized === "expert" ||
    normalized === "agent" ||
    normalized === "एजेंट"
  ) {
    const nextData: BotSessionData = {
      service: data.service ?? "other",
    };
    return {
      nextState: "ask_name",
      nextData,
      nextInvalidCount: 0,
      nextLanguage: language,
      nextOptedOut: false,
      replies: [{ type: "text", text: getAskNameText(language) }],
      ignored: false,
      hadSensitiveData,
      redactedText: redacted,
      addMediaNote: false,
    };
  }

  if (interactiveId === BOT_IDS.MENU_LANG) {
    return {
      nextState: "language",
      nextData: data,
      nextInvalidCount: 0,
      nextLanguage: language,
      nextOptedOut: false,
      replies: [{ type: "buttons", ...getWelcomePrompt() }],
      ignored: false,
      hadSensitiveData,
      redactedText: redacted,
      addMediaNote: false,
    };
  }

  // Never store PAN/Aadhaar/card/OTP values in flow fields
  if (hadSensitiveData) {
    return {
      nextState: state,
      nextData: data,
      nextInvalidCount: invalidCount,
      nextLanguage: language,
      nextOptedOut: false,
      replies: [
        { type: "text", text: SAFETY_LINE[language] },
        promptForState(state, language, data),
      ],
      ignored: false,
      hadSensitiveData: true,
      redactedText: redacted,
      addMediaNote: false,
    };
  }

  // First contact / reset state -> welcome with language choice
  if (state === "start") {
    return {
      nextState: "language",
      nextData: {},
      nextInvalidCount: 0,
      nextLanguage: language,
      nextOptedOut: false,
      replies: [{ type: "buttons", ...getWelcomePrompt() }],
      ignored: false,
      hadSensitiveData: false,
      redactedText: redacted,
      addMediaNote: false,
    };
  }

  const handleInvalid = (): BotOutput => {
    const nextCount = invalidCount + 1;
    if (nextCount >= 3) {
      return {
        nextState: "menu",
        nextData: {},
        nextInvalidCount: 0,
        nextLanguage: language,
        nextOptedOut: false,
        replies: [replyForMenu(language)],
        ignored: false,
        hadSensitiveData: false,
        redactedText: redacted,
        addMediaNote: false,
      };
    }

    return {
      nextState: state,
      nextData: data,
      nextInvalidCount: nextCount,
      nextLanguage: language,
      nextOptedOut: false,
      replies: [
        { type: "text", text: getInvalidRepeatNotice(language) },
        promptForState(state, language, data),
      ],
      ignored: false,
      hadSensitiveData: false,
      redactedText: redacted,
      addMediaNote: false,
    };
  };

  if (state === "language") {
    // Allow "1" / "2" numeric fallback too
    if (normalized === "1") {
      return {
        nextState: "menu",
        nextData: {},
        nextInvalidCount: 0,
        nextLanguage: "hi",
        nextOptedOut: false,
        replies: [replyForMenu("hi")],
        ignored: false,
        hadSensitiveData: false,
        redactedText: redacted,
        addMediaNote: false,
      };
    }
    if (normalized === "2") {
      return {
        nextState: "menu",
        nextData: {},
        nextInvalidCount: 0,
        nextLanguage: "en",
        nextOptedOut: false,
        replies: [replyForMenu("en")],
        ignored: false,
        hadSensitiveData: false,
        redactedText: redacted,
        addMediaNote: false,
      };
    }
    return handleInvalid();
  }

  if (state === "menu" || state === "done") {
    if (interactiveId.startsWith(SERVICE_ROW_PREFIX)) {
      const slug = interactiveId.slice(SERVICE_ROW_PREFIX.length) as LeadService;
      if (VALID_SERVICES.includes(slug)) {
        const nextData: BotSessionData = { service: slug };
        return {
          nextState: "service_info",
          nextData,
          nextInvalidCount: 0,
          nextLanguage: language,
          nextOptedOut: false,
          replies: [
            {
              type: "buttons",
              ...getServiceInfoMessage(language, slug),
            },
          ],
          ignored: false,
          hadSensitiveData: false,
          redactedText: redacted,
          addMediaNote: false,
        };
      }
    }
    return handleInvalid();
  }

  if (state === "service_info") {
    return handleInvalid();
  }

  if (state === "ask_name") {
    if (redacted.length >= 2 && redacted.length <= 80) {
      data.name = redacted;
      return {
        nextState: "ask_city",
        nextData: data,
        nextInvalidCount: 0,
        nextLanguage: language,
        nextOptedOut: false,
        replies: [{ type: "text", text: getAskCityText(language) }],
        ignored: false,
        hadSensitiveData: false,
        redactedText: redacted,
        addMediaNote: false,
      };
    }
    return handleInvalid();
  }

  if (state === "ask_city") {
    if (redacted.length >= 2 && redacted.length <= 80) {
      data.city = redacted;
      return {
        nextState: "ask_time",
        nextData: data,
        nextInvalidCount: 0,
        nextLanguage: language,
        nextOptedOut: false,
        replies: [{ type: "buttons", ...getAskTimePrompt(language) }],
        ignored: false,
        hadSensitiveData: false,
        redactedText: redacted,
        addMediaNote: false,
      };
    }
    return handleInvalid();
  }

  if (state === "ask_time") {
    let time: PreferredTime | undefined;
    if (interactiveId === BOT_IDS.TIME_MORNING || normalized.includes("morning") || normalized.includes("सुबह")) {
      time = "morning";
    } else if (
      interactiveId === BOT_IDS.TIME_AFTERNOON ||
      normalized.includes("afternoon") ||
      normalized.includes("दोपहर")
    ) {
      time = "afternoon";
    } else if (
      interactiveId === BOT_IDS.TIME_EVENING ||
      normalized.includes("evening") ||
      normalized.includes("शाम")
    ) {
      time = "evening";
    }

    if (time) {
      data.preferredTime = time;
      return {
        nextState: "ask_intent",
        nextData: data,
        nextInvalidCount: 0,
        nextLanguage: language,
        nextOptedOut: false,
        replies: [{ type: "buttons", ...getAskIntentPrompt(language) }],
        ignored: false,
        hadSensitiveData: false,
        redactedText: redacted,
        addMediaNote: false,
      };
    }
    return handleInvalid();
  }

  if (state === "ask_intent") {
    let intent: LeadIntent | undefined;
    if (interactiveId === BOT_IDS.INTENT_KNOW_MORE || normalized.includes("know")) {
      intent = "know_more";
    } else if (interactiveId === BOT_IDS.INTENT_READY || normalized.includes("ready")) {
      intent = "ready_to_start";
    } else if (interactiveId === BOT_IDS.INTENT_CALLBACK || normalized.includes("call")) {
      intent = "call_back";
    }

    if (intent) {
      data.intent = intent;
      return {
        nextState: "ask_consent",
        nextData: data,
        nextInvalidCount: 0,
        nextLanguage: language,
        nextOptedOut: false,
        replies: [{ type: "buttons", ...getAskConsentPrompt(language) }],
        ignored: false,
        hadSensitiveData: false,
        redactedText: redacted,
        addMediaNote: false,
      };
    }
    return handleInvalid();
  }

  if (state === "ask_consent") {
    if (
      interactiveId === BOT_IDS.CONSENT_YES ||
      normalized === "yes" ||
      normalized === "हाँ" ||
      normalized === "हां" ||
      normalized === "y"
    ) {
      const service = data.service ?? "other";
      const name = data.name ?? "Customer";
      const city = data.city ?? "Saidpur";
      const preferredTime = data.preferredTime ?? "morning";
      const intent = data.intent ?? "call_back";
      const withinHours = isWithinWorkingHoursIst(now);

      return {
        nextState: "done",
        nextData: data,
        nextInvalidCount: 0,
        nextLanguage: language,
        nextOptedOut: false,
        replies: [
          {
            type: "buttons",
            ...getDoneMessage({
              locale: language,
              name,
              city,
              service,
              preferredTime,
              intent,
              withinHours,
            }),
          },
        ],
        ignored: false,
        hadSensitiveData: false,
        redactedText: redacted,
        addMediaNote: false,
        saveLead: {
          service,
          name,
          city,
          preferredTime,
          intent,
        },
      };
    }

    if (
      interactiveId === BOT_IDS.CONSENT_NO ||
      normalized === "no" ||
      normalized === "नहीं" ||
      normalized === "n"
    ) {
      return {
        nextState: "done",
        nextData: {},
        nextInvalidCount: 0,
        nextLanguage: language,
        nextOptedOut: false,
        replies: [{ type: "buttons", ...getConsentDeclinedMessage(language) }],
        ignored: false,
        hadSensitiveData: false,
        redactedText: redacted,
        addMediaNote: false,
      };
    }

    return handleInvalid();
  }

  return handleInvalid();
}
