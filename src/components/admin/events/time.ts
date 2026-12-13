export function toFreetownInput(iso: string | null | undefined) {
  if (!iso) return "";
  return new Date(iso).toISOString().slice(0, 16);
}

export function fromFreetownInput(value: string) {
  if (!value) return null;
  const d = new Date(`${value}:00Z`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function defaultStartInput() {
  const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return `${toFreetownInput(d.toISOString()).slice(0, 10)}T09:00`;
}
