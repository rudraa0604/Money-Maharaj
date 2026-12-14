import "server-only";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import path from "node:path";
import type {
  DatabaseAuditLog,
  DatabaseContact,
  DatabaseEvent,
  DatabaseLead,
  DatabaseLeadNote,
  DatabaseMessage,
} from "@/backend/db/supabase/types";

export interface LocalDbSchema {
  salt: string;
  nextEventId: number;
  nextAuditId: number;
  events: DatabaseEvent[];
  contacts: DatabaseContact[];
  leads: DatabaseLead[];
  lead_notes: DatabaseLeadNote[];
  messages: DatabaseMessage[];
  audit_log: DatabaseAuditLog[];
}

const DATA_DIR = path.join(process.cwd(), ".local-data");
const DB_FILE = path.join(DATA_DIR, "db.json");

function createEmptyDb(): LocalDbSchema {
  return {
    salt: randomBytes(24).toString("hex"),
    nextEventId: 1,
    nextAuditId: 1,
    events: [],
    contacts: [],
    leads: [],
    lead_notes: [],
    messages: [],
    audit_log: [],
  };
}

export function readLocalDb(): LocalDbSchema {
  try {
    if (!existsSync(DB_FILE)) {
      const fresh = createEmptyDb();
      writeLocalDb(fresh);
      return fresh;
    }
    const raw = readFileSync(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDbSchema>;
    return {
      ...createEmptyDb(),
      ...parsed,
      events: Array.isArray(parsed.events) ? parsed.events : [],
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
      leads: Array.isArray(parsed.leads) ? parsed.leads : [],
      lead_notes: Array.isArray(parsed.lead_notes) ? parsed.lead_notes : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      audit_log: Array.isArray(parsed.audit_log) ? parsed.audit_log : [],
    };
  } catch {
    const fresh = createEmptyDb();
    writeLocalDb(fresh);
    return fresh;
  }
}

export function writeLocalDb(db: LocalDbSchema): void {
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf8");
}

export function getLocalAnalyticsSalt(): string {
  const db = readLocalDb();
  return db.salt;
}

export function appendLocalEvent(input: {
  event_type: "page_view" | "whatsapp_click";
  path: string;
  service: string | null;
  locale: "hi" | "en";
  visitor_hash: string;
}): DatabaseEvent {
  const db = readLocalDb();
  const row: DatabaseEvent = {
    id: db.nextEventId++,
    event_type: input.event_type,
    path: input.path,
    service: input.service,
    locale: input.locale,
    visitor_hash: input.visitor_hash,
    created_at: new Date().toISOString(),
  };
  db.events.push(row);
  // Keep local dev file bounded to latest 10,000 events
  if (db.events.length > 10000) {
    db.events = db.events.slice(-10000);
  }
  writeLocalDb(db);
  return row;
}

export function appendLocalEnquiry(input: {
  waId: string;
  name: string;
  language: "hi" | "en";
  service: DatabaseLead["service"];
  cityFull: string;
  preferredTime: DatabaseLead["preferred_time"];
  note: string;
}): { contactId: string; leadId: string } {
  const db = readLocalDb();
  const nowIso = new Date().toISOString();

  let contact = db.contacts.find((c) => c.wa_id === input.waId);
  if (!contact) {
    contact = {
      id: `local-contact-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      wa_id: input.waId,
      name: input.name,
      language: input.language,
      consent_at: nowIso,
      opted_out: false,
      created_at: nowIso,
      last_message_at: nowIso,
    };
    db.contacts.push(contact);
  } else {
    contact.name = input.name;
    contact.language = input.language;
    contact.consent_at = contact.consent_at ?? nowIso;
    contact.last_message_at = nowIso;
  }

  const lead: DatabaseLead = {
    id: `local-lead-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    contact_id: contact.id,
    service: input.service,
    intent: "call_back",
    name: input.name,
    city: input.cityFull,
    preferred_time: input.preferredTime,
    note: input.note.slice(0, 500),
    status: "new",
    assigned_to: null,
    source: "web_enquiry",
    created_at: nowIso,
    updated_at: nowIso,
    first_contacted_at: null,
  };
  db.leads.push(lead);
  writeLocalDb(db);

  return { contactId: contact.id, leadId: lead.id };
}
