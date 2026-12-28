import { Link, useParams } from "wouter";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { SubPageHeader, SubPageFooter } from "@/components/SubPageHeader";
import { journalBySlug, journalArticles } from "@/lib/journal";
import { usePageMeta } from "@/lib/use-page-meta";
import NotFound from "@/pages/not-found";

/**
 * A technical-journal article as a real, indexable page.
 * Body content is the same honest field note shown on the home page —
 * rendered here with Article structured data for search.
 */
export default function JournalArticle() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const article = journalBySlug(slug);

  usePageMeta(
    article
      ? `${article.title} | JJ Holmes Borehole Pumps`
      : "Article not found | JJ Holmes Borehole Pumps",
    article?.excerpt,
  );

  if (!article) return <NotFound />;

  const related = journalArticles.filter((a) => a.slug !== article.slug).slice(0, 2);

  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    author: { "@type": "Organization", name: "JJ Holmes field team" },
    publisher: {
      "@type": "Organization",
      name: "JJ Holmes Borehole Pumps",
      logo: {
        "@type": "ImageObject",
        url: "https://jjholmesboreholepumps.co.za/logo-light.png",
      },
    },
    datePublished: article.dateISO,
    dateModified: article.dateISO,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://jjholmesboreholepumps.co.za/journal/${article.slug}`,
    },
  };

  return (
    <main id="main" className="min-h-screen bg-background">
      <SubPageHeader />

      <article className="container mx-auto max-w-[42rem] px-4 pb-20 pt-10 sm:px-6 lg:pb-28">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
        />

        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to site
        </Link>

        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-primary/[0.07] px-3 py-1 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-primary">
              {article.category}
            </span>
            <span className="flex items-center gap-1.5 font-mono text-[0.72rem] uppercase tracking-[0.1em] text-muted-foreground">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {article.readTime}
            </span>
          </div>
          <h1 className="mt-5 font-display text-[1.9rem] font-bold leading-[1.12] tracking-tight text-foreground sm:text-[2.6rem]">
            {article.title}
          </h1>
          <p className="mt-4 border-l-2 border-primary/40 pl-4 text-[0.9375rem] leading-relaxed text-muted-foreground">
            {article.excerpt}
          </p>
          <p className="mt-5 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-muted-foreground">
            JJ Holmes field team · {article.date}
          </p>
        </header>

        <div className="mt-10 space-y-5 border-t border-border pt-8">
          {article.body.map((paragraph, index) => (
            <p key={index} className="text-[1.02rem] leading-[1.75] text-foreground/85">
              {paragraph}
            </p>
          ))}
        </div>

        <footer className="mt-10 border-t border-border pt-6">
          <p className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-muted-foreground">
            Questions about your borehole? WhatsApp the team — an engineer answers, not a call centre.
          </p>
        </footer>

        <nav aria-label="More field notes" className="mt-10 border-t border-border pt-8">
          <h2 className="font-display text-[1.15rem] font-bold tracking-tight text-foreground">
            More field notes
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {related.map((a) => (
              <Link
                key={a.slug}
                href={`/journal/${a.slug}`}
                className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/30"
              >
                <span className="rounded-full bg-primary/[0.07] px-3 py-1 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-primary">
                  {a.category}
                </span>
                <p className="mt-3 font-display text-[1.05rem] font-bold leading-snug tracking-tight text-foreground">
                  {a.title}
                </p>
                <span className="mt-3 inline-flex items-center gap-2 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-primary">
                  Read the note
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </nav>
      </article>

      <SubPageFooter />
    </main>
  );
}
