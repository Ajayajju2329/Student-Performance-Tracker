import { useParams, Link } from "wouter";
import { 
  useGetStudent, 
  useGetStudentReport, 
  useGetStudentPrediction,
  useUpdateStudent,
  getGetStudentQueryKey,
  getGetStudentReportQueryKey,
  getGetStudentPredictionQueryKey,
  getGetDashboardSummaryQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { GradeBadge, RiskBadge, PassFailBadge } from "@/components/ui/badges";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit2, TrendingUp, AlertCircle, FileText, Activity } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { StudentForm, StudentFormValues } from "@/components/student-form";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from "recharts";

export default function StudentDetail() {
  const params = useParams();
  const id = Number(params.id);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: student, isLoading: isStudentLoading, isError: isStudentError } = useGetStudent(id, {
    query: {
      enabled: !!id,
      queryKey: getGetStudentQueryKey(id)
    }
  });

  const { data: report, isLoading: isReportLoading } = useGetStudentReport(id, {
    query: {
      enabled: !!id,
      queryKey: getGetStudentReportQueryKey(id)
    }
  });

  const { data: prediction, isLoading: isPredictionLoading } = useGetStudentPrediction(id, {
    query: {
      enabled: !!id,
      queryKey: getGetStudentPredictionQueryKey(id)
    }
  });

  const updateStudent = useUpdateStudent({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetStudentQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getGetStudentReportQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getGetStudentPredictionQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        setIsEditOpen(false);
        toast({ title: "Success", description: "Student updated successfully." });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to update student.", variant: "destructive" });
      }
    }
  });

  const handleEditSubmit = (data: StudentFormValues) => {
    updateStudent.mutate({ id, data });
  };

  if (isStudentLoading || isReportLoading || isPredictionLoading) return <LoadingState message="Loading student profile..." />;
  if (isStudentError || !student || !report || !prediction) return <ErrorState />;

  const chartData = report.subjectGrades.map(sg => ({
    name: sg.subject.substring(0, 3).toUpperCase(),
    fullName: sg.subject,
    marks: sg.marks,
    status: sg.status
  }));

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Link href="/students">
          <Button variant="outline" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{student.name}</h1>
          <p className="text-muted-foreground text-sm">ID: {student.studentId} • Class {student.class}</p>
        </div>
        
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2">
              <Edit2 className="h-4 w-4" />
              Edit Profile
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Student</DialogTitle>
            </DialogHeader>
            <StudentForm 
              defaultValues={student} 
              onSubmit={handleEditSubmit} 
              isSubmitting={updateStudent.isPending} 
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile Card */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Academic Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4 border-b pb-6">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Average</div>
                <div className="text-2xl font-bold">{student.averageMarks.toFixed(1)}%</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">Attendance</div>
                <div className="text-2xl font-bold">{student.attendance}%</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">Grade</div>
                <GradeBadge grade={student.grade} />
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">Status</div>
                <PassFailBadge status={student.passFail} />
              </div>
            </div>

            <div>
              <div className="text-sm text-muted-foreground mb-2">System Assessment</div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Risk Level</span>
                <RiskBadge level={student.riskLevel} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Class Rank</span>
                <span className="font-bold text-lg">
                  {report.rank ? `#${report.rank}` : "N/A"} 
                  <span className="text-sm font-normal text-muted-foreground ml-1">/ {report.totalStudents}</span>
                </span>
              </div>
            </div>
            
            {student.remarks && (
              <div className="p-4 bg-muted/50 rounded-lg text-sm italic border border-border/50">
                "{student.remarks}"
              </div>
            )}
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-6">
          {/* Marks Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Performance by Subject
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} domain={[0, 100]} />
                    <Tooltip 
                      cursor={{ fill: 'var(--muted)', opacity: 0.2 }}
                      contentStyle={{ borderRadius: '8px', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}
                      labelStyle={{ fontWeight: 'bold', color: 'var(--foreground)' }}
                      formatter={(value: number) => [`${value}%`, 'Score']}
                    />
                    <Bar dataKey="marks" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.marks < 50 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Predictions & Insights */}
          <div className="grid sm:grid-cols-2 gap-6">
            <Card className={prediction.growthTrend === "declining" ? "border-amber-200 dark:border-amber-900" : ""}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <TrendingUp className="h-4 w-4" />
                  AI Prediction
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-1">{prediction.predictedScore.toFixed(1)}%</div>
                <p className="text-sm text-muted-foreground mb-4">Predicted end-of-year score</p>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center border-b pb-2">
                    <span className="text-muted-foreground">Trend</span>
                    <span className={`font-medium capitalize ${
                      prediction.growthTrend === "improving" ? "text-emerald-600" :
                      prediction.growthTrend === "declining" ? "text-rose-600" : "text-amber-600"
                    }`}>{prediction.growthTrend}</span>
                  </div>
                  <div className="flex justify-between items-center pb-2">
                    <span className="text-muted-foreground">Confidence</span>
                    <span className="font-medium">{(prediction.confidence * 100).toFixed(0)}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <FileText className="h-4 w-4" />
                  Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {report.recommendations.map((rec, i) => (
                    <li key={i} className="flex gap-2 text-sm">
                      <div className="mt-0.5 rounded-full bg-primary/10 p-1">
                        <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      </div>
                      <span className="text-muted-foreground leading-tight">{rec}</span>
                    </li>
                  ))}
                  {report.recommendations.length === 0 && (
                    <li className="text-sm text-muted-foreground italic">No specific recommendations at this time.</li>
                  )}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
