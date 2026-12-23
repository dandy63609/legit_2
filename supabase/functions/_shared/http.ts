import { createClient, type SupabaseClient, type User } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-api-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

/** Stops a request with an error code the website knows how to explain. */
export class HttpError extends Error {
  constructor(readonly status: number, readonly code: string) {
    super(code);
  }
}

export function env(name: string): string {
  const value = Deno.env.get(name);
  if (!value) {
    console.error(`Missing secret: ${name}`);
    throw new HttpError(503, "not_configured");
  }
  return value;
}

function secretKey(): string {
  const keys = Deno.env.get("SUPABASE_SECRET_KEYS");
  return (keys && JSON.parse(keys).default) || env("SUPABASE_SERVICE_ROLE_KEY");
}

export const adminClient = () =>
  createClient(env("SUPABASE_URL"), secretKey(), { auth: { persistSession: false } });

export const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: CORS });

export interface StudentRequest {
  db: SupabaseClient;
  user: User;
  body: Record<string, unknown>;
}

/** Serves a POST endpoint that only signed-in students can call. */
export function serveStudent(handler: (req: StudentRequest) => Promise<unknown>) {
  Deno.serve(async (req) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
    try {
      const token = req.headers.get("Authorization")?.replace("Bearer ", "");
      if (!token) throw new HttpError(401, "signed_out");
      const db = adminClient();
      const { data } = await db.auth.getUser(token);
      if (!data.user) throw new HttpError(401, "signed_out");
      const body = await req.json().catch(() => ({}));
      return json(await handler({ db, user: data.user, body: body ?? {} }));
    } catch (error) {
      if (error instanceof HttpError) return json({ code: error.code }, error.status);
      console.error(error);
      return json({ code: "server_error" }, 500);
    }
  });
}

/** Unwraps a database response, turning failures into exceptions. */
export function must<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}
