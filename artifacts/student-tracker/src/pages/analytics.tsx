import { 
  useGetSubjectPerformance,
  useGetGradeDistribution,
  useGetClassComparison,
  useGetAttendanceTrends,
  useGetTopPerformers,
  getGetSubjectPerformanceQueryKey,
  getGetGradeDistributionQueryKey,
  getGetClassComparisonQueryKey,
  getGetAttendanceTrendsQueryKey,
  getGetTopPerformersQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { Link } from "wouter";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from "recharts";
import { Trophy } from "lucide-react";

const COLORS = [
  "hsl(var(--chart-1))", 
  "hsl(var(--chart-2))", 
  "hsl(var(--chart-3))", 
  "hsl(var(--chart-4))", 
  "hsl(var(--chart-5))",
  "hsl(var(--primary))"
];

export default function Analytics() {
  const { data: subjectPerf, isLoading: isPerfLoading, isError: isPerfError } = useGetSubjectPerformance({
    query: { queryKey: getGetSubjectPerformanceQueryKey() }
  });

  const { data: gradeDist, isLoading: isGradeLoading, isError: isGradeError } = useGetGradeDistribution({
    query: { queryKey: getGetGradeDistributionQueryKey() }
  });

  const { data: classComp, isLoading: isClassLoading, isError: isClassError } = useGetClassComparison({
    query: { queryKey: getGetClassComparisonQueryKey() }
  });

  const { data: attendance, isLoading: isAttLoading, isError: isAttError } = useGetAttendanceTrends({
    query: { queryKey: getGetAttendanceTrendsQueryKey() }
  });

  const { data: topPerformers, isLoading: isTopLoading, isError: isTopError } = useGetTopPerformers(
    { limit: 5 },
    { query: { queryKey: getGetTopPerformersQueryKey({ limit: 5 }) } }
  );

  if (isPerfLoading || isGradeLoading || isClassLoading || isAttLoading || isTopLoading) {
    return <LoadingState message="Compiling analytics..." />;
  }

  if (isPerfError || isGradeError || isClassError || isAttError || isTopError || !subjectPerf || !gradeDist || !classComp || !attendance || !topPerformers) {
    return <ErrorState />;
  }

  const barChartData = subjectPerf.map(s => ({
    name: s.subject.substring(0, 3).toUpperCase(),
    fullSubject: s.subject,
    Average: s.averageMarks,
    Highest: s.highestMarks,
    PassRate: s.passRate
  }));

  const pieData = gradeDist.map(g => ({
    name: g.grade,
    value: g.count
  }));

  const classData = classComp.map(c => ({
    name: c.class,
    Average: c.averageMarks,
    Attendance: c.averageAttendance
  }));

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Institutional Analytics</h1>
        <p className="text-muted-foreground text-sm">Deep dive into performance metrics and trends across all classes.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Subject Performance</CardTitle>
            <CardDescription>Average vs Highest marks by subject</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData} margin={{ top: 20, right: 30, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="Average" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Highest" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-1 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500" />
              Top Performers
            </CardTitle>
            <CardDescription>Highest academic averages</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topPerformers.map((performer, idx) => (
                <div key={performer.student.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="font-mono text-sm font-bold text-muted-foreground w-4 text-right">
                      #{idx + 1}
                    </div>
                    <div>
                      <Link href={`/students/${performer.student.id}`} className="font-medium hover:underline text-sm decoration-primary/50 underline-offset-4">
                        {performer.student.name}
                      </Link>
                      <div className="text-xs text-muted-foreground">Class {performer.student.class}</div>
                    </div>
                  </div>
                  <div className="font-bold text-sm text-primary">
                    {performer.averageMarks.toFixed(1)}%
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Grade Distribution</CardTitle>
            <CardDescription>Overall breakdown of assigned grades</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center">
            <div className="h-[250px] w-full max-w-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => percent > 0.05 ? `${name} ${(percent * 100).toFixed(0)}%` : null}
                    labelLine={false}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: '1px solid var(--border)' }}
                    formatter={(value: number) => [`${value} students`, 'Count']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Class Comparisons</CardTitle>
            <CardDescription>Average performance across sections</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={classData} margin={{ top: 20, right: 30, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} domain={[40, 100]} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="Average" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Attendance Trends</CardTitle>
            <CardDescription>Class attendance profiles</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={attendance.byClass} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
                  <XAxis dataKey="class" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} domain={[60, 100]} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: '1px solid var(--border)' }}
                    formatter={(value: number) => [`${value}%`, 'Attendance']}
                  />
                  <Area type="monotone" dataKey="averageAttendance" stroke="hsl(var(--chart-2))" fill="hsl(var(--chart-2))" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
