import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { getRecipientOptions } from "@/lib/queries/chat";
import { RecipientSearch } from "@/components/chat/recipient-search";

export default async function NewConversationPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const { error } = await searchParams;
  const recipients = await getRecipientOptions(profile.id, profile.organization_id);

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-display text-2xl font-bold">New message</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        Message anyone in Excellence Movement — students, tutors, or admins. It&apos;s just
        between the two of you.
      </p>

      {error && <p className="text-destructive mt-4 text-sm">{error}</p>}

      <RecipientSearch recipients={recipients} />
    </div>
  );
}
