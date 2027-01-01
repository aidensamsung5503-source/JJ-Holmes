"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import "@/styles/quote-sheet.css";

type Status = "idle" | "stamping" | "submitting" | "success" | "error" | "whatsapp";

const initialForm = {
  name: "",
  phone: "",
  email: "",
  serviceType: "drilling",
  location: "",
  message: "",
};

type FormState = typeof initialForm;
type FieldErrors = Partial<Record<keyof FormState, string>>;

const serviceOptions = [
  { value: "drilling", label: "Borehole drilling" },
  { value: "installation", label: "Pump installation" },
  { value: "solar", label: "Solar pump system" },
  { value: "testing", label: "Borehole testing" },
  { value: "repairs", label: "Repairs & maintenance" },
  { value: "tanks", label: "Water tank supply" },
];

const assurances = [
  "A written response within one business day",
  "No obligation and no call-centre handover",
  "Site survey arranged at a time that suits you",
];

/**
 * Letterhead identity, computed once per mount — SAST (UTC+2, no DST),
 * the time the Alberton office prints in. The REF is a deterministic
 * hash of the calendar date: a stable per-day reference LABEL, not a
 * claim about a quote or job number.
 */
function documentIdentity(): { ref: string; date: string } {
  const sast = new Date(Date.now() + 2 * 3_600_000);
  const y = sast.getUTCFullYear();
  const m = String(sast.getUTCMonth() + 1).padStart(2, "0");
  const d = sast.getUTCDate();
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  let hash = 2166136261;
  const key = `${y}-${m}-${d}`;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const digits = String((hash >>> 0) % 10000).padStart(4, "0");
  return {
    ref: `JJH-${y}${m}-${digits}`,
    date: `${String(d).padStart(2, "0")} ${months[sast.getUTCMonth()]} ${y}`,
  };
}

/* Per-field checks — the shipped error copy, unchanged. */
function checkField(field: "name" | "phone" | "email", data: FormState): string | undefined {
  if (field === "name") {
    if (!data.name.trim()) return "Enter your name so we know who to call.";
  }
  if (field === "phone") {
    if (!data.phone.trim()) return "Add a phone number — mobile or WhatsApp is fine.";
    if (data.phone.replace(/\D/g, "").length < 9) return "That number looks short. Include the area code.";
  }
  if (field === "email") {
    if (data.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email.trim())) {
      return "Check the email — it needs an @ and a domain.";
    }
  }
  return undefined;
}

