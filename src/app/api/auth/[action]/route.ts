import { randomUUID } from "node:crypto";
import { hash, compare } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import {
  allowAttempt, currentProfile, endSession, profileColumns, publicProfile, sameOrigin,
  startSession, type Account,
} from "@/lib/auth";

type Context = { params: Promise<{ action: string }> };
const error = (message: string, status: number) => NextResponse.json({ error: message }, { status });
const credentials = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  password: z.string().min(1).refine(value => Buffer.byteLength(value) <= 72),
});
const registration = credentials.extend({
  password: credentials.shape.password.refine(value => value.length >= 8),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
});
const dummyHash = "$2b$12$9Qa6m2DypzuTrCApDbdk/.32c9Ky6yoWfI./fKlQaVx6h2zrAW8OK";

export async function GET(request: Request, { params }: Context) {
  if ((await params).action !== "session") return error("Not found.", 404);
  try {
    return NextResponse.json({ profile: await currentProfile() }, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (cause) {
    console.error("Session lookup failed", cause);
    return error("Sign-in service is temporarily unavailable.", 503);
  }
}

export async function POST(request: Request, { params }: Context) {
  if (!sameOrigin(request)) return error("Request origin is not allowed.", 403);
  const { action } = await params;
  try {
    if (action === "logout") {
      await endSession();
      return NextResponse.json({ success: true });
    }
    if (action === "demo") {
      const current = await currentProfile();
      if (current) return NextResponse.json({ profile: current });

      const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
      if (!(await allowAttempt("demo-ip", ip, 15))) {
        return error("Too many demo requests. Try again in 15 minutes.", 429);
      }

      // Demo profiles are private to each visitor and have no usable password.
      const { rows: [demo] } = await db().query<Account>(
        `WITH expired AS (
           DELETE FROM profiles
           WHERE password_hash = '!' AND right(email, 13) = '@demo.invalid'
             AND created_at <= now() - interval '2 hours'
         )
         INSERT INTO profiles (email, password_hash, first_name, last_name, full_name, profile_details)
         VALUES ($1, '!', 'Demo', 'Student', 'Demo Student', $2)
         RETURNING ${profileColumns}`,
        [`${randomUUID()}@demo.invalid`, { location: "Dubai", school: "Sample School", grades: "Year 12", gpa: "3.8", targetMajor: "Computer Science" }]
      );
      await startSession(demo.id!, 2 * 60 * 60);
      return NextResponse.json({ profile: publicProfile(demo) }, { status: 201 });
    }
    if (action !== "signup" && action !== "login") return error("Not found.", 404);

    const body = await request.json().catch(() => null);
    const login = credentials.safeParse(body);
    if (!login.success) return error("Enter a valid email and password (up to 72 bytes).", 400);
    const signup = action === "signup" ? registration.safeParse(body) : null;
    if (signup && !signup.success) return error("Enter your name and a password of at least 8 characters.", 400);
    const { email, password } = login.data;
    if (email.endsWith("@demo.invalid")) {
      return error("Use a real email address or select the sample login button.", 400);
    }
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (!(await allowAttempt(action + "-ip", ip, action === "signup" ? 15 : 60)) ||
        !(await allowAttempt(action + "-email", email, 12))) {
      return error("Too many attempts. Try again in 15 minutes.", 429);
    }

    let account: Account | undefined;
    if (signup?.success) {
      const { firstName, lastName } = signup.data;
      const passwordHash = await hash(password, 12);
      const result = await db().query<Account>(
        `INSERT INTO profiles (email, password_hash, first_name, last_name, full_name)
         VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING RETURNING ${profileColumns}`,
        [email, passwordHash, firstName, lastName, `${firstName} ${lastName}`]
      );
      account = result.rows[0];
      if (!account) return error("An account already exists with this email. Try signing in.", 409);
    } else {
      const result = await db().query<Account & { password_hash: string }>(
        `SELECT ${profileColumns}, password_hash FROM profiles WHERE email = $1`, [email]
      );
      const row = result.rows[0];
      if (!(await compare(password, row?.password_hash || dummyHash)) || !row) {
        return error("Email or password is incorrect.", 401);
      }
      account = row;
    }

    await startSession(account.id!);
    return NextResponse.json({ profile: publicProfile(account) }, { status: signup ? 201 : 200 });
  } catch (cause) {
    console.error("Authentication request failed", cause);
    return error("Sign-in service is temporarily unavailable. Try again shortly.", 503);
  }
}
