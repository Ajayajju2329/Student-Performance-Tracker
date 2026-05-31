import { useGetDashboardSummary, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { Users, BookOpen, AlertTriangle, GraduationCap, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: summary, isLoading, isError, refetch } = useGetDashboardSummary({
    query: {
      queryKey: getGetDashboardSummaryQueryKey()
    }
  });

  if (isLoading) return <LoadingState message="Loading dashboard metrics..." />;
  if (isError || !summary) return <ErrorState onRetry={refetch} />;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Welcome back, Admin</h1>
        <p className="text-muted-foreground mt-2">Here is what's happening across the institution today.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalStudents.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Active enrollments</p>
          </CardContent>
        </Card>
        
        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Marks</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.averageMarks.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Across all subjects</p>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Attendance</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.averageAttendance.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Institution wide</p>
          </CardContent>
        </Card>

        <Card className="hover-elevate border-destructive/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">At-Risk Students</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{summary.atRiskCount}</div>
            <p className="text-xs text-muted-foreground">Require immediate attention</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-1 md:col-span-2 lg:col-span-2">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Navigate to frequently used areas</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Link href="/students" className="block">
              <div className="group rounded-lg border p-4 hover:border-primary hover:bg-accent/5 transition-colors cursor-pointer flex flex-col items-start gap-2 h-full">
                <div className="rounded-full bg-primary/10 p-2 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Users className="h-5 w-5" />
                </div>
                <div className="font-medium mt-2">Student Directory</div>
                <div className="text-sm text-muted-foreground mb-4">View and manage all student records, grades, and attendance.</div>
                <div className="mt-auto text-sm text-primary flex items-center font-medium group-hover:underline">
                  View records <ArrowRight className="ml-1 h-4 w-4" />
                </div>
              </div>
            </Link>

            <Link href="/at-risk" className="block">
              <div className="group rounded-lg border p-4 hover:border-destructive hover:bg-destructive/5 transition-colors cursor-pointer flex flex-col items-start gap-2 h-full">
                <div className="rounded-full bg-destructive/10 p-2 text-destructive group-hover:bg-destructive group-hover:text-destructive-foreground transition-colors">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div className="font-medium mt-2 text-destructive">At-Risk Review</div>
                <div className="text-sm text-muted-foreground mb-4">Review {summary.atRiskCount} students flagged for academic or attendance concerns.</div>
                <div className="mt-auto text-sm text-destructive flex items-center font-medium group-hover:underline">
                  Intervene <ArrowRight className="ml-1 h-4 w-4" />
                </div>
              </div>
            </Link>
          </CardContent>
        </Card>

        <Card className="col-span-1 md:col-span-2 lg:col-span-1">
          <CardHeader>
            <CardTitle>Grade Distribution</CardTitle>
            <CardDescription>Current academic standing</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(summary.gradeBreakdown).map(([grade, count]) => {
                if (count === undefined) return null;
                const percentage = Math.round((count / summary.totalStudents) * 100) || 0;
                
                let colorClass = "bg-primary";
                if (grade === "aPlus" || grade === "a") colorClass = "bg-indigo-500";
                else if (grade === "b") colorClass = "bg-teal-500";
                else if (grade === "c") colorClass = "bg-amber-500";
                else if (grade === "d") colorClass = "bg-orange-500";
                else if (grade === "f") colorClass = "bg-destructive";

                return (
                  <div key={grade} className="flex items-center gap-4">
                    <div className="w-8 font-medium text-sm text-right">
                      {grade === "aPlus" ? "A+" : grade.toUpperCase()}
                    </div>
                    <div className="flex-1 h-2 bg-secondary/20 rounded-full overflow-hidden">
                      <div className={`h-full ${colorClass} rounded-full`} style={{ width: `${percentage}%` }} />
                    </div>
                    <div className="w-12 text-sm text-right text-muted-foreground">
                      {count}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
