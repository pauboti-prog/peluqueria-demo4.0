import { createSign } from "node:crypto";
import { SLOTS, TZ, madrid } from "./booking";

export type CalEvent = {
  id: string;
  created: string;
  status?: string;
  transparency?: string;
  start: { dateTime?: string; date?: string };
  end: { dateTime?: string; date?: string };
};

const b64 = (v: object) => Buffer.from(JSON.stringify(v)).toString("base64url");

function env(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Falta la variable ${name}`);
  return value;
}

function normalizePrivateKey(raw: string) {
  return raw
    .trim()
    .replace(/^["']|["']$/g, "")
    .replace(/\\n/g, "\n")
    .trim();
}

async function token() {
  const now = Math.floor(Date.now() / 1000);
  const data = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({
    iss: env("GOOGLE_CLIENT_EMAIL"),
    scope: "https://www.googleapis.com/auth/calendar",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  })}`;
  const key = normalizePrivateKey(env("GOOGLE_PRIVATE_KEY"));
  const signature = createSign("RSA-SHA256").update(data).sign(key, "base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${data}.${signature}`,
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Google auth ${res.status}: ${await res.text()}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

async function api(path: string, init: RequestInit = {}) {
  const id = encodeURIComponent(env("GOOGLE_CALENDAR_ID"));
  const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${id}/events${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${await token()}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Google Calendar ${res.status}: ${await res.text()}`);
  return res;
}

export async function listDay(date: string): Promise<CalEvent[]> {
  const query = new URLSearchParams({
    timeMin: new Date(madrid(date, "00:00")).toISOString(),
    timeMax: new Date(madrid(date, "23:59")).toISOString(),
    singleEvents: "true",
    maxResults: "250",
  });
  const data = (await (await api(`?${query}`)).json()) as { items?: CalEvent[] };
  return (data.items ?? []).filter(
    (e) => e.status !== "cancelled" && e.transparency !== "transparent",
  );
}

const stamp = (v: CalEvent["start"]) =>
  v.dateTime ? Date.parse(v.dateTime) : madrid(v.date as string, "00:00");

export const overlaps = (e: CalEvent, from: number, to: number) =>
  stamp(e.start) < to && stamp(e.end) > from;

export const busySlots = (date: string, events: CalEvent[]) =>
  SLOTS.filter((s) => {
    const from = madrid(date, s);
    return events.some((e) => overlaps(e, from, from + 30 * 60000));
  });

export async function createEvent(summary: string, description: string, from: number, to: number) {
  const res = await api("", {
    method: "POST",
    body: JSON.stringify({
      summary,
      description,
      start: { dateTime: new Date(from).toISOString(), timeZone: TZ },
      end: { dateTime: new Date(to).toISOString(), timeZone: TZ },
    }),
  });
  return (await res.json()) as CalEvent;
}

export const deleteEvent = (id: string) => api(`/${encodeURIComponent(id)}`, { method: "DELETE" });
