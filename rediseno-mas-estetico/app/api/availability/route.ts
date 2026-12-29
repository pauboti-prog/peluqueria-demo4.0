import { busySlots, listDay } from "../../../lib/calendar";

export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    return Response.json({ error: "Fecha no válida." }, { status: 400 });
  }
  try {
    return Response.json(
      { bookedSlots: busySlots(date, await listDay(date)) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error(error);
    return Response.json({ error: "No se ha podido consultar la agenda." }, { status: 500 });
  }
}
