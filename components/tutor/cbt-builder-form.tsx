"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import type { CbtQuestionType } from "@/lib/types/dashboard";

type DraftQuestion = {
  key: string;
  type: CbtQuestionType;
  prompt: string;
  options: { id: string; text: string }[];
  correctAnswer: string;
  points: number;
};

function newQuestion(): DraftQuestion {
  return {
    key: crypto.randomUUID(),
    type: "multiple_choice",
    prompt: "",
    options: [
      { id: crypto.randomUUID(), text: "" },
      { id: crypto.randomUUID(), text: "" },
    ],
    correctAnswer: "",
    points: 1,
  };
}

export function CbtBuilderForm({ organizationId }: { organizationId: string }) {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [duration, setDuration] = React.useState(30);
  const [questions, setQuestions] = React.useState<DraftQuestion[]>([newQuestion()]);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  function updateQuestion(key: string, patch: Partial<DraftQuestion>) {
    setQuestions((qs) => qs.map((q) => (q.key === key ? { ...q, ...patch } : q)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) return setError("Give the test a title.");
    for (const q of questions) {
      if (!q.prompt.trim()) return setError("Every question needs a prompt.");
      if (!q.correctAnswer) return setError(`Set the correct answer for: "${q.prompt.slice(0, 40)}"`);
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not signed in.");

      const { data: cbt, error: cbtError } = await supabase
        .from("cbts")
        .insert({
          organization_id: organizationId,
          tutor_id: user.id,
          title,
          description: description || null,
          duration_minutes: duration,
        })
        .select("id")
        .single();
      if (cbtError || !cbt) throw cbtError ?? new Error("Could not create test.");

      const rows = questions.map((q, i) => ({
        cbt_id: cbt.id,
        type: q.type,
        prompt: q.prompt,
        options: q.type === "multiple_choice" ? q.options.filter((o) => o.text.trim()) : [],
        correct_answer: q.correctAnswer,
        points: q.points,
        position: i,
      }));

      const { error: qError } = await supabase.from("cbt_questions").insert(rows);
      if (qError) throw qError;

      router.push("/tutor/cbt");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="border-border bg-card flex flex-col gap-4 rounded-xl border p-5">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="border-border bg-background rounded-lg border px-3 py-2 text-sm outline-none"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="border-border bg-background rounded-lg border px-3 py-2 text-sm outline-none"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Duration (minutes)</label>
          <input
            type="number"
            min={5}
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="border-border bg-background w-32 rounded-lg border px-3 py-2 text-sm outline-none"
          />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {questions.map((q, i) => (
          <div key={q.key} className="border-border bg-card rounded-xl border p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold">Question {i + 1}</p>
              <div className="flex items-center gap-3">
                <select
                  value={q.type}
                  onChange={(e) =>
                    updateQuestion(q.key, { type: e.target.value as CbtQuestionType, correctAnswer: "" })
                  }
                  className="border-border bg-background rounded-lg border px-2 py-1 text-xs outline-none"
                >
                  <option value="multiple_choice">Multiple choice</option>
                  <option value="true_false">True / False</option>
                  <option value="fill_blank">Fill in the blank</option>
                </select>
                {questions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setQuestions((qs) => qs.filter((x) => x.key !== q.key))}
                    className="text-destructive"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>

            <input
              value={q.prompt}
              onChange={(e) => updateQuestion(q.key, { prompt: e.target.value })}
              placeholder="Question prompt"
              className="border-border bg-background mt-3 w-full rounded-lg border px-3 py-2 text-sm outline-none"
            />

            <div className="mt-3 flex flex-col gap-2">
              {q.type === "multiple_choice" &&
                q.options.map((opt, oi) => (
                  <div key={opt.id} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct-${q.key}`}
                      checked={q.correctAnswer === opt.id}
                      onChange={() => updateQuestion(q.key, { correctAnswer: opt.id })}
                    />
                    <input
                      value={opt.text}
                      onChange={(e) =>
                        updateQuestion(q.key, {
                          options: q.options.map((o, idx) => (idx === oi ? { ...o, text: e.target.value } : o)),
                        })
                      }
                      placeholder={`Option ${oi + 1}`}
                      className="border-border bg-background flex-1 rounded-lg border px-3 py-1.5 text-sm outline-none"
                    />
                  </div>
                ))}
              {q.type === "multiple_choice" && (
                <button
                  type="button"
                  onClick={() =>
                    updateQuestion(q.key, {
                      options: [...q.options, { id: crypto.randomUUID(), text: "" }],
                    })
                  }
                  className="text-primary self-start text-xs font-medium"
                >
                  + Add option
                </button>
              )}

              {q.type === "true_false" && (
                <div className="flex gap-4">
                  {["true", "false"].map((v) => (
                    <label key={v} className="flex items-center gap-2 text-sm capitalize">
                      <input
                        type="radio"
                        name={`correct-${q.key}`}
                        checked={q.correctAnswer === v}
                        onChange={() => updateQuestion(q.key, { correctAnswer: v })}
                      />
                      {v}
                    </label>
                  ))}
                </div>
              )}

              {q.type === "fill_blank" && (
                <input
                  value={q.correctAnswer}
                  onChange={(e) => updateQuestion(q.key, { correctAnswer: e.target.value })}
                  placeholder="Correct answer"
                  className="border-border bg-background rounded-lg border px-3 py-2 text-sm outline-none"
                />
              )}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <label className="text-muted-foreground text-xs">Points</label>
              <input
                type="number"
                min={1}
                value={q.points}
                onChange={(e) => updateQuestion(q.key, { points: Number(e.target.value) })}
                className="border-border bg-background w-20 rounded-lg border px-2 py-1 text-xs outline-none"
              />
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={() => setQuestions((qs) => [...qs, newQuestion()])}
          className="border-border text-muted-foreground hover:border-primary/40 hover:text-primary flex items-center justify-center gap-2 rounded-xl border border-dashed py-4 text-sm font-medium"
        >
          <Plus size={16} /> Add question
        </button>
      </div>

      {error && <p className="text-destructive text-sm">{error}</p>}

      <Button type="submit" disabled={saving} size="lg" className="self-start">
        {saving ? "Creating…" : "Create test"}
      </Button>
    </form>
  );
}
