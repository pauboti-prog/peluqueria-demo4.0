import { BRAND } from "../lib/booking";

export default function SiteHeader() {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-border py-5">
      <a href="#" className="font-display text-2xl">
        {BRAND}
      </a>
      <nav aria-label="Principal" className="flex items-center gap-6 text-sm">
        <a href="#tarifas" className="hidden text-muted-foreground transition-colors hover:text-foreground sm:inline">Tarifas</a>
        <a href="#horario" className="hidden text-muted-foreground transition-colors hover:text-foreground sm:inline">Horario</a>
        <a href="#reservar" className="rounded-md bg-foreground px-4 py-2 font-medium text-background transition-colors hover:bg-primary">
          Reservar
        </a>
      </nav>
    </header>
  );
}
