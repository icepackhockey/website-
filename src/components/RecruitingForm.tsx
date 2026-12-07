"use client";

import React, { useState } from "react";

const ENROLLMENT_OPTIONS = ["2026", "2027", "2028", "2029", "2030", "Other", "Graduate"];

const EMPTY = {
  first: "",
  last: "",
  email: "",
  phone: "",
  hsGradYear: "",
  dob: "",
  actSat: "",
  gpaWeighted: "",
  gpaUnweighted: "",
  classification: "",
  enrollment: [] as string[],
  status: "",
  major: "",
  profileLinks: "",
  comments: "",
};

export default function RecruitingForm() {
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const toggleEnrollment = (opt: string) =>
    setForm((f) => ({
      ...f,
      enrollment: f.enrollment.includes(opt)
        ? f.enrollment.filter((x) => x !== opt)
        : [...f.enrollment, opt],
    }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.enrollment.length === 0) {
      setError("Please select at least one expected enrollment year.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/recruiting/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Submission could not be completed. Please try again later.");
        return;
      }
      setDone(true);
    } catch {
      setError("Submission could not be completed. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  const label = "block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5";
  const input =
    "w-full px-3.5 py-2.5 rounded-lg border border-stone-300 bg-white focus:outline-none focus:border-[#e10600] focus:ring-2 focus:ring-[#e10600]/20 text-sm text-[#222222]";

  if (done) {
    return (
      <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center shadow-sm">
        <span className="text-[11px] font-bold uppercase tracking-widest text-[#e10600]">Received</span>
        <h2 className="font-heading text-4xl text-[#222222] mt-2">THANK YOU</h2>
        <p className="font-questrial text-sm text-[#555555] mt-3">
          Your recruiting information has been received. The Icepack staff will be in touch.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="bg-gradient-to-br from-stone-900 via-[#1f1717] to-stone-900 border-2 border-[#e10600] rounded-2xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#e10600]/15 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16"></div>
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 bg-[#e10600] text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
            <span>Join the Pack</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-5xl text-white leading-none">PLAYER RECRUITING</h2>
          <p className="font-questrial text-sm sm:text-base text-stone-300 max-w-2xl leading-relaxed">
            Interested in playing for NC State Icepack? Tell us about yourself and share your hockey profile. The coaching
            staff and recruiting team review every submission.
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-10 shadow-sm space-y-8">
        {/* Section: About you */}
        <div className="space-y-4">
          <div className="border-b-2 border-stone-100 pb-2 flex items-center justify-between">
            <h3 className="font-heading text-2xl text-[#222222]">About You</h3>
            <span className="text-xs text-stone-400 font-questrial">* Required</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
            <div>
              <label className={label} htmlFor="first">First Name *</label>
              <input id="first" required className={input} value={form.first} onChange={set("first")} />
            </div>
            <div>
              <label className={label} htmlFor="last">Last Name *</label>
              <input id="last" required className={input} value={form.last} onChange={set("last")} />
            </div>
            <div>
              <label className={label} htmlFor="email">Email *</label>
              <input id="email" required type="email" className={input} value={form.email} onChange={set("email")} />
            </div>
            <div>
              <label className={label} htmlFor="phone">Phone *</label>
              <input id="phone" required type="tel" className={input} value={form.phone} onChange={set("phone")} />
            </div>
            <div>
              <label className={label} htmlFor="dob">Date of Birth (MM/DD/YYYY) *</label>
              <input id="dob" required className={input} value={form.dob} onChange={set("dob")} />
            </div>
            <div>
              <label className={label} htmlFor="hsGradYear">High School Graduation Year *</label>
              <input
                id="hsGradYear"
                required
                inputMode="numeric"
                pattern="\d{4}"
                placeholder="YYYY"
                className={input}
                value={form.hsGradYear}
                onChange={set("hsGradYear")}
              />
            </div>
            <div>
              <label className={label} htmlFor="actSat">What is your ACT/SAT?</label>
              <input id="actSat" className={input} value={form.actSat} onChange={set("actSat")} />
            </div>
            <div>
              <label className={label} htmlFor="gpaWeighted">Weighted GPA</label>
              <input id="gpaWeighted" className={input} value={form.gpaWeighted} onChange={set("gpaWeighted")} />
            </div>
            <div>
              <label className={label} htmlFor="gpaUnweighted">Unweighted GPA</label>
              <input id="gpaUnweighted" className={input} value={form.gpaUnweighted} onChange={set("gpaUnweighted")} />
            </div>
          </div>
        </div>

        {/* Section: Plans */}
        <div className="space-y-4">
          <div className="border-b-2 border-stone-100 pb-2">
            <h3 className="font-heading text-2xl text-[#222222]">Your Plans</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
            <div>
              <label className={label} htmlFor="classification">Freshman or Transfer? *</label>
              <select id="classification" required className={input} value={form.classification} onChange={set("classification")}>
                <option value="">Select one</option>
                <option value="Freshman">Freshman</option>
                <option value="Transfer">Transfer</option>
              </select>
            </div>
            <div>
              <label className={label} htmlFor="major">Intended Major *</label>
              <input id="major" required className={input} value={form.major} onChange={set("major")} />
            </div>
            <div className="sm:col-span-2 bg-stone-50 border-l-4 border-[#e10600] rounded-lg p-4">
              <p className="font-questrial text-sm text-stone-700 leading-relaxed">
                If you took even 1 credit hour after HS graduation, NC State will view you as a transfer student, with no exceptions.  The requirements to complete core classes prior to applying become very important.  This helps you and us understand how you fit within the university&apos;s acceptance metrics.
              </p>
            </div>
            <div>
              <label className={label} htmlFor="status">Interested, Applied, or Accepted? *</label>
              <select id="status" required className={input} value={form.status} onChange={set("status")}>
                <option value="">Select one</option>
                <option value="Interested">Interested</option>
                <option value="Applied">Applied</option>
                <option value="Accepted">Accepted</option>
              </select>
            </div>
          </div>
          <div>
            <span className={label}>Expected Enrollment Year *</span>
            <div className="flex flex-wrap gap-2">
              {ENROLLMENT_OPTIONS.map((opt) => {
                const on = form.enrollment.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleEnrollment(opt)}
                    className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider border transition ${
                      on
                        ? "bg-[#e10600] border-[#e10600] text-white"
                        : "bg-white border-stone-300 text-stone-700 hover:border-[#e10600]"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section: Profile & links */}
        <div className="space-y-4">
          <div className="border-b-2 border-stone-100 pb-2">
            <h3 className="font-heading text-2xl text-[#222222]">Your Profile</h3>
          </div>
          <div>
            <label className={label} htmlFor="profileLinks">Elite Prospects Profile and Other Links *</label>
            <textarea
              id="profileLinks"
              required
              rows={3}
              placeholder="Elite Prospects URL, plus highlights or stats links"
              className={input}
              value={form.profileLinks}
              onChange={set("profileLinks")}
            />
          </div>
          <div>
            <label className={label} htmlFor="comments">Additional Comments</label>
            <textarea id="comments" rows={4} className={input} value={form.comments} onChange={set("comments")} />
          </div>
        </div>

        {error && (
          <p role="alert" className="text-[#e10600] font-semibold text-sm">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="font-questrial text-xs text-stone-500">
            Submissions go directly to the coaching staff and recruiting team.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="bg-[#e10600] hover:bg-[#c40500] text-white font-heading text-lg uppercase tracking-wider px-8 py-3 rounded-lg shadow-sm transition disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
}
