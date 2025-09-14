import prisma from "@/lib/prisma";
import { DateTime } from "luxon";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/authOptions";

// POST: Crée une nouvelle session de révision
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id;
  if (!userId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const data = await req.json();
  const { ...rest } = data;
  // Récupère toutes les flashcards à réviser aujourd'hui ou en retard ou jamais révisées
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const flashcardsToRevise = await prisma.flashcard.findMany({
    where: {
      flashcardSet: { userId },
      OR: [{ nextReview: null }, { nextReview: { lte: today } }],
    },
    select: { id: true },
  });
  const flashcardIds = flashcardsToRevise.map((f) => f.id);
  // Vérifie s'il existe déjà une session aujourd'hui
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const existing = await prisma.revisionSession.findFirst({
    where: {
      userId,
      date: {
        gte: today,
        lt: tomorrow,
      },
    },
    include: { flashcards: true },
  });
  if (existing) {
    // Ajoute à la session du jour toutes les nouvelles flashcards à réviser qui n'y figurent pas encore
    const existingIds = new Set(existing.flashcards.map((f) => f.flashcardId));
    const toAdd = flashcardIds.filter((id: string) => !existingIds.has(id));
    if (toAdd.length > 0) {
      await prisma.revisionSessionFlashcard.createMany({
        data: toAdd.map((id: string) => ({
          revisionSessionId: existing.id,
          flashcardId: id,
          status: "current",
        })),
        skipDuplicates: true,
      });
    }
    // Recharge la session avec les flashcards à jour
    const updated = await prisma.revisionSession.findUnique({
      where: { id: existing.id },
      include: { flashcards: true },
    });
    return NextResponse.json(updated);
  }
  // Sinon, crée une nouvelle session
  const revisionSession = await prisma.revisionSession.create({
    data: {
      userId,
      date: new Date(),
      currentRevisionCycle: rest.currentRevisionCycle || 1,
      totalRevisionTime: rest.totalRevisionTime || 0,
      currentRevisionTime: rest.currentRevisionTime || 0,
      totalRevisionsNumber: rest.totalRevisionsNumber || 0,
      currentRevisionsNumber: rest.currentRevisionsNumber || 0,
      flashcards: {
        create: flashcardIds.map((id: string) => ({
          flashcardId: id,
          status: "current",
        })),
      },
    },
    include: { flashcards: true },
  });
  return NextResponse.json(revisionSession);
}

// PATCH: Met à jour une session de révision existante
// PATCH: Met à jour le statut d'une flashcard dans la session
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id;
  if (!userId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const data = await req.json();
  // data: { sessionId, flashcardId, status }
  const { sessionId, flashcardId, status } = data;
  // Vérifie que la session appartient à l'utilisateur
  const sessionCheck = await prisma.revisionSession.findFirst({
    where: { id: sessionId, userId },
  });
  if (!sessionCheck)
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  // Met à jour le statut de la flashcard dans la session
  const updated = await prisma.revisionSessionFlashcard.updateMany({
    where: { revisionSessionId: sessionId, flashcardId },
    data: { status },
  });
  return NextResponse.json({ success: true, updated });
}

// GET: Récupère la dernière session de révision de l'utilisateur
// GET: Récupère la dernière session de révision de l'utilisateur avec les flashcards et leur statut
export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id;
  if (!userId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // Calcul des bornes du jour en Europe/Paris
  const nowParis = DateTime.now().setZone("Europe/Paris");
  const startOfDay = nowParis.startOf("day").toUTC();
  const endOfDay = nowParis.endOf("day").toUTC();
  // Cherche la session du jour
  let sessionOfDay = await prisma.revisionSession.findFirst({
    where: {
      userId,
      date: {
        gte: startOfDay.toJSDate(),
        lte: endOfDay.toJSDate(),
      },
    },
    orderBy: { date: "desc" },
    include: {
      flashcards: {
        include: { flashcard: true },
      },
    },
  });
  // Si aucune session du jour, retourne la dernière session (comportement précédent)
  if (!sessionOfDay) {
    sessionOfDay = await prisma.revisionSession.findFirst({
      where: { userId },
      orderBy: { date: "desc" },
      include: {
        flashcards: {
          include: { flashcard: true },
        },
      },
    });
  }
  return NextResponse.json(sessionOfDay);
}
