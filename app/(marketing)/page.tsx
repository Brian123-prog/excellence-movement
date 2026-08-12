import { Navbar } from "@/components/marketing/navbar";
import { Hero } from "@/components/marketing/hero";
import { About } from "@/components/marketing/about";
import { Features } from "@/components/marketing/features";
import { TutorsPreview } from "@/components/marketing/tutors-preview";
import { Testimonials } from "@/components/marketing/testimonials";
import { FAQ } from "@/components/marketing/faq";
import { Contact } from "@/components/marketing/contact";
import { Footer } from "@/components/marketing/footer";

export default function LandingPage() {
  return (
    <div className="min-h-dvh">
      <Navbar />
      <Hero />
      <About />
      <Features />
      <TutorsPreview />
      <Testimonials />
      <FAQ />
      <Contact />
      <Footer />
    </div>
  );
}
