/**
 * Pre-flight PII Scrubber for external AI providers.
 * Ensures student, parent, and staff PII never leaves Orbitus to third-party LLMs.
 */

const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const PHONE_RE = /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b|\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g;
const AADHAAR_RE = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g;
const PAN_RE = /\b[A-Z]{5}\d{4}[A-Z]\b/g;
const UPI_RE = /\b[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}\b/g;
const SCHOOL_ID_RE = /\b(?:SCH|ADM|EMP|STU|ROLL)[-_]?\d{3,10}\b/gi;

export function scrubPII(input: string): string {
  if (!input) return input;
  return input
    .replace(EMAIL_RE, "[EMAIL_REDACTED]")
    .replace(UPI_RE, "[UPI_REDACTED]")
    .replace(AADHAAR_RE, "[ID_REDACTED]")
    .replace(PAN_RE, "[PAN_REDACTED]")
    .replace(PHONE_RE, "[PHONE_REDACTED]")
    .replace(SCHOOL_ID_RE, "[SCHOOL_ID_REDACTED]");
}

export function scrubMessagesPII<T extends { role?: string; content?: string }>(
  messages: T[]
): T[] {
  return messages.map((msg) =>
    typeof msg?.content === "string"
      ? { ...msg, content: scrubPII(msg.content) }
      : msg
  );
}
