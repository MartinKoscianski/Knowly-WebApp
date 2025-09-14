import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/authOptions";

// GET: Liste les dossiers de l'utilisateur connecté
export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id;
  if (!userId) {
    return NextResponse.json([], { status: 401 });
  }
  const folders = await prisma.folder.findMany({ where: { userId } });
  return NextResponse.json(folders);
}

// POST: Crée un nouveau dossier pour l'utilisateur connecté
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id;
  console.log("[API /api/folder] userId:", userId);
  if (!userId) {
    console.error("[API /api/folder] Unauthorized: no userId");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await request.json();
  console.log("[API /api/folder] data received:", data);
  try {
    const folder = await prisma.folder.create({ data: { ...data, userId } });
    console.log("[API /api/folder] folder created:", folder);
    return NextResponse.json(folder);
  } catch (err) {
    const errorMsg =
      typeof err === "object" && err && "message" in err
        ? String((err as { message?: string }).message)
        : String(err);
    console.error("[API /api/folder] Prisma error:", err);
    return NextResponse.json(
      { error: "Erreur serveur: " + errorMsg },
      { status: 500 }
    );
  }
}
