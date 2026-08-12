import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { submitCbtAttempt } from "@/lib/actions/cbt";
import { Button } from "@/components/ui/button";

type Question = {
  id: string;
  type: "multiple_choice" | "true_false" | "fill_blank";
  prompt: string;
  options: { id: string; text: string }[];
  points: number;
  position: number;
};

export default async function CbtAttemptPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const profile = await getCurrentProfile();
  const supabase = await createClient();

  const { data: cbt } = await supabase.from("cbts").select("*").eq("id", id).single();
  if (!cbt) redirect("/student/cbt");

  const { data: attempt } = await supabase
    .from("cbt_attempts")
    .select("*")
    .eq("cbt_id", id)
    .eq("student_id", profile!.id)
    .maybeSingle();

  if (attempt?.submitted_at) {
    return (
      <div className="mx-auto max-w-xl px-6 py-16 text-center">
        <CheckCircle2 className="text-success mx-auto" size={36} />
        <h1 className="font-display mt-4 text-2xl font-bold">{cbt.title} — completed</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          You scored {attempt.score} / {attempt.total_points} points.
        </p>
      </div>
    );
  }

  const { data: questions } = await supabase
    .from("public_cbt_questions")
    .select("*")
    .eq("cbt_id", id)
    .order("position")
    .returns<Question[]>();

  const submitWithId = submitCbtAttempt.bind(null, id);

  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <h1 className="font-display text-2xl font-bold">{cbt.title}</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        {cbt.duration_minutes} minutes · {(questions ?? []).length} questions
      </p>

      {error && <p className="text-destructive mt-4 text-sm">{decodeURIComponent(error)}</p>}

      <form action={submitWithId} className="mt-8 flex flex-col gap-6">
        {(questions ?? []).map((q, i) => (
          <fieldset key={q.id} className="border-border bg-card rounded-xl border p-5">
            <legend className="px-1 text-sm font-medium">
              {i + 1}. {q.prompt}
            </legend>
            <div className="mt-3 flex flex-col gap-2">
              {q.type === "true_false" ? (
                ["true", "false"].map((opt) => (
                  <label key={opt} className="flex items-center gap-2 text-sm capitalize">
                    <input type="radio" name={`question-${q.id}`} value={opt} required />
                    {opt}
                  </label>
                ))
              ) : q.type === "multiple_choice" ? (
                q.options.map((opt) => (
                  <label key={opt.id} className="flex items-center gap-2 text-sm">
                    <input type="radio" name={`question-${q.id}`} value={opt.id} required />
                    {opt.text}
                  </label>
                ))
              ) : (
                <input
                  type="text"
                  name={`question-${q.id}`}
                  required
                  className="border-border bg-background rounded-lg border px-3 py-2 text-sm"
                  placeholder="Your answer"
                />
              )}
            </div>
          </fieldset>
        ))}

        <Button type="submit" size="lg">
          Submit test
        </Button>
      </form>
    </main>
  );
}
