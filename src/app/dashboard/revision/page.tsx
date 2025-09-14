"use client";
import { Button } from "@/components/ui/button";
import { Lightbulb } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

interface Flashcard {
  id: string;
  recto: string;
  rectoType?: string;
  verso: string;
  versoType?: string;
  hint?: string;
  imageUrl?: string;
  audioUrl?: string;
  flashcardSet: { name: string };
}

interface SessionFlashcard {
  id: string;
  flashcardId: string;
  status: string;
  flashcard: Flashcard;
}

interface RevisionSession {
  id: string;
  date: string;
  flashcards: SessionFlashcard[];
}

export default function RevisionPage() {
  const [session, setSession] = useState<RevisionSession | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showVerso, setShowVerso] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [loading, setLoading] = useState(true);

  // Au chargement, récupère ou crée la session de révision du jour
  useEffect(() => {
    async function loadSession() {
      // Récupère les flashcards à réviser aujourd'hui
      const resCards = await fetch("/api/revision");
      const cards = await resCards.json();
      const flashcardIds = Array.isArray(cards)
        ? (cards as { id: string }[]).map((c) => c.id)
        : [];
      // Crée ou récupère la session du jour
      const resSession = await fetch("/api/revisionSession", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flashcardIds }),
      });
      let sessionData = null;
      try {
        sessionData = await resSession.json();
      } catch {
        sessionData = null;
      }
      if (!resSession.ok || !sessionData) {
        setSession(null);
        setLoading(false);
        return;
      }
      setSession(sessionData);
      setLoading(false);
    }
    loadSession();
  }, []);

  // Filtrer les cartes à réviser (status !== 'completed')
  const cardsToRevise =
    session?.flashcards?.filter((f) => f.status !== "completed") || [];
  const card = cardsToRevise[currentIdx]?.flashcard;

  function handleFlip() {
    setShowVerso((v) => !v);
    setShowHint(false);
  }

  async function handleResult(result: "su" | "non_su") {
    if (!card || !session) return;
    // 1. Met à jour la flashcard (nextReview, reviewCount)
    await fetch("/api/revision", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ flashcardId: card.id, result }),
    });
    // 2. Met à jour le statut de la flashcard dans la session
    await fetch("/api/revisionSession", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: session.id,
        flashcardId: card.id,
        status: "completed",
      }),
    });
    // 3. Rafraîchit la session pour le recap et la suite
    const resSession = await fetch("/api/revisionSession");
    const sessionData = await resSession.json();
    setSession(sessionData);
    setShowVerso(false);
    setShowHint(false);
    setCurrentIdx((idx) => idx + 1);
  }

  function renderContent(content: string, type: string | undefined) {
    switch (type) {
      case "image":
        return (
          <Image
            src={content}
            alt="recto/verso"
            width={256}
            height={128}
            className="my-2 max-h-32 mx-auto object-contain"
          />
        );
      case "audio":
        return <audio src={content} controls className="my-2 w-full" />;
      case "video":
        return <video src={content} controls className="my-2 w-full" />;
      default:
        return <div className="text-2xl min-h-[3rem]">{content}</div>;
    }
  }

  // Rendu principal unique
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-lg text-gray-500">
        Chargement…
      </div>
    );
  }

  // Récapitulatif si aucune carte à réviser ou session terminée
  if (session) {
    const completed =
      session.flashcards?.filter((f) => f.status === "completed") || [];
    const total = session.flashcards?.length || 0;
    const remaining =
      session.flashcards?.filter((f) => f.status !== "completed").length || 0;
    const taux = total > 0 ? Math.round((completed.length / total) * 100) : 0;
    if (cardsToRevise.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 flex flex-col items-center gap-4 border border-gray-100">
            <h2 className="text-2xl font-bold mb-2 text-primary">
              Session de révision du jour
            </h2>
            <div className="flex flex-col gap-1 w-full text-center">
              <span className="text-gray-700">
                Cartes à réviser : <b>{total}</b>
              </span>
              <span className="text-green-700">
                Réussies : <b>{completed.length}</b>
              </span>
              <span className="text-gray-700">
                Restantes : <b>{remaining}</b>
              </span>
              <span className="text-gray-700">
                Taux de réussite : <b>{taux}%</b>
              </span>
            </div>
            <div className="mt-4 text-gray-400 text-sm">
              Aucune carte à réviser pour l&apos;instant 🎉
            </div>
            <Button onClick={() => window.location.reload()} className="mt-4">
              Nouvelle session
            </Button>
          </div>
        </div>
      );
    }
  }

  // Affichage de la carte uniquement si card existe
  if (card) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-4 animate-fade-in">
        <div className="mb-4 w-full max-w-md flex items-center justify-between text-xs text-gray-400">
          <span className="">{card.flashcardSet.name}</span>
          <span>
            {currentIdx + 1} / {cardsToRevise.length} cartes
          </span>
        </div>
        <div
          className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center cursor-pointer select-none transition-transform duration-200 hover:scale-105 border border-gray-100"
          onClick={handleFlip}
          style={{ minHeight: 220 }}
        >
          {!showVerso ? (
            <>
              <div className="text-lg font-semibold mb-2 text-primary">
                Recto
              </div>
              {renderContent(card.recto, card.rectoType)}
              {card.hint && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="mt-2 mb-1"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowHint((h) => !h);
                  }}
                  aria-label="Afficher l'indice"
                >
                  <Lightbulb
                    className={showHint ? "text-yellow-400" : "text-gray-400"}
                  />
                </Button>
              )}
              {showHint && card.hint && (
                <div className="text-xs text-yellow-600">
                  Indice : {card.hint}
                </div>
              )}
              <div className="mt-4 text-xs text-gray-400">
                Clique pour retourner la carte
              </div>
            </>
          ) : (
            <>
              <div className="text-lg font-semibold mb-2 text-primary">
                Verso
              </div>
              {renderContent(card.verso, card.versoType)}
              <div className="mt-4 text-xs text-gray-400">
                Clique pour voir le recto
              </div>
            </>
          )}
        </div>
        <div className="flex gap-6 mt-8 w-full max-w-md justify-center">
          <Button
            variant="outline"
            size="lg"
            className="rounded-full px-8 py-3 text-lg border-gray-300 hover:bg-red-50 hover:text-red-600 transition-colors"
            onClick={() => handleResult("non_su")}
            disabled={currentIdx >= cardsToRevise.length}
          >
            Non su
          </Button>
          <Button
            size="lg"
            className="rounded-full px-8 py-3 text-lg bg-primary text-white shadow hover:scale-105 transition-transform"
            onClick={() => handleResult("su")}
            disabled={currentIdx >= cardsToRevise.length}
          >
            Su
          </Button>
        </div>
      </div>
    );
  }

  // Sinon, message d'erreur générique (ne devrait plus arriver)
  return (
    <div className="flex items-center justify-center min-h-[60vh] text-lg text-red-500">
      Aucune carte valide à réviser. Vérifiez vos sets ou réessayez plus tard.
    </div>
  );
}
