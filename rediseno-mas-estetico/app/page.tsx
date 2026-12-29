import BookingFlow from "../components/BookingFlow";
import PriceBoard from "../components/PriceBoard";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <SiteHeader />

      <main>
        <section className="grid items-center gap-12 py-14 lg:grid-cols-12 lg:gap-16 lg:py-24">
          <div className="lg:col-span-7">
            <p className="reveal text-sm font-medium text-accent">Barbería · Lunes a sábado</p>
            <h1 className="reveal font-display mt-5 text-balance text-7xl sm:text-8xl lg:text-9xl">
              Corte limpio, sin esperar.
            </h1>
            <p className="reveal reveal-2 mt-7 max-w-md text-pretty text-lg leading-relaxed text-muted-foreground">
              Elige servicio y hora en la agenda real del salón. Sin llamadas, sin crear cuenta. Tú llegas, nosotros cortamos.
            </p>
            <div className="reveal reveal-3 mt-9 flex flex-wrap items-center gap-6">
              <a href="#reservar" className="rounded-md bg-accent px-7 py-4 font-semibold text-primary-foreground transition-[filter] hover:brightness-110">
                Reservar cita
              </a>
              <a href="#tarifas" className="font-medium underline decoration-border decoration-2 underline-offset-8 transition-colors hover:decoration-foreground">
                Ver tarifas
              </a>
            </div>
          </div>
          <div className="lg:col-span-5">
            <PriceBoard />
          </div>
        </section>

        <section id="reservar" aria-labelledby="reservar-title" className="grid scroll-mt-6 gap-10 border-t border-foreground py-14 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-4">
            <h2 id="reservar-title" className="font-display text-5xl sm:text-6xl">Reserva</h2>
            <p className="mt-4 max-w-sm leading-relaxed text-muted-foreground">
              Las horas que ves libres son las de verdad: se leen al momento de nuestra agenda. Al confirmar, la cita queda guardada y puedes añadirla a tu calendario.
            </p>
          </div>
          <div className="lg:col-span-8">
            <BookingFlow />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
