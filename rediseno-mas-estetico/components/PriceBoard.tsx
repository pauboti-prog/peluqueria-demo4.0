import { SERVICES } from "../lib/booking";

export default function PriceBoard() {
  return (
    <section
      id="tarifas"
      aria-labelledby="tarifas-title"
      className="reveal reveal-2 flex scroll-mt-6 overflow-hidden rounded-lg bg-primary text-primary-foreground shadow-[0_1px_0_rgba(0,0,0,0.08),0_24px_48px_-24px_rgba(31,58,95,0.55)]"
    >
      <div className="pole-rail w-3 shrink-0" aria-hidden />
      <div className="flex-1 p-6 sm:p-9">
        <div className="flex items-baseline justify-between border-b border-primary-foreground/25 pb-4">
          <h2 id="tarifas-title" className="font-display text-4xl sm:text-5xl">Tarifas</h2>
          <span className="text-sm text-primary-foreground/70">IVA incluido</span>
        </div>
        <ul className="flex flex-col gap-6 pt-6">
          {SERVICES.map((s) => (
            <li key={s.id} className="flex flex-col gap-1">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-2xl sm:text-3xl">{s.name}</span>
                <span className="leader" aria-hidden />
                <span className="font-display text-2xl tabular-nums sm:text-3xl">{s.price} €</span>
              </div>
              <span className="text-sm leading-relaxed text-primary-foreground/70">
                {s.info} · {s.min} min
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
