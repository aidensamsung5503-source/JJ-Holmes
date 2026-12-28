import { Navbar } from "@/components/sections/Navbar";
import { Hero } from "@/components/sections/Hero";
import { Descent } from "@/components/sections/Descent";
import { FleetBand } from "@/components/sections/FleetBand";
import { MegaType } from "@/components/sections/MegaType";
import { Stats } from "@/components/sections/Stats";
import { Services } from "@/components/sections/Services";
import { About } from "@/components/sections/About";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { PhotoMarquee } from "@/components/sections/PhotoMarquee";
import { WorkGallery } from "@/components/sections/WorkGallery";
import { Testimonials } from "@/components/sections/Testimonials";
import { SystemDesign } from "@/components/sections/SystemDesign";
import { ConfiguratorSection } from "@/components/sections/Configurator";
import { Faq } from "@/components/sections/Faq";
import { Blog } from "@/components/sections/Blog";
import { Quote } from "@/components/sections/Quote";
import { Footer } from "@/components/sections/Footer";
import { FloatingWhatsApp } from "@/components/sections/FloatingWhatsApp";

export default function Home() {
  return (
    <main id="main" className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-background">
      <Navbar />
      <Hero />
      <Descent />
      <FleetBand />
      <MegaType />
      <Stats />
      <Services />
      <About />
      <FeaturedProjects />
      <PhotoMarquee />
      <WorkGallery />
      <Testimonials />
      <SystemDesign />
      <ConfiguratorSection />
      <Faq />
      <Blog />
      <Quote />
      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}
