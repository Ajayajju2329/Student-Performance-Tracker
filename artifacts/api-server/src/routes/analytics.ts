import { Router, type IRouter } from "express";
import { db, studentsTable } from "@workspace/db";
import { GetTopPerformersQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

type SubjectMarks = {
  math?: number | null;
  science?: number | null;
  english?: number | null;
  history?: number | null;
  geography?: number | null;
  computerScience?: number | null;
  art?: number | null;
  physicalEducation?: number | null;
};

function calcAverage(subjects: SubjectMarks): number {
  const vals = Object.values(subjects).filter((v): v is number => typeof v === "number");
  if (vals.length === 0) return 0;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

function calcGrade(avg: number): string {
  if (avg >= 90) return "A+";
  if (avg >= 80) return "A";
  if (avg >= 70) return "B";
  if (avg >= 60) return "C";
  if (avg >= 50) return "D";
  return "F";
}

function calcRiskLevel(avg: number, attendance: number): string {
  if (avg < 50 || attendance < 60) return "high";
  if (avg < 65 || attendance < 75) return "medium";
  return "low";
}

function enrichStudent(row: typeof studentsTable.$inferSelect) {
  const subjects = (row.subjects as SubjectMarks) || {};
  const avg = calcAverage(subjects);
  return {
    ...row,
    subjects,
    averageMarks: Math.round(avg * 100) / 100,
    grade: calcGrade(avg),
    percentage: Math.round(avg * 100) / 100,
    passFail: avg >= 50 ? "pass" : "fail",
    riskLevel: calcRiskLevel(avg, row.attendance),
  };
}

// GET /analytics/dashboard
router.get("/analytics/dashboard", async (_req, res): Promise<void> => {
  const rows = await db.select().from(studentsTable);
  const enriched = rows.map(enrichStudent);

  const total = enriched.length;
  const avgMarks = total > 0 ? enriched.reduce((s, r) => s + r.averageMarks, 0) / total : 0;
  const avgAttendance = total > 0 ? enriched.reduce((s, r) => s + r.attendance, 0) / total : 0;
  const passCount = enriched.filter((r) => r.passFail === "pass").length;
  const passRate = total > 0 ? (passCount / total) * 100 : 0;
  const topPerformersCount = enriched.filter((r) => r.averageMarks >= 80).length;
  const atRiskCount = enriched.filter((r) => r.riskLevel !== "low").length;

  const gradeBreakdown = {
    aPlus: enriched.filter((r) => r.grade === "A+").length,
    a: enriched.filter((r) => r.grade === "A").length,
    b: enriched.filter((r) => r.grade === "B").length,
    c: enriched.filter((r) => r.grade === "C").length,
    d: enriched.filter((r) => r.grade === "D").length,
    f: enriched.filter((r) => r.grade === "F").length,
  };

  res.json({
    totalStudents: total,
    averageMarks: Math.round(avgMarks * 100) / 100,
    averageAttendance: Math.round(avgAttendance * 100) / 100,
    passRate: Math.round(passRate * 100) / 100,
    topPerformersCount,
    atRiskCount,
    gradeBreakdown,
  });
});

// GET /analytics/subject-performance
router.get("/analytics/subject-performance", async (_req, res): Promise<void> => {
  const rows = await db.select().from(studentsTable);

  const subjectNames = [
    "math", "science", "english", "history",
    "geography", "computerScience", "art", "physicalEducation",
  ] as const;

  const labelMap: Record<string, string> = {
    math: "Mathematics",
    science: "Science",
    english: "English",
    history: "History",
    geography: "Geography",
    computerScience: "Computer Science",
    art: "Art",
    physicalEducation: "Physical Education",
  };

  const result = subjectNames.map((subject) => {
    const marks = rows
      .map((r) => ((r.subjects as SubjectMarks)[subject]))
      .filter((v): v is number => typeof v === "number");

    if (marks.length === 0) {
      return {
        subject: labelMap[subject],
        averageMarks: 0,
        highestMarks: 0,
        lowestMarks: 0,
        passRate: 0,
      };
    }

    const avg = marks.reduce((a, b) => a + b, 0) / marks.length;
    return {
      subject: labelMap[subject],
      averageMarks: Math.round(avg * 100) / 100,
      highestMarks: Math.max(...marks),
      lowestMarks: Math.min(...marks),
      passRate: Math.round((marks.filter((m) => m >= 50).length / marks.length) * 100 * 100) / 100,
    };
  });

  res.json(result);
});

// GET /analytics/grade-distribution
router.get("/analytics/grade-distribution", async (_req, res): Promise<void> => {
  const rows = await db.select().from(studentsTable);
  const enriched = rows.map(enrichStudent);

  const grades = ["A+", "A", "B", "C", "D", "F"];
  const total = enriched.length;

  const result = grades.map((grade) => {
    const count = enriched.filter((r) => r.grade === grade).length;
    return {
      grade,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100 * 100) / 100 : 0,
    };
  });

  res.json(result);
});

// GET /analytics/class-comparison
router.get("/analytics/class-comparison", async (_req, res): Promise<void> => {
  const rows = await db.select().from(studentsTable);
  const enriched = rows.map(enrichStudent);

  const classMap = new Map<string, typeof enriched>();
  for (const s of enriched) {
    if (!classMap.has(s.class)) classMap.set(s.class, []);
    classMap.get(s.class)!.push(s);
  }

  const result = Array.from(classMap.entries())
    .map(([cls, students]) => {
      const avg = students.reduce((s, r) => s + r.averageMarks, 0) / students.length;
      const attendance = students.reduce((s, r) => s + r.attendance, 0) / students.length;
      const passRate = (students.filter((r) => r.passFail === "pass").length / students.length) * 100;
      return {
        class: cls,
        studentCount: students.length,
        averageMarks: Math.round(avg * 100) / 100,
        averageAttendance: Math.round(attendance * 100) / 100,
        passRate: Math.round(passRate * 100) / 100,
      };
    })
    .sort((a, b) => a.class.localeCompare(b.class));

  res.json(result);
});

// GET /analytics/at-risk
router.get("/analytics/at-risk", async (_req, res): Promise<void> => {
  const rows = await db.select().from(studentsTable);
  const enriched = rows.map(enrichStudent);

  const atRisk = enriched
    .filter((s) => s.riskLevel !== "low")
    .map((s) => {
      const riskFactors: string[] = [];
      if (s.attendance < 60) riskFactors.push("Critical attendance: below 60%");
      else if (s.attendance < 75) riskFactors.push("Low attendance: below 75%");
      if (s.averageMarks < 50) riskFactors.push("Failing average marks: below 50%");
      else if (s.averageMarks < 65) riskFactors.push("Below average performance: under 65%");

      const subjects = (s.subjects as SubjectMarks) || {};
      const failedSubjects = Object.entries(subjects)
        .filter(([, v]) => typeof v === "number" && (v as number) < 50)
        .map(([k]) => k);
      if (failedSubjects.length > 0) riskFactors.push(`Failing ${failedSubjects.length} subject(s)`);

      return {
        student: s,
        riskFactors,
        alertLevel: s.riskLevel === "high" ? "critical" : "warning",
      };
    })
    .sort((a, b) => (a.alertLevel === "critical" ? -1 : 1) - (b.alertLevel === "critical" ? -1 : 1));

  res.json(atRisk);
});

// GET /analytics/top-performers
router.get("/analytics/top-performers", async (req, res): Promise<void> => {
  const params = GetTopPerformersQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const limit = params.data.limit ?? 10;
  const rows = await db.select().from(studentsTable);
  const enriched = rows.map(enrichStudent).sort((a, b) => b.averageMarks - a.averageMarks);
  const top = enriched.slice(0, limit);

  res.json(top.map((s, i) => ({ student: s, rank: i + 1, averageMarks: s.averageMarks })));
});

// GET /analytics/attendance-trends
router.get("/analytics/attendance-trends", async (_req, res): Promise<void> => {
  const rows = await db.select().from(studentsTable);

  const overall = rows.length > 0 ? rows.reduce((s, r) => s + r.attendance, 0) / rows.length : 0;

  const classMap = new Map<string, number[]>();
  for (const r of rows) {
    if (!classMap.has(r.class)) classMap.set(r.class, []);
    classMap.get(r.class)!.push(r.attendance);
  }

  const byClass = Array.from(classMap.entries())
    .map(([cls, vals]) => ({
      class: cls,
      averageAttendance: Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 100) / 100,
    }))
    .sort((a, b) => a.class.localeCompare(b.class));

  res.json({
    overall: Math.round(overall * 100) / 100,
    byClass,
    lowAttendanceCount: rows.filter((r) => r.attendance < 75).length,
    criticalAttendanceCount: rows.filter((r) => r.attendance < 60).length,
  });
});

export default router;