export function Quote() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [status, setStatus] = useState<Status>("idle");
  const [waUrl, setWaUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  /* what was actually submitted — the filed copy + call-back line keep
     showing it even after a successful send clears the form */
  const [sent, setSent] = useState<FormState>(initialForm);
  const [stampText, setStampText] = useState("SIGNED & SENT");

  const submitTimer = useRef<number | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const identity = useMemo(() => documentIdentity(), []);

  /* a pending signature must not outlive the section */
  useEffect(() => {
    return () => {
      if (submitTimer.current !== null) window.clearTimeout(submitTimer.current);
    };
  }, []);

  /* keep focus with the state: the terminal strip, or the inline error */
  useEffect(() => {
    if (status === "whatsapp" || status === "success") {
      stripRef.current?.focus({ preventScroll: true });
    }
    if (status === "error") {
      errorRef.current?.focus({ preventScroll: true });
    }
  }, [status]);

  const update = (field: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  /* validate on blur, never on keystroke before the first blur */
  const blurValidate = (field: "name" | "phone" | "email") => {
    const message = checkField(field, form);
    setErrors((current) => {
      const next = { ...current };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    (["name", "phone", "email"] as const).forEach((field) => {
      const message = checkField(field, form);
      if (message) next[field] = message;
    });
    setErrors(next);
    return next;
  };

  const buildWhatsApp = (data: FormState) => {
    const label = serviceOptions.find((option) => option.value === data.serviceType)?.label ?? data.serviceType;
    const lines = [
      "Quote request via website:",
      `Name: ${data.name || "-"}`,
      `Phone: ${data.phone || "-"}`,
      data.email ? `Email: ${data.email}` : null,
      `Service: ${label}`,
      data.location ? `Location: ${data.location}` : null,
      data.message ? `Notes: ${data.message}` : null,
    ].filter(Boolean);
    return `https://wa.me/27697823969?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  /* — the existing submission mechanism, unchanged —
     Static hosting (GitHub Pages): there is no backend to POST to, so hand
     the enquiry straight to WhatsApp with every detail pre-filled — an
     intentional flow, not an error. When VITE_API_URL is set (a real
     backend exists), the fetch path below takes over. */
  const runSubmission = async (snapshot: FormState) => {
    setStatus("submitting");
    setWaUrl(null);

    const apiUrl = import.meta.env.VITE_API_URL as string | undefined;

    if (!apiUrl) {
      setWaUrl(buildWhatsApp(snapshot));
      setStatus("whatsapp");
      return;
    }

    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(snapshot),
      });
      if (response.ok) {
        setStatus("success");
        setForm(initialForm);
      } else {
        setStatus("error");
        setWaUrl(buildWhatsApp(snapshot));
      }
    } catch {
      setStatus("error");
      setWaUrl(buildWhatsApp(snapshot));
    }
  };

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "stamping" || status === "submitting") return;

    const validation = validate();
    const firstInvalid = Object.keys(validation)[0];
    if (firstInvalid) {
      document.getElementById(`quote-${firstInvalid}`)?.focus();
      return;
    }

    /* the SIGN & SEND moment: stamp first, then the mechanism above */
    const snapshot = { ...form };
    setSent(snapshot);
    setStampText(import.meta.env.VITE_API_URL ? "SIGNED & SENT" : "SIGNED & READY");
    setStatus("stamping");
    submitTimer.current = window.setTimeout(() => {
      void runSubmission(snapshot);
    }, 420);
  };

  const busy = status === "stamping" || status === "submitting";
  const terminal = status === "whatsapp" || status === "success";
  const filedService = serviceOptions.find((option) => option.value === sent.serviceType)?.label ?? sent.serviceType;
  const copyRows = (
    [
      ["Full name", sent.name],
      ["Phone", sent.phone],
      sent.email ? ["Email", sent.email] : null,
      ["Work required", filedService],
      sent.location ? ["Location / town", sent.location] : null,
      ["What you need", sent.message],
    ].filter(Boolean) as Array<[string, string]>
  );

  return (
    <section id="quote" className="py-20 lg:py-28" aria-labelledby="quote-heading">
      <div className="section-container">
        <SectionHeading
          numeral="06"
          eyebrow="Start a project"
          align="center"
          title={<span id="quote-heading">Tell us about your site.</span>}
          description="A few details are enough for us to come back with a realistic scope and an indicative price. If it is urgent, message us — we will get back to you as soon as we possibly can."
        />

        <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-2.5">
          {assurances.map((item) => (
            <li key={item} className="flex items-center gap-2 text-[0.83rem] text-foreground/75">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>

        {/* THE SHEET — one printed document on the dark field */}
        <div className="qs-sheet">
          <header className="qs-head">
            <img
              src={`${import.meta.env.BASE_URL}logo.png`}
              alt=""
              className="qs-logo"
              width={1164}
              height={544}
              loading="eager"
              decoding="async"
            />
            <div className="qs-doc">
              <p className="qs-doctype">Site visit request · Quotation</p>
              <p className="qs-docref">
                REF {identity.ref}
                <span aria-hidden="true"> · </span>
                {identity.date}
              </p>
            </div>
          </header>

          <div className="qs-rule" aria-hidden="true" />

          <p className="qs-entity">
            <span>JJ Holmes Borehole Pumps (Pty) Ltd</span>
            <span>Alberton, Gauteng · Mon–Fri 08:00–17:00</span>
          </p>

          {terminal ? (
            <div>
              <dl className="qs-copy">
                {copyRows.map(([label, value]) => (
                  <div key={label} className="qs-copy-row">
                    <dt className="qs-copy-label">{label}</dt>
                    <dd className="qs-copy-value">{value.trim() ? value : "—"}</dd>
                  </div>
                ))}
              </dl>

              {status === "whatsapp" ? (
                <div ref={stripRef} tabIndex={-1} role="status" className="qs-strip">
                  <h3 className="qs-strip-title">Signed &amp; ready.</h3>
                  <p className="qs-strip-body">
                    Every detail you filled in is packed into a WhatsApp message — one tap and
                    it lands directly with the team.
                  </p>
                  <a href={waUrl ?? "https://wa.me/27697823969"} target="_blank" rel="noreferrer" className="qs-send">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Send via WhatsApp
                  </a>
                  <div>
                    <button type="button" onClick={() => setStatus("idle")} className="qs-strip-ghost">
                      Edit the details
                    </button>
                  </div>
                </div>
              ) : (
                <div ref={stripRef} tabIndex={-1} role="status" className="qs-strip">
                  <h3 className="qs-strip-title">Request received.</h3>
                  <p className="qs-strip-body">
                    Thank you — a specialist will respond within one business day. We&rsquo;ll call
                    you back on <strong className="qs-strip-strong">{sent.phone.trim() || "your number"}</strong>{" "}
                    — office hours Mon–Fri 08:00–17:00.
                  </p>
                  <a href={buildWhatsApp(sent)} target="_blank" rel="noreferrer" className="qs-send">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Or WhatsApp us now
                  </a>
                  <div>
                    <button type="button" onClick={() => setStatus("idle")} className="qs-strip-ghost">
                      Send another request
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              noValidate
              className="qs-form"
              aria-busy={busy ? true : undefined}
            >
              <div className="qs-body">
                <div className="qs-field">
                  <label htmlFor="quote-name" className="qs-label">
                    <span>Full name</span>
                    <span className="qs-marker">Required</span>
                  </label>
                  <input
                    id="quote-name"
                    name="name"
                    required
                    value={form.name}
                    onChange={(event) => update("name", event.target.value)}
                    onBlur={() => blurValidate("name")}
                    placeholder="Your name…"
                    className="qs-input"
                    autoComplete="name"
                    aria-invalid={errors.name ? true : undefined}
                    aria-describedby={errors.name ? "quote-name-error" : undefined}
                  />
                  {errors.name ? (
                    <p id="quote-name-error" role="alert" className="qs-error">
                      {errors.name}
                    </p>
                  ) : null}
                </div>

                <div className="qs-field">
                  <label htmlFor="quote-phone" className="qs-label">
                    <span>Phone</span>
                    <span className="qs-marker">Required</span>
                  </label>
                  <input
                    id="quote-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    required
                    value={form.phone}
                    onChange={(event) => update("phone", event.target.value)}
                    onBlur={() => blurValidate("phone")}
                    placeholder="082 000 0000"
                    className="qs-input"
                    autoComplete="tel"
                    aria-invalid={errors.phone ? true : undefined}
                    aria-describedby={errors.phone ? "quote-phone-error" : undefined}
                  />
                  {errors.phone ? (
                    <p id="quote-phone-error" role="alert" className="qs-error">
                      {errors.phone}
                    </p>
                  ) : null}
                </div>

                <div className="qs-field">
                  <label htmlFor="quote-location" className="qs-label">
                    <span>Location / town</span>
                    <span className="qs-marker">Optional</span>
                  </label>
                  <input
                    id="quote-location"
                    name="location"
                    value={form.location}
                    onChange={(event) => update("location", event.target.value)}
                    placeholder="Suburb, farm or town"
                    className="qs-input"
                  />
                </div>

                <div className="qs-field">
                  <label htmlFor="quote-email" className="qs-label">
                    <span>Email</span>
                    <span className="qs-marker">Optional</span>
                  </label>
                  <input
                    id="quote-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    value={form.email}
                    onChange={(event) => update("email", event.target.value)}
                    onBlur={() => blurValidate("email")}
                    placeholder="you@example.co.za"
                    className="qs-input"
                    autoComplete="email"
                    spellCheck={false}
                    autoCapitalize="none"
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={errors.email ? "quote-email-error" : undefined}
                  />
                  {errors.email ? (
                    <p id="quote-email-error" role="alert" className="qs-error">
                      {errors.email}
                    </p>
                  ) : null}
                </div>

                <div className="qs-field qs-field--full">
                  <label htmlFor="quote-message" className="qs-label">
                    <span>What do you need?</span>
                  </label>
                  <textarea
                    id="quote-message"
                    name="message"
                    rows={3}
                    value={form.message}
                    onChange={(event) => update("message", event.target.value)}
                    placeholder="New borehole, pump replacement, solar upgrade — tell us what you know about the site."
                    className="qs-input qs-textarea"
                  />
                </div>

                <fieldset className="qs-field qs-field--full qs-work">
                  <legend className="qs-label">
                    <span>Work required</span>
                  </legend>
                  <div className="qs-ticks">
                    {serviceOptions.map((option) => (
                      <label key={option.value} className="qs-tick">
                        <input
                          type="radio"
                          name="serviceType"
                          value={option.value}
                          checked={form.serviceType === option.value}
                          onChange={(event) => update("serviceType", event.target.value)}
                          className="qs-tick-input"
                        />
                        <span className="qs-tick-box" aria-hidden="true" />
                        <span className="qs-tick-text">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>

              {status === "error" ? (
                <div ref={errorRef} tabIndex={-1} role="alert" className="qs-error-banner">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="qs-error-banner-title">We could not send that just now.</p>
                    <p className="qs-error-banner-body">
                      Please try again, or{" "}
                      <a
                        href={waUrl ?? "https://wa.me/27697823969"}
                        target="_blank"
                        rel="noreferrer"
                      >
                        send the same details on WhatsApp
                      </a>
                      .
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="qs-actions">
                <button
                  type="submit"
                  disabled={busy}
                  aria-busy={busy ? true : undefined}
                  className="qs-send"
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      {status === "stamping" ? "Signing…" : "Sending request…"}
                    </>
                  ) : (
                    <>
                      Sign &amp; send
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>

                <p className="qs-fine">
                  We only use your details to respond to this enquiry.
                </p>
              </div>
            </form>
          )}

          {busy || terminal ? (
            <span className="qs-stamp is-on" aria-hidden="true">
              {stampText}
            </span>
          ) : null}
        </div>

        <div className="qs-contacts">
          <a href="https://wa.me/27697823969" target="_blank" rel="noreferrer" className="qs-contact">
            <span className="qs-contact-chip">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
            </span>
            WhatsApp the team
          </a>
          <a href="mailto:william@jjholmesboreholepumps.co.za" className="qs-contact">
            <span className="qs-contact-chip">
              <Mail className="h-4 w-4" aria-hidden="true" />
            </span>
            william@jjholmesboreholepumps.co.za
          </a>
          <span className="qs-contact qs-contact--static">
            <span className="qs-contact-chip">
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </span>
            Alberton, Gauteng
          </span>
        </div>
      </div>
    </section>
  );
}
