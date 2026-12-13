import { NextResponse } from "next/server";
import { z } from "zod";
import { currentProfile, profileColumns, publicProfile, sameOrigin, type Account } from "@/lib/auth";
import { db } from "@/lib/db";

const optionalText = z.string().trim().max(250).optional();
const profileInput = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().max(100),
  dob: optionalText, location: optionalText, grades: optionalText, gpa: optionalText,
  school: optionalText, curriculum: optionalText, targetMajor: optionalText, phone: optionalText,
});

export async function PATCH(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  try {
    const profile = await currentProfile();
    if (!profile) return NextResponse.json({ error: "Sign in to save your profile." }, { status: 401 });
    const result = profileInput.safeParse(await request.json().catch(() => null));
    if (!result.success) return NextResponse.json({ error: "Check your profile fields." }, { status: 400 });
    const { firstName, lastName, ...details } = result.data;
    const { rows: [account] } = await db().query<Account>(
      `UPDATE profiles SET first_name = $2, last_name = $3, full_name = $4,
       profile_details = profile_details || $5::jsonb, updated_at = now()
       WHERE id = $1 RETURNING ${profileColumns}`,
      [profile.id, firstName, lastName, `${firstName} ${lastName}`.trim(), details]
    );
    return NextResponse.json({ profile: publicProfile(account) });
  } catch (cause) {
    console.error("Profile update failed", cause);
    return NextResponse.json({ error: "Could not save your profile. Try again." }, { status: 503 });
  }
}
