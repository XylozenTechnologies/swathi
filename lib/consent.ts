export type Consent = { necessary: true; analytics: boolean; marketing: boolean };
export const CONSENT_COOKIE = "keeper_cookie_consent";
export const CONSENT_EVENT = "keeper:open-cookie-settings";

export function readConsent(): Consent | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.split("; ").find((c) => c.startsWith(CONSENT_COOKIE + "="));
  if (!m) return null;
  try { return JSON.parse(decodeURIComponent(m.split("=")[1])); } catch { return null; }
}

export function writeConsent(c: Consent) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(c))}; Max-Age=${60 * 60 * 24 * 180}; Path=/; SameSite=Lax${secure}`;
}
