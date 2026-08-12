import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <div className="min-h-dvh">
      <Navbar />
      <main className="mx-auto max-w-2xl px-6 py-20">
        <h1 className="font-display text-3xl font-bold">Privacy Policy</h1>
        <p className="text-muted-foreground mt-4 text-sm">
          Full policy text goes here before launch. Excellence Movement collects only what&apos;s
          needed to run tutorials, resources, and communication between students, tutors, and
          admins, and does not sell personal data to third parties.
        </p>
      </main>
      <Footer />
    </div>
  );
}
