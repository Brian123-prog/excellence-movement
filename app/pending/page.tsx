import { redirect } from "next/navigation";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { logoutAction } from "@/app/(auth)/actions";

const COPY: Record<string, { title: string; body: string }> = {
  pending: {
    title: "Your account is awaiting approval",
    body: "An admin needs to approve your account before you can sign in. You'll be able to access your dashboard as soon as that happens — no need to register again.",
  },
  rejected: {
    title: "Your registration wasn't approved",
    body: "An admin reviewed your registration and didn't approve it. If you think this is a mistake, reach out to an Excellence Movement admin.",
  },
  suspended: {
    title: "Your account is suspended",
    body: "An admin has suspended this account. Reach out to an Excellence Movement admin if you believe this is a mistake.",
  },
};

export default async function PendingPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.status === "approved") redirect("/dashboard");

  const copy = COPY[profile.status] ?? COPY.pending!;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo variant="full" className="h-12 w-auto" />
      <div className="border-border bg-card max-w-md rounded-xl border p-8 shadow-sm">
        <h1 className="font-display text-xl font-bold">{copy.title}</h1>
        <p className="text-muted-foreground mt-3 text-sm">{copy.body}</p>
      </div>
      <form action={logoutAction}>
        <Button type="submit" variant="ghost" size="sm">
          Sign out
        </Button>
      </form>
    </main>
  );
}
