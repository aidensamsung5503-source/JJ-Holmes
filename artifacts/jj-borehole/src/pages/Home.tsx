import { Navbar } from "@/components/sections/Navbar";
import { Hero } from "@/components/sections/Hero";
import { MegaType } from "@/components/sections/MegaType";
import { Stats } from "@/components/sections/Stats";
import { Services } from "@/components/sections/Services";
import { About } from "@/components/sections/About";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { PhotoMarquee } from "@/components/sections/PhotoMarquee";
import { WorkGallery } from "@/components/sections/WorkGallery";
import { SystemDesign } from "@/components/sections/SystemDesign";
import { ConfiguratorSection } from "@/components/sections/Configurator";
import { Testimonials } from "@/components/sections/Testimonials";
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
      <MegaType />
      <Stats />
      <Services />
      <About />
      <FeaturedProjects />
      <PhotoMarquee />
      <WorkGallery />
      <SystemDesign />
      <ConfiguratorSection />
      <Testimonials />
      <Faq />
      <Blog />
      <Quote />
      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}
