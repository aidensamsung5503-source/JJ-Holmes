import { Link } from "wouter";
import { ArrowLeft, FileText } from "lucide-react";
import { usePageMeta } from "@/lib/use-page-meta";

export default function Terms() {
  usePageMeta(
    "Terms of Service | JJ Holmes Borehole Pumps",
    "Terms of service for JJ Holmes Borehole Pumps — quotes, estimates, workmanship, warranties and payment terms for borehole and pump work.",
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
          <FileText className="w-4 h-4" />
          Legal
        </span>
        <h1 className="font-display text-step-6 lg:text-step-7 font-bold tracking-tightest mb-lg text-foreground">
          Terms of Service
        </h1>

        <div className="space-y-6 text-step-0 text-muted-foreground leading-relaxed">
          <p className="text-step--1 font-mono">Last updated: 4 December 2026</p>

          <p>
            These terms govern your use of the JJ Holmes Borehole Pumps website. By using this site you agree
            to them. If you do not agree, please do not use the site.
          </p>

          <h2 className="font-display text-step-2 font-bold text-foreground">Quotes &amp; proposals</h2>
          <p>
            Information on this site — including system descriptions, response times and technical specifications —
            is indicative. A binding quotation is only issued in writing after a site assessment or review of
            your commissioning form, and is valid for 30 days unless stated otherwise.
          </p>

          <h2 className="font-display text-step-2 font-bold text-foreground">No warranty from website content</h2>
          <p>
            Website content is provided &ldquo;as is&rdquo; for general information. While we take care to keep
            it accurate and current, we make no warranties about completeness or fitness for a particular
            purpose. Technical decisions should be based on a formal site assessment, not this website.
          </p>

          <h2 className="font-display text-step-2 font-bold text-foreground">Emergency response</h2>
          <p>
            Response-time targets (e.g. 2-hour emergency response in Gauteng) apply to clients under an
            active service-level agreement and depend on location, access and parts availability.
          </p>

          <h2 className="font-display text-step-2 font-bold text-foreground">Liability</h2>
          <p>
            To the extent permitted by law, JJ Holmes Borehole Pumps is not liable for indirect or
            consequential losses arising from use of this website. Nothing in these terms limits liability
            that cannot be limited under applicable South African law.
          </p>

          <h2 className="font-display text-step-2 font-bold text-foreground">Contact</h2>
          <p>
            Questions about these terms:{" "}
            <a href="mailto:william@jjholmesboreholepumps.co.za" className="text-primary hover:underline">william@jjholmesboreholepumps.co.za</a>
          </p>
        </div>
      </div>
    </main>
  );
}
