/** Validate the path before handing it to either the browser or a server redirect. */
export function safeNextPath(value: unknown, fallback = "/dashboard") {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string" || raw.length > 512 || !raw.startsWith("/"))
    return fallback;
  if (raw.includes("://") || raw.includes("\\") || /[\p{Cc}]/u.test(raw))
    return fallback;
  const path = raw.split(/[?#]/, 1)[0];
  if (
    /^\/\/|%(?:25|2f|5c|2e|0[0-9a-f]|1[0-9a-f]|7f)|(?:^|\/)\.{1,2}(?:\/|$)/i.test(
      path,
    )
  )
    return fallback;
  if (/^\/login(?:\/|$)/i.test(path)) return fallback;
  return raw;
}
