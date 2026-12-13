import { saveStudentProfile, type StudentProfile } from "@/lib/studentProfile";

export async function authRequest(path: string, method: string, body?: object) {
  const response = await fetch(path, {
    method, cache: "no-store",
    ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Request failed. Try again.");
  return result;
}

export async function loadAccount(): Promise<StudentProfile | null> {
  return (await authRequest("/api/auth/session", "GET")).profile;
}

export function cacheAccount(profile: StudentProfile) {
  saveStudentProfile(profile);
  window.dispatchEvent(new Event("masar_auth_changed"));
}

export async function updateAccount(profile: StudentProfile) {
  const result = await authRequest("/api/profile", "PATCH", profile);
  cacheAccount(result.profile);
  return result.profile as StudentProfile;
}
