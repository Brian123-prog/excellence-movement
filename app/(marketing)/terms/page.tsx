import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";

export const metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <div className="min-h-dvh">
      <Navbar />
      <main className="mx-auto max-w-2xl px-6 py-20">
        <h1 className="font-display text-3xl font-bold">Terms of Service</h1>
        <p className="text-muted-foreground mt-4 text-sm">
          Full terms go here before launch — acceptable use, account approval, content ownership
          for uploaded resources, and moderation rules for community and chat.
        </p>
      </main>
      <Footer />
    </div>
  );
}
