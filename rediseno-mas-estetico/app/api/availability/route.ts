import { busySlots, listDay } from "../../../lib/calendar";

function isValidDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date") ?? "";
  if (!isValidDate(date)) {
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
