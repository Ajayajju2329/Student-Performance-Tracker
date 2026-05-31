import { cva, type VariantProps } from "class-variance-authority";
import { Badge } from "@/components/ui/badge";

const riskVariants = cva("font-semibold", {
  variants: {
    level: {
      low: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 hover:bg-emerald-100",
      medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 hover:bg-amber-100",
      high: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400 hover:bg-rose-100",
    },
  },
  defaultVariants: {
    level: "low",
  },
});

export function RiskBadge({ level }: { level: "low" | "medium" | "high" }) {
  return (
    <Badge variant="outline" className={riskVariants({ level })}>
      {level.charAt(0).toUpperCase() + level.slice(1)} Risk
    </Badge>
  );
}

const gradeVariants = cva("font-bold min-w-[2.5rem] flex justify-center", {
  variants: {
    grade: {
      "A+": "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800",
      A: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800",
      B: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400 border-teal-200 dark:border-teal-800",
      C: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800",
      D: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800",
      F: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400 border-rose-200 dark:border-rose-800",
    },
  },
});

export function GradeBadge({ grade }: { grade: string }) {
  return (
    <Badge variant="outline" className={gradeVariants({ grade: grade as any })}>
      {grade}
    </Badge>
  );
}

const passFailVariants = cva("font-semibold", {
  variants: {
    status: {
      pass: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
      fail: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400",
    },
  },
});

export function PassFailBadge({ status }: { status: "pass" | "fail" }) {
  return (
    <Badge variant="outline" className={passFailVariants({ status })}>
      {status.toUpperCase()}
    </Badge>
  );
}
