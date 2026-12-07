import { NextRequest, NextResponse } from "next/server";

// Sends recruiting interest submissions by email via a Google Apps Script mailer.
// Env: RECRUITING_MAILER_URL, RECRUITING_MAILER_SECRET (never commit values).
// Fails closed: never reports success unless the mailer accepted the message.

const FIELD_LIMITS: Record<string, number> = {
  first: 100,
  last: 100,
  email: 200,
  phone: 30,
  hsGradYear: 4,
  dob: 20,
  status: 200,
  major: 200,
  classification: 20,
  profileLinks: 2000,
};

const OPTIONAL_FIELD_LIMITS: Record<string, number> = {
  actSat: 100,
  gpaWeighted: 20,
  gpaUnweighted: 20,
  comments: 3000,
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
    for (const [key, max] of Object.entries(OPTIONAL_FIELD_LIMITS)) {
      clean[key] = typeof body[key] === "string" ? body[key].trim().slice(0, max) : "";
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

    const mailerUrl = process.env.RECRUITING_MAILER_URL;
    const mailerSecret = process.env.RECRUITING_MAILER_SECRET;
    if (!mailerUrl || !mailerSecret) {
      console.error("Recruiting mailer is not configured (RECRUITING_MAILER_URL / RECRUITING_MAILER_SECRET).");
      return NextResponse.json(
        { error: "Submissions are temporarily unavailable. Please try again later." },
        { status: 503 }
      );
    }

    const res = await fetch(mailerUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        secret: mailerSecret,
        form: "recruiting",
        ...clean,
        phone: phoneDigits,
        enrollment: enrollment.join(", "),
        submitted_utc: new Date().toISOString(),
      }),
      redirect: "follow",
    });

    const data = await res.json().catch(() => ({ ok: false }));
    if (!res.ok || !data.ok) {
      console.error("Recruiting mailer failed:", data?.error || res.status);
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
