import { Router, type IRouter } from "express";
import { eq, ilike, and, type SQL } from "drizzle-orm";
import { db, studentsTable } from "@workspace/db";
import {
  ListStudentsQueryParams,
  CreateStudentBody,
  GetStudentParams,
  UpdateStudentParams,
  UpdateStudentBody,
  DeleteStudentParams,
  GetStudentReportParams,
  GetStudentPredictionParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

// --- Grade calculation helpers ---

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

function calcPassFail(avg: number): string {
  return avg >= 50 ? "pass" : "fail";
}

function calcRiskLevel(avg: number, attendance: number): string {
  if (avg < 50 || attendance < 60) return "high";
  if (avg < 65 || attendance < 75) return "medium";
  return "low";
}

function gradeForSubject(marks: number): string {
  if (marks >= 90) return "A+";
  if (marks >= 80) return "A";
  if (marks >= 70) return "B";
  if (marks >= 60) return "C";
  if (marks >= 50) return "D";
  return "F";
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
    passFail: calcPassFail(avg),
    riskLevel: calcRiskLevel(avg, row.attendance),
  };
}

// GET /students
router.get("/students", async (req, res): Promise<void> => {
  const parsed = ListStudentsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { search, class: cls, gender, riskLevel } = parsed.data;
  const conditions: SQL[] = [];
  if (search) conditions.push(ilike(studentsTable.name, `%${search}%`));
  if (cls) conditions.push(eq(studentsTable.class, cls));
  if (gender) conditions.push(eq(studentsTable.gender, gender));

  const rows = await db.select().from(studentsTable).where(conditions.length ? and(...conditions) : undefined).orderBy(studentsTable.name);
  let enriched = rows.map(enrichStudent);

  if (riskLevel) {
    enriched = enriched.filter((s) => s.riskLevel === riskLevel);
  }

  res.json(enriched);
});

// POST /students
router.post("/students", async (req, res): Promise<void> => {
  const parsed = CreateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { subjects, ...rest } = parsed.data;
  const [row] = await db
    .insert(studentsTable)
    .values({ ...rest, subjects: subjects || {} })
    .returning();

  res.status(201).json(enrichStudent(row));
});

// GET /students/:id
router.get("/students/:id", async (req, res): Promise<void> => {
  const params = GetStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.json(enrichStudent(row));
});

// PATCH /students/:id
router.patch("/students/:id", async (req, res): Promise<void> => {
  const params = UpdateStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Partial<typeof studentsTable.$inferInsert> = { ...parsed.data };
  if (parsed.data.subjects !== undefined) {
    updateData.subjects = parsed.data.subjects;
  }

  const [row] = await db
    .update(studentsTable)
    .set(updateData)
    .where(eq(studentsTable.id, params.data.id))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.json(enrichStudent(row));
});

// DELETE /students/:id
router.delete("/students/:id", async (req, res): Promise<void> => {
  const params = DeleteStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db.delete(studentsTable).where(eq(studentsTable.id, params.data.id)).returning();
  if (!row) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.sendStatus(204);
});

// GET /students/:id/report
router.get("/students/:id/report", async (req, res): Promise<void> => {
  const params = GetStudentReportParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const student = enrichStudent(row);
  const subjects = (row.subjects as SubjectMarks) || {};

  const subjectNames: Record<keyof SubjectMarks, string> = {
    math: "Mathematics",
    science: "Science",
    english: "English",
    history: "History",
    geography: "Geography",
    computerScience: "Computer Science",
    art: "Art",
    physicalEducation: "Physical Education",
  };

  const subjectGrades = Object.entries(subjects)
    .filter(([, v]) => typeof v === "number")
    .map(([key, marks]) => ({
      subject: subjectNames[key as keyof SubjectMarks] || key,
      marks: marks as number,
      grade: gradeForSubject(marks as number),
      percentage: marks as number,
      status: (marks as number) >= 50 ? "pass" : "fail",
    }));

  // Simple rank among all students
  const allRows = await db.select().from(studentsTable).orderBy(studentsTable.name);
  const enrichedAll = allRows.map(enrichStudent).sort((a, b) => b.averageMarks - a.averageMarks);
  const rank = enrichedAll.findIndex((s) => s.id === student.id) + 1;

  const recommendations: string[] = [];
  if (student.attendance < 75) recommendations.push("Improve attendance — aim for at least 80%.");
  if (student.averageMarks < 60) recommendations.push("Focus on foundational concepts and seek teacher support.");
  subjectGrades.forEach((sg) => {
    if (sg.marks < 50) recommendations.push(`Dedicate extra study time to ${sg.subject}.`);
  });
  if (recommendations.length === 0) recommendations.push("Keep up the excellent work! Maintain your performance.");

  res.json({
    student,
    subjectGrades,
    recommendations,
    rank,
    totalStudents: allRows.length,
  });
});

// GET /students/:id/prediction
router.get("/students/:id/prediction", async (req, res): Promise<void> => {
  const params = GetStudentPredictionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const student = enrichStudent(row);
  const avg = student.averageMarks;

  // Simple linear regression simulation:
  // Predicted score considers attendance and current average as features
  const attendanceFactor = (row.attendance - 75) * 0.15;
  const basePrediction = avg + attendanceFactor;
  const predictedScore = Math.max(0, Math.min(100, Math.round(basePrediction * 100) / 100));

  const growthTrend =
    predictedScore > avg + 2 ? "improving" : predictedScore < avg - 2 ? "declining" : "stable";

  // Confidence based on how complete subject data is
  const subjects = (row.subjects as SubjectMarks) || {};
  const filledSubjects = Object.values(subjects).filter((v) => typeof v === "number").length;
  const confidence = Math.round((0.5 + (filledSubjects / 8) * 0.45) * 100) / 100;

  const recommendations: string[] = [];
  if (growthTrend === "declining") recommendations.push("Immediate intervention recommended. Consult with teachers.");
  if (row.attendance < 75) recommendations.push("Improve attendance to boost predicted scores significantly.");
  if (avg < 60) recommendations.push("Enroll in remedial classes for core subjects.");
  if (growthTrend === "improving") recommendations.push("Excellent trajectory — continue current study habits.");
  if (recommendations.length === 0) recommendations.push("Maintain current performance level to stay on track.");

  res.json({
    studentId: student.id,
    currentAverage: avg,
    predictedScore,
    growthTrend,
    confidence,
    model: "linear_regression",
    recommendations,
  });
});

export default router;
