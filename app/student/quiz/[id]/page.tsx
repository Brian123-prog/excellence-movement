import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { submitDailyQuiz } from "@/lib/actions/daily-quiz";
import { Button } from "@/components/ui/button";

type Question = {
  id: string;
  type: "multiple_choice" | "true_false" | "fill_blank";
  prompt: string;
  options: { id: string; text: string }[];
  points: number;
  position: number;
};

export default async function DailyQuizPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();

  const { data: quiz } = await supabase.from("daily_quizzes").select("*").eq("id", id).single();
  if (!quiz) redirect("/student");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: existingAttempt } = await supabase
    .from("daily_quiz_attempts")
    .select("score")
    .eq("quiz_id", id)
    .eq("student_id", user!.id)
    .maybeSingle();

  if (existingAttempt) redirect(`/student?quizScore=${existingAttempt.score}`);

  const { data: questions } = await supabase
    .from("public_daily_quiz_questions")
    .select("*")
    .eq("quiz_id", id)
    .order("position")
    .returns<Question[]>();

  const submitWithId = submitDailyQuiz.bind(null, id);

  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <h1 className="font-display text-2xl font-bold">{quiz.title}</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        Answer every question, then submit — you only get one attempt.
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
          Submit quiz
        </Button>
      </form>
    </main>
  );
}
