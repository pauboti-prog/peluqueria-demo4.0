import { SERVICES, isPast, madrid, openDays, slotsFor } from "../../../lib/booking";
import { createEvent, deleteEvent, listDay, overlaps } from "../../../lib/calendar";

const fail = (error: string, status: number) => Response.json({ error }, { status });
const taken = () => fail("Esa hora se acaba de ocupar. Elige otra.", 409);

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const date = typeof body?.date === "string" ? body.date : "";
  const time = typeof body?.time === "string" ? body.time : "";
  const serviceId = typeof body?.service === "string" ? body.service : SERVICES[0].id;
  const service = SERVICES.find((s) => s.id === serviceId);

  if (name.length < 2 || name.length > 60) {
    return fail("Escribe tu nombre (de 2 a 60 caracteres).", 400);
  }
  if (!service) {
    return fail("Servicio no válido.", 400);
  }
  if (!openDays().includes(date) || !slotsFor(time, service.min) || isPast(date, time)) {
    return fail("Elige un día y una hora disponibles.", 400);
  }

  try {
    const from = madrid(date, time);
    const to = from + service.min * 60000;
    if ((await listDay(date)).some((e) => overlaps(e, from, to))) return taken();

    const event = await createEvent(
      `Cita: ${name} · ${service.name}`,
      `Cliente: ${name}\nServicio: ${service.name} (${service.min} min, ${service.price}€)`,
      from,
      to,
    );

    // Si dos personas reservan a la vez, se queda la cita creada primero.
    const lost = (await listDay(date)).some(
      (e) =>
        e.id !== event.id &&
        overlaps(e, from, to) &&
        (e.created < event.created || (e.created === event.created && e.id < event.id)),
    );
    if (lost) {
      try {
        await deleteEvent(event.id);
      } catch (cleanupError) {
        console.error("No se pudo limpiar la cita duplicada:", cleanupError);
      }
      return taken();
    }

    return Response.json({ ok: true, eventId: event.id }, { status: 201 });
  } catch (error) {
    console.error(error);
    return fail("No se ha podido guardar la cita. Inténtalo de nuevo.", 500);
  }
}
