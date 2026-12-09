import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_PASSWORD,
  getAdminSession,
} from "@/admin/adminAuth";

const SHORT_SESSION_SECONDS = 60 * 60 * 12; // 12 hours
const REMEMBER_SESSION_SECONDS = 60 * 60 * 24 * 7; // 7 days

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, email: session.email });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: unknown;
      password?: unknown;
      remember?: unknown;
    };

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const remember = Boolean(body.remember);

    if (!email || !password) {
      return NextResponse.json(
        { error: "Please enter both email and password." },
        { status: 400 },
      );
    }

    if (email !== DEMO_ADMIN_EMAIL || password !== DEMO_ADMIN_PASSWORD) {
      return NextResponse.json(
        {
          error: `Invalid demo credentials. Use ${DEMO_ADMIN_EMAIL} / ${DEMO_ADMIN_PASSWORD}.`,
        },
        { status: 401 },
      );
    }

    const maxAge = remember ? REMEMBER_SESSION_SECONDS : SHORT_SESSION_SECONDS;
    const response = NextResponse.json({ ok: true, email });

    response.cookies.set({
      name: ADMIN_SESSION_COOKIE,
      value: encodeURIComponent(email),
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 },
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ADMIN_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
