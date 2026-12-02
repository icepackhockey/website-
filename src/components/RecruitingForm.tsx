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

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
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

  const inputClass =
    "w-full max-w-[370px] border border-[#cccccc] rounded px-3 py-2 text-[#222222] focus:outline-none focus:ring-2 focus:ring-[#e10600]";
  const textareaClass =
    "w-full max-w-[560px] border border-[#cccccc] rounded px-3 py-2 text-[#222222] focus:outline-none focus:ring-2 focus:ring-[#e10600]";
  const labelClass = "block font-semibold mb-1";

  if (done) {
    return (
      <div className="max-w-[700px] mx-auto py-12">
        <h2 className="font-heading text-3xl mb-4">THANK YOU</h2>
        <p>Your recruiting information has been received. The Icepack staff will be in touch.</p>
      </div>
    );
  }

  return (
    <div className="max-w-[700px] mx-auto py-4">
      <h2 className="font-heading text-3xl text-[#222222] mb-2">RECRUITING</h2>
      <p className="mb-8 text-sm">
        <span className="text-[#e10600]">*</span> Indicates required field
      </p>

      <form onSubmit={onSubmit} className="space-y-5">
        <fieldset>
          <legend className={labelClass}>
            Name <span className="text-[#e10600]">*</span>
          </legend>
          <div className="flex gap-3 flex-wrap">
            <input required aria-label="First name" placeholder="First" className={inputClass} value={form.first} onChange={set("first")} />
            <input required aria-label="Last name" placeholder="Last" className={inputClass} value={form.last} onChange={set("last")} />
          </div>
        </fieldset>

        <div>
          <label className={labelClass} htmlFor="email">
            Email <span className="text-[#e10600]">*</span>
          </label>
          <input id="email" required type="email" className={inputClass} value={form.email} onChange={set("email")} />
        </div>

        <div>
          <label className={labelClass} htmlFor="phone">
            Phone <span className="text-[#e10600]">*</span>
          </label>
          <input id="phone" required type="tel" className={inputClass} value={form.phone} onChange={set("phone")} />
        </div>

        <div>
          <label className={labelClass} htmlFor="hsGradYear">
            High School Graduation Year (In YYYY form) <span className="text-[#e10600]">*</span>
          </label>
          <input
            id="hsGradYear"
            required
            inputMode="numeric"
            pattern="\d{4}"
            className={inputClass}
            value={form.hsGradYear}
            onChange={set("hsGradYear")}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="dob">
            Date of Birth (MM/DD/YR) <span className="text-[#e10600]">*</span>
          </label>
          <input id="dob" required className={inputClass} value={form.dob} onChange={set("dob")} />
        </div>

        <fieldset>
          <legend className={labelClass}>
            Expected Enrollment Year <span className="text-[#e10600]">*</span>
          </legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {ENROLLMENT_OPTIONS.map((opt) => (
              <label key={opt} className="inline-flex items-center gap-2">
                <input type="checkbox" checked={form.enrollment.includes(opt)} onChange={() => toggleEnrollment(opt)} />
                {opt}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label className={labelClass} htmlFor="major">
            Intended Major <span className="text-[#e10600]">*</span>
          </label>
          <input id="major" required className={inputClass} value={form.major} onChange={set("major")} />
        </div>

        <div>
          <label className={labelClass} htmlFor="status">
            Interested, Applied, or Accepted? <span className="text-[#e10600]">*</span>
          </label>
          <input id="status" required className={inputClass} value={form.status} onChange={set("status")} />
        </div>

        <div>
          <label className={labelClass} htmlFor="profileLinks">
            Elite Prospects profile and any other links <span className="text-[#e10600]">*</span>
          </label>
          <textarea
            id="profileLinks"
            required
            rows={4}
            placeholder="Elite Prospects profile URL, plus any other links (highlights, stats pages, etc.)"
            className={textareaClass}
            value={form.profileLinks}
            onChange={set("profileLinks")}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="comments">
            Additional Comments
          </label>
          <textarea id="comments" rows={5} className={textareaClass} value={form.comments} onChange={set("comments")} />
        </div>

        {error && (
          <p role="alert" className="text-[#e10600] font-semibold">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="bg-[#e10600] text-white font-semibold px-6 py-3 rounded disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit"}
        </button>
      </form>
    </div>
  );
}
