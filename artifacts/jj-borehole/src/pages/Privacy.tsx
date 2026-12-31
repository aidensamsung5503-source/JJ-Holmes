import { Link } from "wouter";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { usePageMeta } from "@/lib/use-page-meta";

export default function Privacy() {
  usePageMeta(
    "Privacy Policy | JJ Holmes Borehole Pumps",
    "How JJ Holmes Borehole Pumps handles your personal information — POPIA-compliant data handling for quotes, site visits and job records.",
  );
  return (
    <main id="main" className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute inset-0 tech-grid opacity-[0.02] pointer-events-none" />
      <div className="container mx-auto section-py relative z-10 max-w-3xl">
        <Link href="/" className="btn-ghost gap-2 inline-flex mb-lg">
          <ArrowLeft className="w-4 h-4" />
          Back to site
        </Link>

        <span className="section-header-eyebrow">
          <ShieldCheck className="w-4 h-4" />
          POPIA Compliant
        </span>
        <h1 className="font-display text-step-6 lg:text-step-7 font-bold tracking-tightest mb-lg text-foreground">
          Privacy Policy
        </h1>

        <div className="space-y-6 text-step-0 text-muted-foreground leading-relaxed">
          <p className="text-step--1 font-mono">Last updated: 4 December 2026</p>

          <p>
            JJ Holmes Borehole Pumps (&ldquo;we&rdquo;, &ldquo;us&rdquo;) respects your privacy and processes
            personal information in line with South Africa&rsquo;s Protection of Personal Information Act
            (POPIA, Act 4 of 2013).
          </p>

          <h2 className="font-display text-step-2 font-bold text-foreground">What we collect</h2>
          <p>
            When you submit our commissioning/quote form we collect the details you provide — name, phone
            number, email address, company, site location (province, area, coordinates) and project
            requirements. When you contact us by phone, email or WhatsApp we keep a record of the
            correspondence so we can respond and keep job history.
          </p>

          <h2 className="font-display text-step-2 font-bold text-foreground">How we use it</h2>
          <p>
            Solely to respond to your enquiry, prepare technical proposals and quotations, deliver services
            you requested, and — where you subscribed — send technical briefings. We do not sell your
            information to third parties. Information is shared only with service providers who process it on
            our behalf (e.g. email delivery) under confidentiality obligations.
          </p>

          <h2 className="font-display text-step-2 font-bold text-foreground">How long we keep it</h2>
          <p>
            Enquiry records are kept for as long as the business relationship lasts, plus any period required
            by tax and accounting law (typically 5 years), after which they are securely deleted.
          </p>

          <h2 className="font-display text-step-2 font-bold text-foreground">Your rights</h2>
          <p>
            Under POPIA you may request access to, correction of, or deletion of your personal information,
            and object to processing. To exercise these rights, or if you have a complaint, contact our
            information officer at{" "}
            <a href="mailto:william@jjholmesboreholepumps.co.za" className="text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary">william@jjholmesboreholepumps.co.za</a>. You may
            also lodge a complaint with the Information Regulator (South Africa).
          </p>

          <h2 className="font-display text-step-2 font-bold text-foreground">Security</h2>
          <p>
            We apply appropriate technical and organisational measures to protect your information against
            loss, unauthorised access and disclosure.
          </p>
        </div>
      </div>
    </main>
  );
}
