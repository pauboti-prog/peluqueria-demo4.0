"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { BRAND, SERVICES, SLOTS, isPast, madrid, openDays, slotsFor } from "../lib/booking";

const noop = () => () => {};
const label = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("es-ES", { ...options, timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
const gcal = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");
const primary =
  "w-full rounded-md bg-foreground px-6 py-4 font-semibold text-background transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-foreground";
const STEPS = ["Servicio", "Día y hora", "Tus datos"];

export default function BookingFlow() {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const [step, setStep] = useState(0);
  const [service, setService] = useState(SERVICES[0]);
  const [pickedDate, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [version, setVersion] = useState(0);
  const [agenda, setAgenda] = useState({ date: "", booked: [] as string[], failed: false });

  const days = mounted ? openDays() : [];
  const date = pickedDate || days[0] || "";
  const loading = agenda.date !== date;

  useEffect(() => {
    if (!date) return;
    const abort = new AbortController();
    fetch(`/api/availability?date=${date}`, { signal: abort.signal, cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        const data = (await r.json()) as { bookedSlots: string[] };
        setAgenda({ date, booked: data.bookedSlots, failed: false });
      })
      .catch(() => {
        if (!abort.signal.aborted) setAgenda({ date, booked: [], failed: true });
      });
    return () => abort.abort();
  }, [date, version]);

  const free = (t: string) => {
    const needed = slotsFor(t, service.min);
    return !!needed && !isPast(date, t) && !needed.some((s) => agenda.booked.includes(s));
  };
  const chosen = !loading && !agenda.failed && time && free(time) ? time : "";
  const morning = SLOTS.filter((t) => Number(t.slice(0, 2)) < 14);
  const afternoon = SLOTS.filter((t) => Number(t.slice(0, 2)) >= 14);

  async function confirm() {
    if (name.trim().length < 2) return setError("Escribe tu nombre para guardar la cita.");
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, date, time: chosen, service: service.id }),
      });
      const data = (await res.json()) as { error?: string };
      if (res.ok) {
        setAgenda((a) => ({ ...a, booked: [...a.booked, ...(slotsFor(chosen, service.min) ?? [])] }));
        setDone(true);
      } else {
        setError(data.error ?? "No se ha podido reservar.");
        if (res.status === 409) {
          setTime("");
          setStep(1);
          setVersion((v) => v + 1);
        }
      }
    } catch {
      setError("Sin conexión. Revisa tu red e inténtalo de nuevo.");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    const from = madrid(date, time);
    const link = `https://calendar.google.com/calendar/render?${new URLSearchParams({
      action: "TEMPLATE",
      text: `${service.name} en ${BRAND}`,
      dates: `${gcal(from)}/${gcal(from + service.min * 60000)}`,
    })}`;
    return (
      <div role="status" className="step rounded-lg border border-border bg-card p-6 sm:p-10">
        <p className="text-sm font-medium text-accent">Cita confirmada</p>
        <p className="font-display mt-3 text-5xl sm:text-6xl">Te esperamos, {name.trim().split(" ")[0]}.</p>
        <dl className="mt-8 grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-3">
          {[
            ["Servicio", `${service.name} · ${service.price} €`],
            ["Día", label(date, { weekday: "long", day: "numeric", month: "long" })],
            ["Hora", `${time} · ${service.min} min`],
          ].map(([k, v]) => (
            <div key={k} className="bg-card p-4">
              <dt className="text-xs uppercase tracking-wider text-muted-foreground">{k}</dt>
              <dd className="mt-1 font-medium first-letter:uppercase">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
          <a href={link} target="_blank" rel="noreferrer" className="rounded-md bg-foreground px-6 py-4 text-center font-semibold text-background transition-colors hover:bg-primary">
            Añadir a mi calendario
          </a>
          <button
            onClick={() => { setDone(false); setStep(0); setTime(""); setName(""); setVersion((v) => v + 1); }}
            className="font-medium underline decoration-border decoration-2 underline-offset-8 hover:decoration-foreground"
          >
            Reservar otra cita
          </button>
        </div>
      </div>
    );
  }

  const slotButton = (t: string) => (
    <button
      key={t}
      disabled={loading || !free(t)}
      aria-pressed={t === chosen}
      onClick={() => setTime(t)}
      className={`rounded-md border py-3 text-sm tabular-nums transition-colors disabled:cursor-not-allowed disabled:border-transparent disabled:bg-foreground/5 disabled:text-muted-foreground/50 disabled:line-through ${
        t === chosen ? "border-primary bg-primary font-semibold text-primary-foreground" : "border-border bg-card hover:border-foreground"
      }`}
    >
      {t}
    </button>
  );

  return (
    <div className="rounded-lg border border-border bg-card">
      <ol className="grid grid-cols-3 border-b border-border text-sm">
        {STEPS.map((t, i) => (
          <li key={t} aria-current={i === step ? "step" : undefined}>
            <button
              disabled={i >= step}
              onClick={() => setStep(i)}
              className={`relative flex w-full items-center gap-2 px-4 py-4 text-left transition-colors sm:px-6 ${
                i === step ? "font-semibold text-foreground" : i < step ? "text-foreground hover:text-primary" : "text-muted-foreground/60"
              }`}
            >
              <span className={`tabular-nums ${i === step ? "text-accent" : ""}`}>{i + 1}.</span>
              {t}
              {i === step && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-foreground" aria-hidden />}
            </button>
          </li>
        ))}
      </ol>

      <div key={step} className="step p-5 sm:p-8">
        {step === 0 && (
          <ul className="flex flex-col">
            {SERVICES.map((s) => (
              <li key={s.id} className="border-b border-border last:border-b-0">
                <button
                  onClick={() => { setService(s); setTime(""); setError(""); setStep(1); setVersion((v) => v + 1); }}
                  className="group flex w-full items-center justify-between gap-4 py-5 text-left"
                >
                  <span>
                    <span className="block text-lg font-semibold transition-colors group-hover:text-primary">{s.name}</span>
                    <span className="text-sm leading-relaxed text-muted-foreground">{s.info} · {s.min} min</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-4">
                    <span className="tabular-nums">{s.price} €</span>
                    <span aria-hidden className="text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground">→</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {step === 1 && (
          <>
            <p className="mb-4 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{service.name}</span> · {service.min} min
            </p>
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-3 sm:-mx-8 sm:px-8">
              {days.map((d) => (
                <button
                  key={d}
                  aria-pressed={d === date}
                  onClick={() => { setDate(d); setTime(""); setError(""); }}
                  className={`flex min-w-16 shrink-0 flex-col items-center rounded-md border py-3 transition-colors ${
                    d === date ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"
                  }`}
                >
                  <span className="text-xs capitalize">{label(d, { weekday: "short" })}</span>
                  <span className="font-display text-3xl">{label(d, { day: "numeric" })}</span>
                  <span className="text-xs">{label(d, { month: "short" })}</span>
                </button>
              ))}
            </div>
            {error && <p role="alert" className="my-3 text-sm text-accent">{error}</p>}
            {agenda.failed && !loading ? (
              <p role="alert" className="py-6 text-muted-foreground">
                No se ha podido cargar la agenda.{" "}
                <button className="font-medium text-foreground underline underline-offset-4" onClick={() => setVersion((v) => v + 1)}>Reintentar</button>
              </p>
            ) : (
              <div aria-busy={loading} className={`mt-4 flex flex-col gap-5 ${loading ? "animate-pulse" : ""}`}>
                {[["Mañana", morning], ["Tarde", afternoon]].map(([title, list]) => (
                  <div key={title as string}>
                    <p className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">{title as string}</p>
                    <div className="grid grid-cols-4 gap-2">{(list as string[]).map(slotButton)}</div>
                  </div>
                ))}
              </div>
            )}
            {!loading && !agenda.failed && !SLOTS.some(free) && <p className="mt-4 text-muted-foreground">No quedan huecos este día. Prueba otro.</p>}
            <button disabled={!chosen} onClick={() => { setError(""); setStep(2); }} className={`${primary} mt-6`}>
              {chosen ? `Continuar con las ${chosen}` : "Elige una hora"}
            </button>
          </>
        )}

        {step === 2 && (
          <form noValidate onSubmit={(e) => { e.preventDefault(); void confirm(); }}>
            <div className="mb-6 flex flex-col gap-1 border-b border-dashed border-border pb-6">
              <span className="text-xs uppercase tracking-wider text-muted-foreground">Tu cita</span>
              <span className="text-lg font-semibold first-letter:uppercase">
                {label(date, { weekday: "long", day: "numeric", month: "long" })}, {chosen || "…"}
              </span>
              <span className="text-muted-foreground">{service.name} · {service.min} min · {service.price} €</span>
            </div>
            <label htmlFor="name" className="mb-2 block font-medium">Tu nombre</label>
            <input
              id="name"
              autoComplete="name"
              maxLength={60}
              value={name}
              onChange={(e) => { setName(e.target.value); setError(""); }}
              aria-invalid={!!error}
              aria-describedby="name-error"
              placeholder="Ej. Marta García"
              className="w-full rounded-md border border-border bg-background px-4 py-3 text-base placeholder:text-muted-foreground/60 focus:border-foreground focus:outline-none"
            />
            <p id="name-error" role="alert" className="min-h-8 pt-2 text-sm text-accent">{error}</p>
            <button type="submit" disabled={sending || !chosen} className={primary}>
              {sending ? "Reservando…" : "Confirmar cita"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
