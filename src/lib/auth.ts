import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import type { StudentProfile } from "@/lib/studentProfile";

const COOKIE = "masar_session";
export const profileColumns = 'id, email, first_name AS "firstName", last_name AS "lastName", profile_details AS details';
export type Account = Pick<StudentProfile, "id" | "email" | "firstName" | "lastName"> & {
  details: Partial<StudentProfile>;
};
const digest = (value: string) => createHash("sha256").update(value).digest("hex");

export function publicProfile(account: Account): StudentProfile {
  const { id, email, firstName, lastName, details } = account;
  return { dob: "", location: "", grades: "", gpa: "", ...details, id, email, firstName, lastName };
}

export async function currentProfile() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const { rows: [account] } = await db().query<Account>(
    `SELECT ${profileColumns} FROM profiles WHERE id = (
      SELECT user_id FROM login_sessions WHERE token_hash = $1 AND expires_at > now()
    )`, [digest(token)]
  );
  return account ? publicProfile(account) : null;
}

export async function startSession(userId: string, maxAge = 7 * 24 * 60 * 60) {
  const jar = await cookies();
  const previous = jar.get(COOKIE)?.value;
  const token = randomBytes(32).toString("hex");
  await db().query(
    `WITH removed AS (DELETE FROM login_sessions WHERE token_hash = $2 OR expires_at <= now())
     INSERT INTO login_sessions (token_hash, user_id, expires_at)
     VALUES ($1, $3, now() + $4 * interval '1 second')`,
    [digest(token), previous ? digest(previous) : "", userId, maxAge]
  );
  jar.set(COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/",
    secure: process.env.NODE_ENV === "production", maxAge });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db().query("DELETE FROM login_sessions WHERE token_hash = $1", [digest(token)]);
  jar.delete(COOKIE);
}

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return request.headers.get("sec-fetch-site") !== "cross-site";
  try {
    const host = request.headers.get("host") || new URL(request.url).host;
    return new URL(origin).host === host && request.headers.get("sec-fetch-site") !== "cross-site";
  } catch {
    return false;
  }
}

export async function allowAttempt(scope: string, subject: string, limit: number) {
  const { rows: [result] } = await db().query<{ attempts: number }>(
    `INSERT INTO auth_attempts (scope, subject, window_start, attempts)
     VALUES ($1, $2, now(), 1)
     ON CONFLICT (scope, subject) DO UPDATE SET
       attempts = CASE WHEN auth_attempts.window_start <= now() - interval '15 minutes'
                       THEN 1 ELSE LEAST(auth_attempts.attempts + 1, $3 + 1) END,
       window_start = CASE WHEN auth_attempts.window_start <= now() - interval '15 minutes'
                          THEN now() ELSE auth_attempts.window_start END
     RETURNING attempts`, [scope, digest(subject), limit]
  );
  return result.attempts <= limit;
}
