export type ProfileRole = "admin" | "staff";
export type LeadService =
  | "share-market"
  | "mutual-funds"
  | "gold-silver"
  | "health-insurance"
  | "life-insurance"
  | "general-insurance"
  | "csc-services"
  | "sahara-refund"
  | "other";
export type LeadIntent = "know_more" | "ready_to_start" | "call_back";
export type PreferredTime = "morning" | "afternoon" | "evening";
export type LeadStatus =
  | "new"
  | "contacted"
  | "in_progress"
  | "converted"
  | "closed";

export interface DatabaseProfile {
  id: string;
  full_name: string;
  role: ProfileRole;
  is_active: boolean;
  created_at: string;
}

export interface DatabaseContact {
  id: string;
  wa_id: string;
  name: string | null;
  language: "hi" | "en";
  consent_at: string | null;
  opted_out: boolean;
  created_at: string;
  last_message_at: string | null;
}

export interface DatabaseLead {
  id: string;
  contact_id: string;
  service: LeadService;
  intent: LeadIntent;
  name: string | null;
  city: string | null;
  preferred_time: PreferredTime | null;
  note: string | null;
  status: LeadStatus;
  assigned_to: string | null;
  source: string;
  created_at: string;
  updated_at: string;
  first_contacted_at: string | null;
}

export interface DatabaseLeadNote {
  id: string;
  lead_id: string;
  author: string;
  note: string;
  created_at: string;
}

export interface DatabaseMessage {
  id: string;
  contact_id: string;
  wa_message_id: string | null;
  direction: "in" | "out";
  msg_type: string;
  body: string | null;
  created_at: string;
}

export interface DatabaseBotSession {
  contact_id: string;
  state: string;
  data: Record<string, unknown>;
  invalid_count: number;
  updated_at: string;
}

export interface DatabaseEvent {
  id: number;
  event_type: "page_view" | "whatsapp_click";
  path: string;
  service: string | null;
  locale: "hi" | "en" | null;
  visitor_hash: string;
  created_at: string;
}

export interface DatabaseAuditLog {
  id: number;
  actor: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  meta: Record<string, unknown>;
  created_at: string;
}
