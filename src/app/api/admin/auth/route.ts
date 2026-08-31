import { NextRequest, NextResponse } from "next/server";

// Simple password gate for the admin authoring tool. The password is read from
// the ADMIN_PASSWORD env var and never shipped to the client. This is a light
// gate suitable for a single-author tool, not a full auth system.

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const configured = process.env.ADMIN_PASSWORD;
  if (!configured) {
    // If unset, allow access in local dev but make the state explicit.
    return NextResponse.json({
      ok: true,
      warning: "ADMIN_PASSWORD is not set; admin is open. Set it before deploying.",
    });
  }

  let body: { password?: string } = {};
  try {
    body = await req.json();
  } catch {
    // ignore malformed body
  }

  const supplied = typeof body.password === "string" ? body.password : "";
  // Constant-ish comparison; length check first avoids obvious short-circuits.
  const ok = supplied.length === configured.length && timingSafeEqual(supplied, configured);

  if (!ok) {
    return NextResponse.json({ ok: false, error: "Incorrect password." }, { status: 401 });
  }
  return NextResponse.json({ ok: true });
}

function timingSafeEqual(a: string, b: string): boolean {
  let diff = 0;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}
