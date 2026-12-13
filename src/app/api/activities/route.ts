import { NextResponse } from "next/server";
import { currentProfile, sameOrigin } from "@/lib/auth";
import { db } from "@/lib/db";
import { ActivitySchema } from "@/lib/validations";

export async function GET() {
  try {
    const profile = await currentProfile();
    if (!profile) return NextResponse.json({ error: "Sign in to view activities." }, { status: 401 });
    const { rows: activities } = await db().query(
      "SELECT * FROM student_activities WHERE user_id = $1 ORDER BY created_at DESC", [profile.id]
    );
    const totalVolunteerHours = activities
      .filter(activity => activity.category === "volunteering")
      .reduce((sum, activity) => sum + (Number(activity.hours) || 0), 0);
    return NextResponse.json({ success: true, totalVolunteerHours, count: activities.length, activities });
  } catch (cause) {
    console.error("Activity lookup failed", cause);
    return NextResponse.json({ error: "Failed to fetch activities." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  try {
    const profile = await currentProfile();
    if (!profile) return NextResponse.json({ error: "Sign in to save activities." }, { status: 401 });
    const result = ActivitySchema.safeParse(await request.json().catch(() => null));
    if (!result.success) return NextResponse.json({ error: "Check activity fields." }, { status: 400 });
    const { category, organization, role, hours, description, dateCompleted } = result.data;
    const { rows: [activity] } = await db().query(
      `INSERT INTO student_activities
       (user_id, category, organization, role, hours, description, date_completed)
       VALUES ($1,$2,$3,$4,$5,$6,COALESCE($7::date,CURRENT_DATE)) RETURNING *`,
      [profile.id, category, organization, role, hours, description, dateCompleted || null]
    );
    return NextResponse.json({ success: true, activity }, { status: 201 });
  } catch (cause) {
    console.error("Activity insert failed", cause);
    return NextResponse.json({ error: "Failed to save activity." }, { status: 500 });
  }
}
