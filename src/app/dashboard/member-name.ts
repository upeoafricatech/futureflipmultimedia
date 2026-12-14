/** Use account metadata for display only, never for access decisions. */
export function memberName(
  profileName: string | null | undefined,
  metadata: unknown,
) {
  const fields =
    metadata && typeof metadata === "object"
      ? (metadata as Record<string, unknown>)
      : {};
  for (const value of [
    profileName,
    fields.full_name,
    fields.name,
    fields.first_name,
    fields.given_name,
  ]) {
    if (typeof value !== "string") continue;
    const name = value.trim().replace(/\s+/g, " ");
    if (name && name.length <= 120 && !name.includes("@")) return name;
  }
  return null;
}
