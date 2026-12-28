import { NextResponse } from "next/server";
import { readDb } from "@/lib/store";
import { buildSandboxedQuizDoc } from "@/lib/quiz-sanitizer";

export async function GET() {
  const db = await readDb();
  const activeQuizzes = (db.quizzes || [])
    .filter((q) => q.active)
    .map((q) => ({
      id: q.id,
      title: q.title,
      subject: q.subject,
      subtitle: q.subtitle,
      sandboxedDoc: buildSandboxedQuizDoc(q.htmlContent),
      updatedAt: q.updatedAt,
    }));

  return NextResponse.json({ quizzes: activeQuizzes });
}
