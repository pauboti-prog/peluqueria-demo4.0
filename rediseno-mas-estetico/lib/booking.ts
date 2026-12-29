export const BRAND = "Peluquería Demo";
export const TZ = "Europe/Madrid";

export const SERVICES = [
  { id: "corte", name: "Corte", min: 30, price: 15, info: "Tijera o máquina y acabado" },
  { id: "degradado", name: "Degradado", min: 45, price: 18, info: "Fade bajo, medio o alto" },
  { id: "barba", name: "Barba", min: 30, price: 10, info: "Perfilado y toalla caliente" },
  { id: "completo", name: "Pack completo", min: 60, price: 25, info: "Corte, barba y lavado" },
];

export const HOURS = [
  { days: "Lunes a viernes", time: "10:00–14:00 · 16:00–20:00" },
  { days: "Sábado", time: "10:00–14:00 · 16:00–20:00" },
  { days: "Domingo", time: "Cerrado" },
];

export const SLOTS = [10, 11, 12, 13, 16, 17, 18, 19].flatMap((h) => [`${h}:00`, `${h}:30`]);

const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

/** Franjas de 30 min que ocupa un servicio, o null si no cabe en el horario. */
export function slotsFor(time: string, min: number): string[] | null {
  const start = SLOTS.indexOf(time);
  if (start < 0) return null;
  const list = SLOTS.slice(start, start + Math.ceil(min / 30));
  const fits = list.length === Math.ceil(min / 30) &&
    list.every((s, i) => toMin(s) === toMin(time) + i * 30);
  return fits ? list : null;
}

function offset(ts: number) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit",
      day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).formatToParts(ts).map((x) => [x.type, Number(x.value)]),
  );
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ts / 1000) * 1000;
}

/** Hora local de Madrid a timestamp UTC (tiene en cuenta el cambio horario). */
export function madrid(date: string, time: string) {
  const guess = Date.parse(`${date}T${time}:00Z`);
  return guess - offset(guess - offset(guess));
}

export const isPast = (date: string, time: string) => madrid(date, time) <= Date.now();

/** Próximos 21 días sin domingos. */
export function openDays() {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
  return Array.from({ length: 21 }, (_, i) => new Date(Date.parse(`${today}T12:00:00Z`) + i * 864e5))
    .filter((d) => d.getUTCDay() !== 0)
    .map((d) => d.toISOString().slice(0, 10));
}
