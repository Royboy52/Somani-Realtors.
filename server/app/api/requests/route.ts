import { getDb } from "@/db";
import { requests as table } from "@/db/schema";
import { homes, windows, day } from "@/app/homes";
import { and, eq, desc } from "drizzle-orm";
import { z } from "zod";
import { cookies } from "next/headers";
export const dynamic = "force-dynamic";
const schema = z
  .object({
    property: z
      .string()
      .refine((p) => homes.some((h) => h.code === p) || p === "General"),
    name: z.string().trim().min(2).max(90),
    email: z.string().trim().email().max(254),
    date: z.union([
      z.literal(""),
      z
        .string()
        .date()
        .refine((d) => d >= day(1) && d <= day(180)),
    ]),
    window: z.string(),
    message: z.string().trim().max(1500),
  })
  .refine((v) =>
    v.date
      ? windows.includes(v.window) && v.property !== "General"
      : !v.window && v.message.length >= 5,
  );
const visitor = async () => (await cookies()).get("velora_session")?.value;
const reply = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
function allowed(r: Request) {
  const origin = r.headers.get("origin");
  return (
    (!origin ||
      origin === new URL(r.url).origin ||
      r.headers.get("sec-fetch-site") === "same-origin") &&
    r.headers.get("content-type")?.startsWith("application/json")
  );
}
export async function GET() {
  const key = await visitor();
  if (!key) return reply([]);
  return reply(
    await getDb()
      .select({
        id: table.id,
        property: table.property,
        date: table.date,
        window: table.window,
        status: table.status,
      })
      .from(table)
      .where(eq(table.visitor, key))
      .orderBy(desc(table.created))
      .limit(50),
  );
}
export async function POST(r: Request) {
  if (!allowed(r)) return reply({}, 403);
  const data = schema.safeParse(await r.json().catch(() => null));
  if (!data.success)
    return reply(
      { error: "Please check your contact details, date and message." },
      400,
    );
  const key = (await visitor()) || crypto.randomUUID(),
    id = crypto.randomUUID();
  await getDb()
    .insert(table)
    .values({ ...data.data, id, visitor: key, created: Date.now() });
  const response = reply({ id }, 201);
  response.headers.set(
    "Set-Cookie",
    "velora_session=" +
      encodeURIComponent(key) +
      "; Max-Age=15552000; Path=/; Secure; HttpOnly; SameSite=Lax",
  );
  return response;
}
export async function DELETE(r: Request) {
  const key = await visitor();
  if (!allowed(r) || !key) return reply({}, 403);
  const { id } = (await r.json().catch(() => ({}))) as { id?: string };
  if (typeof id !== "string") return reply({}, 400);
  const matches = await getDb()
    .update(table)
    .set({ status: "Cancelled" })
    .where(and(eq(table.visitor, key), eq(table.id, id)))
    .returning({ id: table.id });
  return reply({}, matches.length ? 200 : 404);
}
