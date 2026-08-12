import Link from "next/link";
import { Sparkles, CheckCircle2 } from "lucide-react";
import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { Button } from "@/components/ui/button";
import type { DailyQuizRow } from "@/lib/types/dashboard";

export function DailyQuizCard({
  quiz,
  attempted,
  score,
}: {
  quiz: DailyQuizRow | null;
  attempted: boolean;
  score: number | null;
}) {
  return (
    <DashboardCard title="Daily quiz">
      {!quiz ? (
        <p className="text-muted-foreground py-6 text-center text-sm">
          No quiz posted for today yet — check back soon.
        </p>
      ) : attempted ? (
        <div className="flex flex-col items-center gap-2 py-4 text-center">
          <CheckCircle2 className="text-success" size={28} />
          <p className="text-sm font-medium">Completed today&apos;s quiz</p>
          <p className="text-muted-foreground text-xs">Scored {score} points</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <Sparkles className="text-accent" size={28} />
          <p className="text-sm font-medium">{quiz.title}</p>
          <Button asChild size="sm">
            <Link href={`/student/quiz/${quiz.id}`}>Take today&apos;s quiz</Link>
          </Button>
        </div>
      )}
    </DashboardCard>
  );
}
