import { BRAND, HOURS } from "../lib/booking";

export default function SiteFooter() {
  return (
    <footer id="horario" className="scroll-mt-6 border-t border-foreground pt-10">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-display text-5xl sm:text-6xl">Horario</p>
          <p className="mt-4 max-w-sm leading-relaxed text-muted-foreground">
            Si llegas sin cita, pregunta: a veces hay hueco. Con cita, no esperas.
          </p>
        </div>
        <dl className="flex flex-col md:col-span-7">
          {HOURS.map((h) => (
            <div key={h.days} className="flex items-baseline justify-between gap-4 border-b border-border py-4">
              <dt className="font-medium">{h.days}</dt>
              <dd className={`tabular-nums ${h.time === "Cerrado" ? "text-accent" : "text-muted-foreground"}`}>{h.time}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-16 flex flex-col justify-between gap-2 py-6 text-sm text-muted-foreground sm:flex-row">
        <span>{BRAND}</span>
        <span>Reservas online conectadas a la agenda del salón</span>
      </div>
    </footer>
  );
}
