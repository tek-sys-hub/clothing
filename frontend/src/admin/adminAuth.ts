import { cookies } from "next/headers";

export const ADMIN_SESSION_COOKIE = "noir_demo_admin_session";
export const DEMO_ADMIN_EMAIL =
  (process.env.DEMO_ADMIN_EMAIL || "admin@noir.studio").trim().toLowerCase();
export const DEMO_ADMIN_PASSWORD =
  process.env.DEMO_ADMIN_PASSWORD || "noir2026";

export async function getAdminSession(): Promise<{ email: string } | null> {
  const cookieStore = await cookies();
  const value = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!value) return null;

  try {
    const email = decodeURIComponent(value).trim().toLowerCase();
    if (!email || !email.includes("@")) return null;
    return { email };
  } catch {
    return null;
  }
}
