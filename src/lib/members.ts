import type { Member } from "./seed";

/** Demo email sign-in: a known member keeps their name and role; a new address joins the sample workspace as Admin. */
export function joinByEmail(members: Member[], raw: string, now: number) {
  const email = raw.trim().toLowerCase();
  const found = members.find((m) => m.email.toLowerCase() === email);
  const me: Member = found
    ? { ...found, status: "active", lastSeen: now }
    : { id: `m${now.toString(36)}`, name: email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()), email, role: "Admin", status: "active", lastSeen: now };
  return { members: found ? members.map((m) => (m.id === me.id ? me : m)) : [...members, me], session: { name: me.name, email: me.email, role: me.role, title: "Guest" } };
}
