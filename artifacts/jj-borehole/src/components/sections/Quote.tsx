"use client";

import { useState } from "react";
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

type Status = "idle" | "submitting" | "success" | "error" | "whatsapp";

const initialForm = {
  name: "",
  phone: "",
  email: "",
  serviceType: "drilling",
  location: "",
  message: "",
};

type FieldErrors = Partial<Record<keyof typeof initialForm, string>>;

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

const inputClass =
  "h-11 w-full rounded-lg border border-border bg-card px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary/50 focus:ring-2 focus:ring-primary/15 aria-[invalid=true]:border-destructive/60";
const labelClass =
  "mb-1.5 block font-mono text-[0.72rem] uppercase tracking-[0.16em] text-muted-foreground";

export function Quote() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState<Status>("idle");
  const [waUrl, setWaUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});

  const update = (field: keyof typeof initialForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!form.name.trim()) {
      next.name = "Enter your name so we know who to call.";
    }
    if (!form.phone.trim()) {
      next.phone = "Add a phone number — mobile or WhatsApp is fine.";
    } else if (form.phone.replace(/\D/g, "").length < 9) {
      next.phone = "That number looks short. Include the area code.";
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      next.email = "Check the email — it needs an @ and a domain.";
    }
    setErrors(next);
    return next;
  };

  const buildWhatsApp = () => {
    const label = serviceOptions.find((option) => option.value === form.serviceType)?.label ?? form.serviceType;
    const lines = [
      "Quote request via website:",
      `Name: ${form.name || "-"}`,
      `Phone: ${form.phone || "-"}`,
      form.email ? `Email: ${form.email}` : null,
      `Service: ${label}`,
      form.location ? `Location: ${form.location}` : null,
      form.message ? `Notes: ${form.message}` : null,
    ].filter(Boolean);
    return `https://wa.me/27697823969?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validate();
    const firstInvalid = Object.keys(validation)[0];
    if (firstInvalid) {
      document.getElementById(`quote-${firstInvalid}`)?.focus();
      return;
    }
    setStatus("submitting");
    setWaUrl(null);

    const apiUrl = import.meta.env.VITE_API_URL as string | undefined;

    // Static hosting (GitHub Pages): there is no backend to POST to, so hand
    // the enquiry straight to WhatsApp with every detail pre-filled — an
    // intentional flow, not an error. When VITE_API_URL is set (a real
    // backend exists), the fetch path below takes over.
    if (!apiUrl) {
      setWaUrl(buildWhatsApp());
      setStatus("whatsapp");
      return;
    }

    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (response.ok) {
        setStatus("success");
        setForm(initialForm);
      } else {
        setStatus("error");
        setWaUrl(buildWhatsApp());
      }
    } catch {
      setStatus("error");
      setWaUrl(buildWhatsApp());
    }
  };

  return (
    <section id="quote" className="bg-card py-20 lg:py-28" aria-labelledby="quote-heading">
      <div className="section-container">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <SectionHeading
              numeral="06"
              eyebrow="Start a project"
              title={<span id="quote-heading">Tell us about your site.</span>}
              description="A few details are enough for us to come back with a realistic scope and an indicative price. If it is urgent, message us — we will get back to you as soon as we possibly can."
            />

            <ul className="mt-8 space-y-3">
              {assurances.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-foreground/80">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-10 space-y-4 border-t border-border pt-8">
              <a
                href="https://wa.me/27697823969"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 text-sm font-medium text-foreground transition-colors hover:text-primary"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/[0.07] text-primary">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                </span>
                WhatsApp the team
              </a>
              <a
                href="mailto:william@jjholmesboreholepumps.co.za"
                className="flex min-w-0 items-center gap-3 break-all text-sm font-medium text-foreground transition-colors hover:text-primary"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/[0.07] text-primary">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </span>
                william@jjholmesboreholepumps.co.za
              </a>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-foreground/70">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                Alberton, Gauteng
              </div>
            </div>
          </div>

          <div
            className="rounded-2xl border border-border bg-background p-6 sm:p-8"
          >
            {status === "success" ? (
              <div
                role="status"
                aria-live="polite"
                className="flex min-h-[420px] flex-col items-center justify-center text-center"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/[0.08] text-primary">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-bold text-foreground">Request received.</h3>
                <p className="mt-2 max-w-sm text-[0.9375rem] leading-relaxed text-muted-foreground">
                  Thank you. A specialist will respond within one business day. For anything urgent, message us on WhatsApp or email the team.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="btn-outline mt-6 h-11 px-5 text-sm"
                >
                  Send another request
                </button>
              </div>
            ) : status === "whatsapp" ? (
              <div
                role="status"
                aria-live="polite"
                className="flex min-h-[420px] flex-col items-center justify-center text-center"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/[0.08] text-primary">
                  <MessageCircle className="h-7 w-7" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-bold text-foreground">
                  Your request is ready.
                </h3>
                <p className="mt-2 max-w-sm text-[0.9375rem] leading-relaxed text-muted-foreground">
                  Every detail you filled in is packed into a WhatsApp message — one tap and
                  it lands directly with the team.
                </p>
                <a
                  href={waUrl ?? "https://wa.me/27697823969"}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary mt-6 h-12 gap-2 px-6 text-[0.95rem]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Send via WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="btn-outline mt-3 h-11 px-5 text-sm"
                >
                  Edit the details
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="quote-name" className={labelClass}>
                      Full name *
                    </label>
                    <input
                      id="quote-name"
                      name="name"
                      required
                      value={form.name}
                      onChange={(event) => update("name", event.target.value)}
                      placeholder="Your name…"
                      className={inputClass}
                      autoComplete="name"
                      aria-invalid={errors.name ? true : undefined}
                      aria-describedby={errors.name ? "quote-name-error" : undefined}
                    />
                    {errors.name ? (
                      <p id="quote-name-error" role="alert" className="mt-1.5 text-[0.8125rem] font-medium text-destructive">
                        {errors.name}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <label htmlFor="quote-phone" className={labelClass}>
                      Phone *
                    </label>
                    <input
                      id="quote-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      required
                      value={form.phone}
                      onChange={(event) => update("phone", event.target.value)}
                      placeholder="082 000 0000"
                      className={inputClass}
                      autoComplete="tel"
                      aria-invalid={errors.phone ? true : undefined}
                      aria-describedby={errors.phone ? "quote-phone-error" : undefined}
                    />
                    {errors.phone ? (
                      <p id="quote-phone-error" role="alert" className="mt-1.5 text-[0.8125rem] font-medium text-destructive">
                        {errors.phone}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="quote-email" className={labelClass}>
                      Email
                    </label>
                    <input
                      id="quote-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      value={form.email}
                      onChange={(event) => update("email", event.target.value)}
                      placeholder="you@example.co.za"
                      className={inputClass}
                      autoComplete="email"
                      spellCheck={false}
                      autoCapitalize="none"
                      aria-invalid={errors.email ? true : undefined}
                      aria-describedby={errors.email ? "quote-email-error" : undefined}
                    />
                    {errors.email ? (
                      <p id="quote-email-error" role="alert" className="mt-1.5 text-[0.8125rem] font-medium text-destructive">
                        {errors.email}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <label htmlFor="quote-service" className={labelClass}>
                      Service
                    </label>
                    <select
                      id="quote-service"
                      name="serviceType"
                      value={form.serviceType}
                      onChange={(event) => update("serviceType", event.target.value)}
                      className={inputClass}
                    >
                      {serviceOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="quote-location" className={labelClass}>
                    Location / area
                  </label>
                  <input
                    id="quote-location"
                    name="location"
                    value={form.location}
                    onChange={(event) => update("location", event.target.value)}
                    placeholder="Suburb, farm or town"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="quote-message" className={labelClass}>
                    What do you need?
                  </label>
                  <textarea
                    id="quote-message"
                    name="message"
                    rows={4}
                    value={form.message}
                    onChange={(event) => update("message", event.target.value)}
                    placeholder="New borehole, pump replacement, solar upgrade — tell us what you know about the site."
                    className="w-full resize-none rounded-lg border border-border bg-card px-3.5 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                  />
                </div>

                {status === "error" ? (
                  <div
                    role="alert"
                    aria-live="polite"
                    className="rounded-lg border border-destructive/30 bg-destructive/[0.06] p-3.5 text-sm text-destructive"
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <div>
                        <p className="font-medium">We could not send that just now.</p>
                        <p className="mt-1 text-destructive/80">
                          Please try again, or{" "}
                          <a href={waUrl ?? "https://wa.me/27697823969"} target="_blank" rel="noreferrer" className="font-semibold underline">
                            send the same details on WhatsApp
                          </a>
                          .
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="btn-primary h-12 w-full justify-center gap-2 text-[0.95rem] disabled:opacity-60"
                >
                  {status === "submitting" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Sending request…
                    </>
                  ) : (
                    <>
                      Send request
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>

                <p className="text-center text-[0.8125rem] leading-relaxed text-muted-foreground">
                  We only use your details to respond to this enquiry.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
