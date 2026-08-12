import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function DashboardCard({
  title,
  viewAllHref,
  className,
  children,
}: {
  title: string;
  viewAllHref?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("border-border bg-card rounded-xl border p-5 shadow-sm", className)}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold">{title}</h2>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="text-muted-foreground hover:text-primary flex items-center gap-1 text-xs font-medium"
          >
            View all <ArrowRight size={12} />
          </Link>
        )}
      </div>
      {children}
    </div>
  );
}

export function EmptyState({ label }: { label: string }) {
  return <p className="text-muted-foreground py-6 text-center text-sm">{label}</p>;
}
