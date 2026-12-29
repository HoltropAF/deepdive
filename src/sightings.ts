// An animal you met without knowing on which dive. It can belong to a trip or course.
export type Sighting = { id: string; name: string; group: string; changed: number };
const text = (value: unknown, most: number) => (typeof value === "string" ? value.trim().slice(0, most) : "");
// One for every animal in every trip, so the same one never counts double.
export const sighting = (name: string, group: string, changed: number): Sighting => ({ id: `${name.toLowerCase()} ${group}`, name, group, changed });
export function cleanSighting(raw: unknown): Sighting | null {
  if (!raw || typeof raw !== "object") return null;
  const from = raw as Record<string, unknown>;
  const name = text(from.name, 60);
  return name ? sighting(name, text(from.group, 80), Number(from.changed) || 0) : null;
}
export const tidy = (list: Sighting[]) => [...new Map(list.map((one) => [one.id, one])).values()];
