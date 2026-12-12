export const COOKIE_CONSENT_KEY = "ff-cookie-consent";
export const COOKIE_CONSENT_VERSION = "2026-12-12";
export const COOKIE_SETTINGS_EVENT = "ff-cookie-settings";

export type CookieChoices = {
  functional: boolean;
  analytics: boolean;
  personalisation: boolean;
  marketing: boolean;
};

export type CookieConsentRecord = CookieChoices & {
  version: string;
  updatedAt: string;
};

export const optionalCookieKeys = [
  "functional",
  "analytics",
  "personalisation",
  "marketing",
] as const satisfies readonly (keyof CookieChoices)[];

export function emptyChoices(): CookieChoices {
  return {
    functional: false,
    analytics: false,
    personalisation: false,
    marketing: false,
  };
}

export function allOptionalChoices(): CookieChoices {
  return {
    functional: true,
    analytics: true,
    personalisation: true,
    marketing: true,
  };
}

export function readCookieConsent(): CookieConsentRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CookieConsentRecord;
    if (parsed.version !== COOKIE_CONSENT_VERSION) return null;
    if (typeof parsed.functional !== "boolean") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeCookieConsent(choices: CookieChoices) {
  const record: CookieConsentRecord = {
    ...choices,
    version: COOKIE_CONSENT_VERSION,
    updatedAt: new Date().toISOString(),
  };
  window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(record));
  return record;
}
