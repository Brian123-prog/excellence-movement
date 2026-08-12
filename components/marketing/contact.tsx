import { Mail } from "lucide-react";
import { ContactForm } from "@/components/marketing/contact-form";

export function Contact() {
  return (
    <section id="contact" className="bg-muted/40 px-6 py-24">
      <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-start">
        <div>
          <p className="text-primary text-sm font-semibold">Contact</p>
          <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">Get in touch</h2>
          <p className="text-muted-foreground mt-4 text-sm">
            Questions about registration, courses, or partnering with Excellence Movement?
            Send a message and an admin will follow up.
          </p>
          <div className="text-muted-foreground mt-6 flex items-center gap-2 text-sm">
            <Mail size={16} className="text-primary" />
            hello@excellencemovement.app
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
