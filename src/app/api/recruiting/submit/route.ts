import { NextRequest, NextResponse } from "next/server";

// Forwards recruiting interest submissions to a Google Sheet via Apps Script.
// Env: RECRUITING_SHEET_URL, RECRUITING_SHEET_SECRET (never commit values).
// Fails closed: never reports success unless the record was saved.

const FIELD_LIMITS: Record<string, number> = {
  first: 100,
  last: 100,
  email: 200,
  phone: 30,
  hsGradYear: 4,
  dob: 20,
  status: 200,
  positions: 2000,
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const clean: Record<string, string> = {};
    for (const [key, max] of Object.entries(FIELD_LIMITS)) {
      clean[key] = typeof body[key] === "string" ? body[key].trim().slice(0, max) : "";
      if (!clean[key]) {
        return NextResponse.json({ error: "Please complete all required fields." }, { status: 400 });
      }
    }
    if (!/^\S+@\S+\.\S+$/.test(clean.email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (!/^\d{4}$/.test(clean.hsGradYear)) {
      return NextResponse.json({ error: "Graduation year must be in YYYY format." }, { status: 400 });
    }
    const phoneDigits = clean.phone.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });
    }
    const enrollment = Array.isArray(body.enrollment)
      ? body.enrollment.filter((x: unknown) => typeof x === "string").slice(0, 10)
      : [];
    if (enrollment.length === 0) {
      return NextResponse.json({ error: "Please select at least one expected enrollment year." }, { status: 400 });
    }

    const sheetUrl = process.env.RECRUITING_SHEET_URL;
    const sheetSecret = process.env.RECRUITING_SHEET_SECRET;
    if (!sheetUrl || !sheetSecret) {
      console.error("Recruiting storage is not configured (RECRUITING_SHEET_URL / RECRUITING_SHEET_SECRET).");
      return NextResponse.json(
        { error: "Submissions are temporarily unavailable. Please try again later." },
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
        form: "recruiting",
        ...clean,
        phone: phoneDigits,
        enrollment: enrollment.join(", "),
        ip,
        user_agent: (req.headers.get("user-agent") || "").slice(0, 300),
      }),
      redirect: "follow",
    });

    const data = await res.json().catch(() => ({ ok: false }));
    if (!res.ok || !data.ok) {
      console.error("Recruiting sheet write failed:", data?.error || res.status);
      return NextResponse.json(
        { error: "Submission could not be completed. Please try again later." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Recruiting submit error:", err?.message);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
