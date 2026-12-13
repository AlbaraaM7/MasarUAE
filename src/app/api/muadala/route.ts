import { NextResponse } from "next/server";
import { currentProfile, sameOrigin } from "@/lib/auth";
import { db } from "@/lib/db";
import { MuadalaProgressSchema } from "@/lib/validations";

export async function GET(request: Request) {
  try {
    const profile = await currentProfile();
    if (!profile) return NextResponse.json({ error: "Sign in to view progress." }, { status: 401 });
    const curriculum = new URL(request.url).searchParams.get("curriculum") || "british";
    const { rows: progress } = await db().query(
      "SELECT * FROM muadala_progress WHERE user_id = $1 AND curriculum = $2 ORDER BY step_number",
      [profile.id, curriculum]
    );
    return NextResponse.json({ success: true, curriculum, progress });
  } catch (cause) {
    console.error("Progress lookup failed", cause);
    return NextResponse.json({ error: "Failed to fetch progress." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  try {
    const profile = await currentProfile();
    if (!profile) return NextResponse.json({ error: "Sign in to save progress." }, { status: 401 });
    const result = MuadalaProgressSchema.safeParse(await request.json().catch(() => null));
    if (!result.success) return NextResponse.json({ error: "Check progress fields." }, { status: 400 });
    const { curriculum, stepNumber, isCompleted, notes } = result.data;
    const { rows: [progress] } = await db().query(
      `INSERT INTO muadala_progress (user_id, curriculum, step_number, is_completed, completed_at, notes)
       VALUES ($1,$2,$3,$4,CASE WHEN $4 THEN now() END,$5)
       ON CONFLICT (user_id, curriculum, step_number) DO UPDATE SET
         is_completed = excluded.is_completed, completed_at = excluded.completed_at, notes = excluded.notes
       RETURNING *`,
      [profile.id, curriculum, stepNumber, isCompleted, notes || null]
    );
    return NextResponse.json({ success: true, progress });
  } catch (cause) {
    console.error("Progress update failed", cause);
    return NextResponse.json({ error: "Failed to save progress." }, { status: 500 });
  }
}
