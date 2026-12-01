import { NextRequest, NextResponse } from "next/server";

// Bump this whenever the consent wording on /alerts or the in-app alert form changes.
const CONSENT_TEXT_VERSION = "2026-12-01-optional-v1";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { phone, name, consent, source_page } = body;

    if (consent !== true) {
      return NextResponse.json(
        { error: "You must check the consent box to receive text alerts." },
        { status: 400 }
      );
    }

    if (!phone || !String(phone).trim()) {
      return NextResponse.json(
        { error: "Valid mobile phone number is required." },
        { status: 400 }
      );
    }

    const cleaned = String(phone).replace(/\D/g, "");
    if (cleaned.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit US phone number." },
        { status: 400 }
      );
    }

    const sheetUrl = process.env.CONSENT_SHEET_URL;
    const sheetSecret = process.env.CONSENT_SHEET_SECRET;
    if (!sheetUrl || !sheetSecret) {
      // Never report success unless the consent record was actually saved.
      console.error("Consent storage is not configured (CONSENT_SHEET_URL / CONSENT_SHEET_SECRET).");
      return NextResponse.json(
        { error: "Sign-up is temporarily unavailable. Please try again later." },
        { status: 503 }
      );
    }

    const forwardedFor = req.headers.get("x-forwarded-for") || "";
    const ip = forwardedFor.split(",")[0].trim();

    const res = await fetch(sheetUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        secret: sheetSecret,
        phone: cleaned,
        name: typeof name === "string" ? name.slice(0, 100) : "",
        consent: true,
        consent_text_version: CONSENT_TEXT_VERSION,
        program: "NC State Icepack Gameday Alerts",
        source_page: typeof source_page === "string" ? source_page.slice(0, 200) : "",
        ip,
        user_agent: (req.headers.get("user-agent") || "").slice(0, 300),
      }),
      redirect: "follow",
    });

    const data = await res.json().catch(() => ({ ok: false }));
    if (!res.ok || !data.ok) {
      console.error("Consent sheet write failed:", data?.error || res.status);
      return NextResponse.json(
        { error: "Sign-up could not be completed. Please try again later." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true, message: "Subscribed to Icepack Gameday Alerts." });
  } catch (err: any) {
    console.error("Subscribe error:", err?.message);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
