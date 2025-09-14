import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/authOptions";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || !(session.user && "id" in session.user)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id: string }).id;

  // Statistiques globales
  const [
    totalFlashcards,
    totalSets,
    totalSessions,
    totalReviewed,
    bestStreak,
    lastSession,
    flashcards,
    // _sets,
    // _unusedSets,
  ] = await Promise.all([
    prisma.flashcard.count({ where: { flashcardSet: { userId } } }),
    prisma.flashcardSet.count({ where: { userId } }),
    prisma.revisionSession.count({ where: { userId } }),
    prisma.revisionSessionFlashcard.count({
      where: { revisionSession: { userId } },
    }),
    // Best streak (nombre max de jours consécutifs avec une session)
    (async () => {
      const sessions = await prisma.revisionSession.findMany({
        where: { userId },
        orderBy: { date: "asc" },
        select: { date: true },
      });
      let streak = 0,
        best = 0,
        prev: Date | null = null;
      for (const s of sessions) {
        const d = new Date(s.date);
        d.setHours(0, 0, 0, 0);
        if (prev && d.getTime() - prev.getTime() === 86400000) {
          streak++;
        } else {
          streak = 1;
        }
        if (streak > best) best = streak;
        prev = d;
      }
      return best;
    })(),
    prisma.revisionSession.findFirst({
      where: { userId },
      orderBy: { date: "desc" },
      select: { date: true },
    }),
    prisma.flashcard.findMany({
      where: { flashcardSet: { userId } },
      select: { id: true, nextReview: true },
    }),
    prisma.flashcardSet.findMany({ where: { userId }, select: { id: true } }),
    prisma.revisionSession.findMany({
      where: { userId },
      orderBy: { date: "asc" },
      select: { date: true },
    }),
  ]);

  // Taux de réussite global
  const totalSu = await prisma.revisionSessionFlashcard.count({
    where: { revisionSession: { userId }, status: "completed" },
  });
  const successRate =
    totalReviewed > 0 ? Math.round((totalSu / totalReviewed) * 100) : 0;

  // Cartes à réviser aujourd'hui
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const toReviewToday = flashcards.filter(
    (f) => !f.nextReview || new Date(f.nextReview) <= today
  ).length;

  // Progression sur les 14 derniers jours
  // Récupère toutes les sessions de révision de l'utilisateur sur les 14 derniers jours
  const sessions14 = await prisma.revisionSession.findMany({
    where: { userId },
    orderBy: { date: "asc" },
    select: { date: true },
  });
  const last14Days = Array(14).fill(0);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  for (const s of sessions14) {
    const d = new Date(s.date);
    d.setHours(0, 0, 0, 0);
    const diff = Math.floor((now.getTime() - d.getTime()) / 86400000);
    if (diff >= 0 && diff < 14) last14Days[13 - diff]++;
  }

  return NextResponse.json({
    totalFlashcards,
    totalSets,
    totalSessions,
    totalReviewed,
    bestStreak,
    lastSessionDate: lastSession?.date ?? null,
    successRate,
    toReviewToday,
    last14Days,
  });
}
