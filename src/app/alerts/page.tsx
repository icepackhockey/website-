"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function AlertsPage() {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) {
      setErrorMsg("Please enter a valid mobile phone number.");
      return;
    }
    if (!consent) {
      setErrorMsg("You must check the consent box to confirm your subscription to text alerts.");
      return;
    }

    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/alerts/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          name,
          consent: true,
          source_page: "/alerts",
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Subscription request failed.");
      }

      setStatus("success");
    } catch (err: any) {
      // Do not show a confirmation unless the consent record was actually saved
      setStatus("error");
      setErrorMsg(err?.message || "Subscription could not be completed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#ffffff] text-[#222222]">
      {/* Header */}
      <header className="bg-[#e10600] text-white px-4 sm:px-8 py-3.5 border-b-4 border-[#b00400] shadow-md sticky top-0 z-40">
        <div className="max-w-[1100px] mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <img
              src="/brand/ihc-webthumbnail3-2x.png"
              alt="NC State Icepack Logo"
              className="h-10 sm:h-12 w-auto object-contain"
            />
          </Link>
          <Link
            href="/"
            className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white hover:text-white/80 transition"
          >
            ← Back to Live Site
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[860px] w-full mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-10 shadow-sm space-y-8">
          {/* Header Block */}
          <div className="border-b border-neutral-200 pb-5">
            <span className="text-xs font-bold tracking-widest uppercase text-[#e10600] block mb-1">
              OFFICIAL TEAM COMMUNICATIONS
            </span>
            <h1 className="font-heading text-3xl sm:text-5xl text-[#222222] leading-tight">
              GAMEDAY &amp; SCORE TEXT ALERTS
            </h1>
            <p className="font-questrial text-sm sm:text-base text-neutral-600 mt-2 leading-relaxed">
              Get real-time goal alerts, period score updates, broadcast streaming links, and final box scores delivered directly to your mobile phone. No app required.
            </p>
          </div>

          {/* Form or Success State */}
          {status === "success" ? (
            <div className="p-6 bg-green-50 border border-green-300 rounded-xl text-center space-y-3">
              <span className="font-heading text-2xl text-green-800 uppercase block">
                Subscription Confirmed
              </span>
              <p className="text-sm text-green-900 leading-relaxed max-w-lg mx-auto">
                Thank you for subscribing to NC State Icepack Gameday Alerts! You will receive live score updates and period summaries for upcoming games.
              </p>
              <div className="text-xs text-neutral-500 pt-2 border-t border-green-200">
                You can cancel at any time by replying <strong>STOP</strong> to (984) 333-8041.
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Your Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="w-full px-4 py-3 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-[#e10600] shadow-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Mobile Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(919) 555-0123"
                    className="w-full px-4 py-3 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-[#e10600] shadow-xs"
                  />
                  <span className="text-[11px] text-neutral-500 mt-1 block">
                    Used strictly to deliver live gameday score updates and team notifications.
                  </span>
                </div>
              </div>

              {/* Carrier Opt-In Consent Checkbox: unchecked by default; SMS is optional */}
              <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 space-y-3">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-neutral-300 text-[#e10600] focus:ring-[#e10600]"
                  />
                  <span className="text-xs text-neutral-700 leading-relaxed">
                    <strong>I agree to receive automated SMS gameday score alerts, schedule updates, and club notifications</strong> from the Ice Hockey Club at NC State, Inc. at the mobile phone number provided. Consent is not a condition of any purchase, ticket, or donation.
                  </span>
                </label>

                <div className="text-[11px] text-neutral-500 leading-relaxed pl-7 border-t border-neutral-200 pt-2">
                  Message &amp; data rates may apply. Message frequency varies by game schedule (typically 2–5 alerts per game day). You can unsubscribe at any time by replying <strong>STOP</strong> to <strong>(984) 333-8041</strong> or text <strong>HELP</strong> for assistance. Mobile information will not be sold, rented, or shared with third parties under any circumstances. Review our{" "}
                  <Link href="/terms" className="text-[#e10600] underline font-semibold">
                    Terms &amp; Conditions
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="text-[#e10600] underline font-semibold">
                    Privacy Policy
                  </Link>.
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-300 rounded text-xs text-red-800 font-semibold">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={status === "loading"}
                className="w-full bg-[#e10600] hover:bg-[#b00400] disabled:opacity-50 text-white font-heading text-base uppercase tracking-wider py-3.5 rounded-lg shadow transition cursor-pointer"
              >
                {status === "loading" ? "Subscribing..." : "Subscribe to Gameday Alerts"}
              </button>

              <div className="text-center text-xs text-neutral-600">
                Not interested in text alerts?{" "}
                <Link href="/" className="text-[#e10600] underline font-semibold">
                  No thanks, return to the team website
                </Link>
                . Declining has no effect on your access to any site content, tickets, or donations.
              </div>
            </form>
          )}

          {/* Program Disclosures and Unsubscribe Instructions */}
          <div className="pt-6 border-t border-neutral-200 space-y-3 text-xs text-neutral-600">
            <h3 className="font-heading text-sm uppercase tracking-wider text-neutral-900 font-bold">
              Subscription &amp; Program Details
            </h3>
            <p className="leading-relaxed">
              All fans, students, alumni, and supporters can subscribe to official NC State Icepack live gameday score alerts using the opt-in form above.
            </p>
            <p className="leading-relaxed">
              To unsubscribe at any time, simply reply <strong>STOP</strong> to any text message received from <strong>(984) 333-8041</strong>. Text <strong>HELP</strong> for customer support, or email <a href="mailto:Admin@icepackhockey.com" className="text-[#e10600] underline font-semibold">Admin@icepackhockey.com</a>.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#222222] text-white px-4 sm:px-8 py-6 border-t border-neutral-800 text-xs">
        <div className="max-w-[1100px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-neutral-400">
            © 2026 Ice Hockey Club at NC State, Inc. (EIN: 46-4129861). All rights reserved.
          </span>
          <span className="text-neutral-400">
            Mailing Address: 2610 Cates Avenue 4210, Raleigh, NC 27695-7295
          </span>
          <div className="flex gap-4">
            <Link href="/privacy" className="text-neutral-400 hover:text-white underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-neutral-400 hover:text-white underline">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
