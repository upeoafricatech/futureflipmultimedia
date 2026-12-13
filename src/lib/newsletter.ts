const EMAIL =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

export function normalizeEmail(raw: unknown) {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (email.length < 6 || email.length > 320 || !EMAIL.test(email)) return null;
  return email;
}

export function csvCell(value: string) {
  if (/^[=+@-]/.test(value)) value = "'" + value;
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export const sources: Record<string, string> = {
  footer: "Footer",
  contact: "Contact",
  partnership: "Partnership",
  account: "Member account",
  console: "Console",
  checkout: "Checkout",
};
export function filters(q: unknown, source: unknown) {
  const term =
    typeof q === "string"
      ? q
          .trim()
          .slice(0, 254)
          .replace(/[%_]/g, (c) => "\\" + c)
      : "";
  return {
    term,
    origin:
      typeof source === "string" && Object.hasOwn(sources, source)
        ? source
        : "",
  };
}
