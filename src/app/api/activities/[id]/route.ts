import { NextResponse } from "next/server";
import { z } from "zod";
import { currentProfile, sameOrigin } from "@/lib/auth";
import { db } from "@/lib/db";

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  try {
    const profile = await currentProfile();
    if (!profile) return NextResponse.json({ error: "Sign in to delete activities." }, { status: 401 });
    const { id } = await params;
    if (!z.uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid activity ID." }, { status: 400 });
    const { rowCount } = await db().query("DELETE FROM student_activities WHERE id = $1 AND user_id = $2", [id, profile.id]);
    if (!rowCount) return NextResponse.json({ error: "Activity not found." }, { status: 404 });
    return NextResponse.json({ success: true, message: "Activity deleted successfully" });
  } catch (cause) {
    console.error("Activity deletion failed", cause);
    return NextResponse.json({ error: "Failed to delete activity." }, { status: 500 });
  }
}
