import { Link } from "wouter";
import { 
  useGetAtRiskStudents,
  getGetAtRiskStudentsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ChevronRight, Phone, Mail } from "lucide-react";

export default function AtRisk() {
  const { data: atRiskStudents, isLoading, isError, refetch } = useGetAtRiskStudents({
    query: { queryKey: getGetAtRiskStudentsQueryKey() }
  });

  if (isLoading) return <LoadingState message="Loading at-risk student data..." />;
  if (isError || !atRiskStudents) return <ErrorState onRetry={refetch} />;

  const criticalCount = atRiskStudents.filter(s => s.alertLevel === "critical").length;
  const warningCount = atRiskStudents.filter(s => s.alertLevel === "warning").length;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 border-border/50">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-destructive flex items-center gap-2">
            <AlertTriangle className="h-6 w-6" />
            At-Risk Intervention
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {atRiskStudents.length} students currently require academic or pastoral intervention.
          </p>
        </div>
        
        <div className="flex gap-2">
          <div className="px-3 py-1 rounded-md bg-destructive/10 text-destructive border border-destructive/20 text-sm font-semibold text-center">
            <div className="text-xl">{criticalCount}</div>
            <div className="text-[10px] uppercase tracking-wider">Critical</div>
          </div>
          <div className="px-3 py-1 rounded-md bg-amber-500/10 text-amber-600 border border-amber-500/20 text-sm font-semibold text-center">
            <div className="text-xl">{warningCount}</div>
            <div className="text-[10px] uppercase tracking-wider">Warning</div>
          </div>
        </div>
      </div>

      {atRiskStudents.length === 0 ? (
        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
              <svg className="h-6 w-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-emerald-800 dark:text-emerald-400">All clear</h3>
            <p className="text-muted-foreground max-w-sm mt-2">There are currently no students flagged as at-risk in the system. Keep up the good work!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {atRiskStudents.map((item) => (
            <Card 
              key={item.student.id} 
              className={`flex flex-col overflow-hidden transition-all hover:shadow-md ${
                item.alertLevel === "critical" 
                  ? "border-destructive/40 shadow-sm shadow-destructive/10" 
                  : "border-amber-500/30"
              }`}
            >
              <div className={`h-1.5 w-full ${item.alertLevel === "critical" ? "bg-destructive" : "bg-amber-500"}`} />
              
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">
                      <Link href={`/students/${item.student.id}`} className="hover:underline decoration-primary/50 underline-offset-4">
                        {item.student.name}
                      </Link>
                    </CardTitle>
                    <CardDescription className="mt-1 font-mono text-xs">
                      {item.student.studentId} • Class {item.student.class}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className={
                    item.alertLevel === "critical" 
                      ? "bg-destructive/10 text-destructive border-destructive/20 font-bold uppercase text-[10px]" 
                      : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 font-bold uppercase text-[10px]"
                  }>
                    {item.alertLevel}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="flex-1 pb-4">
                <div className="grid grid-cols-2 gap-4 mb-4 bg-muted/30 p-3 rounded-md border border-border/50">
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">Current Avg</div>
                    <div className={`font-bold ${item.student.averageMarks < 50 ? 'text-destructive' : ''}`}>
                      {item.student.averageMarks.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">Attendance</div>
                    <div className={`font-bold ${item.student.attendance < 75 ? 'text-destructive' : ''}`}>
                      {item.student.attendance}%
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Risk Factors</div>
                  <ul className="space-y-2">
                    {item.riskFactors.map((factor, idx) => (
                      <li key={idx} className="flex gap-2 text-sm">
                        <div className={`mt-0.5 min-w-4 flex justify-center`}>
                          <div className={`h-1.5 w-1.5 rounded-full mt-1.5 ${item.alertLevel === "critical" ? "bg-destructive" : "bg-amber-500"}`} />
                        </div>
                        <span className="text-foreground/80 leading-snug">{factor}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
              
              <div className="p-4 pt-0 mt-auto flex gap-2 border-t bg-muted/10">
                <Link href={`/students/${item.student.id}`} className="flex-1">
                  <Button variant="outline" className="w-full h-8 text-xs font-medium">
                    Profile <ChevronRight className="ml-1 h-3 w-3" />
                  </Button>
                </Link>
                <Button variant="outline" size="icon" className="h-8 w-8 shrink-0">
                  <Mail className="h-3 w-3" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8 shrink-0">
                  <Phone className="h-3 w-3" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
