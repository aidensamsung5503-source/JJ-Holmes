import { SubPageHeader, SubPageFooter } from "@/components/SubPageHeader";
import { ConfiguratorSection } from "@/components/sections/Configurator";
import { usePageMeta } from "@/lib/use-page-meta";

export default function Configurator() {
  usePageMeta(
    "Franklin AIM Pump Configurator | JJ Holmes Borehole Pumps",
    "Answer a few questions about your borehole and get a Franklin AIM driven-pump system estimate — powered by the official AIM tool. Estimate only, not a quote.",
  );
  return (
    <main id="main" className="min-h-screen bg-background">
      <SubPageHeader />
      <ConfiguratorSection />
      <SubPageFooter />
    </main>
  );
}
