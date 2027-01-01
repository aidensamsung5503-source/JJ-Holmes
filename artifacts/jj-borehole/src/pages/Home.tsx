import { Navbar } from "@/components/sections/Navbar";
import { Hero } from "@/components/sections/Hero";
import { FilmBreak } from "@/components/sections/FilmBreak";
import { BrandMoment } from "@/components/sections/BrandMoment";
import { HudLabels } from "@/components/chrome/Hud";
import { TelemetryRail } from "@/components/chrome/TelemetryRail";
import { TickerBand, PhotoBand } from "@/components/chrome/Bands";
import { Stats } from "@/components/sections/Stats";
import { Services } from "@/components/sections/Services";
import { About } from "@/components/sections/About";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { Testimonials } from "@/components/sections/Testimonials";
import { SystemDesign } from "@/components/sections/SystemDesign";
import { Faq } from "@/components/sections/Faq";
import { Quote } from "@/components/sections/Quote";
import { Footer } from "@/components/sections/Footer";
import { FloatingWhatsApp } from "@/components/sections/FloatingWhatsApp";
import { WaterField } from "@/components/three/WaterField";

export default function Home() {
  return (
    <main id="main" className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-transparent">
      {/* One WebGL water-field fixed behind the whole page — every section
          floats on it as glass. See WaterField for the performance budget. */}
      <WaterField />
      <div className="grain-overlay" aria-hidden="true" />
      <HudLabels />
      <TelemetryRail />
      <Navbar />
      <Hero />
      <TickerBand />
      <FilmBreak />
      <BrandMoment />
      <Stats />
      <Services />
      <About />
      <SystemDesign />
      <FeaturedProjects />
      <Testimonials />
      <PhotoBand />
      <Faq />
      <Quote />
      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}
