export interface RedactionResult {
  redacted: string;
  hadSensitiveData: boolean;
}

// PAN format: 5 letters, 4 digits, 1 letter (e.g. ABCDE1234F)
const PAN_RE = /\b[A-Z]{5}[0-9]{4}[A-Z]\b/gi;

// Aadhaar format: 12 digits optionally grouped 4-4-4 with spaces or hyphens
const AADHAAR_RE = /\b[2-9][0-9]{3}[\s-]?[0-9]{4}[\s-]?[0-9]{4}\b/g;

// Payment card format: 13 to 19 digits with optional spaces or hyphens
const CARD_RE = /\b(?:\d[ -]?){13,19}\b/g;

// Sensitive credential keywords followed by numeric/alphanumeric codes
const CREDENTIAL_RE =
  /\b(otp|pin|cvv|password|passcode|mpin|ओटीपी|पिन|पासवर्ड)\s*[:=\-]?\s*([A-Za-z0-9@#*$!]{3,16})/gi;

/**
 * Strips PAN, Aadhaar, card numbers, and OTP/PIN/password tokens before
 * persisting chat messages or using user text in bot state.
 */
export function redactSensitiveText(input: string): RedactionResult {
  let hadSensitiveData = false;
  let output = input;

  output = output.replace(PAN_RE, () => {
    hadSensitiveData = true;
    return "[REDACTED-PAN]";
  });

  output = output.replace(CARD_RE, (match) => {
    const digitsOnly = match.replace(/\D/g, "");
    if (digitsOnly.length >= 13 && digitsOnly.length <= 19) {
      hadSensitiveData = true;
      return "[REDACTED-CARD]";
    }
    return match;
  });

  output = output.replace(AADHAAR_RE, (match) => {
    const digitsOnly = match.replace(/\D/g, "");
    if (digitsOnly.length === 12) {
      hadSensitiveData = true;
      return "[REDACTED-AADHAAR]";
    }
    return match;
  });

  output = output.replace(CREDENTIAL_RE, (_full, label: string) => {
    hadSensitiveData = true;
    return `${label}: [REDACTED]`;
  });

  return {
    redacted: output,
    hadSensitiveData,
  };
}
