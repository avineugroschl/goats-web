// The one place the site decides what counts as a phone number or an email
// address (added 2026-12-14). Server twin: validPhone / validEmail in
// functions/src/business.ts. Change both together.

// Broad on purpose: digits with the usual separators, an optional leading +
// and an optional extension. "(732) 555-1234", "732.555.1234",
// "+1 732 555 1234", "732-555-1234 ext 12". Words are refused.
export function validPhone(v: string): boolean {
  const m = /^\+?[\d\s().-]+?(?:\s*(?:ext\.?|x|#)\s*\d{1,6})?$/i.exec(v.trim());
  if (!m) return false;
  const main = v.trim().replace(/\s*(?:ext\.?|x|#)\s*\d{1,6}$/i, "");
  const n = main.replace(/\D/g, "").length;
  return n >= 10 && n <= 15;
}

// name@domain.tld, no spaces, one @, a 2+ letter ending.
export function validEmail(v: string): boolean {
  const s = v.trim();
  return s.length <= 254 && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(s);
}
