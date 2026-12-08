import { SubPageHeader, SubPageFooter } from "@/components/SubPageHeader";
import { ConfiguratorSection } from "@/components/sections/Configurator";

export default function Configurator() {
  return (
    <main id="main" className="min-h-screen bg-background">
      <SubPageHeader />
      <ConfiguratorSection />
      <SubPageFooter />
    </main>
  );
}
