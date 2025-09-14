"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useEffect, useState } from "react";

export default function StatsPage() {
  interface Stats {
    totalFlashcards: number;
    totalSets: number;
    totalSessions: number;
    totalReviewed: number;
    bestStreak: number;
    lastSessionDate?: string;
    successRate: number;
    toReviewToday: number;
    last14Days: number[];
    // Ajoute d'autres champs si besoin
  }
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/user/stats")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.error) {
          setStats(null);
        } else {
          setStats(data);
        }
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-lg text-gray-500">
        Chargement…
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-lg text-red-500">
        Impossible de charger les statistiques.
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto py-10 px-4 animate-fade-in">
      <h1 className="text-3xl font-bold mb-2 text-primary">Statistiques</h1>
      <p className="text-muted-foreground mb-8">
        Suivez votre progression et vos habitudes d&apos;apprentissage.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Cartes totales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {stats.totalFlashcards}
            </div>
            <div className="text-gray-400 text-sm">
              Nombre total de flashcards créées
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Sets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {stats.totalSets}
            </div>
            <div className="text-gray-400 text-sm">
              Nombre de sets de fiches
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Sessions de révision</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {stats.totalSessions}
            </div>
            <div className="text-gray-400 text-sm">
              Nombre de sessions de révision effectuées
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Cartes révisées</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {stats.totalReviewed}
            </div>
            <div className="text-gray-400 text-sm">
              Nombre total de révisions de cartes
            </div>
          </CardContent>
        </Card>
      </div>
      <Separator className="my-8" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Meilleure série de jours consécutifs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats.bestStreak} jours
            </div>
            <div className="text-gray-400 text-sm">
              Votre meilleure habitude de révision
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Dernière session</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-primary">
              {stats.lastSessionDate
                ? new Date(stats.lastSessionDate).toLocaleDateString()
                : "-"}
            </div>
            <div className="text-gray-400 text-sm">
              Date de la dernière session de révision
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Taux de réussite global</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {stats.successRate}%
            </div>
            <div className="text-gray-400 text-sm">
              Pourcentage de cartes marquées &quot;su&quot;
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Cartes à réviser aujourd&apos;hui</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">
              {stats.toReviewToday}
            </div>
            <div className="text-gray-400 text-sm">
              Cartes à réviser ce jour
            </div>
          </CardContent>
        </Card>
      </div>
      <Separator className="my-8" />
      <div className="mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Progression sur les 14 derniers jours</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Graphique de progression (à implémenter avec une lib de chart si besoin) */}
            <div className="flex gap-1 items-end h-24">
              {stats.last14Days.map((n: number, i: number) => (
                <div
                  key={i}
                  className="flex-1 bg-primary/30 rounded"
                  style={{ height: `${8 + n * 12}px` }}
                  title={`Jour ${i + 1}: ${n} cartes`}
                />
              ))}
            </div>
            <div className="flex justify-between text-xs text-gray-400 mt-2">
              <span>il y a 14j</span>
              <span>aujourd&apos;hui</span>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="flex justify-end">
        <Button variant="outline" onClick={() => window.location.reload()}>
          Actualiser
        </Button>
      </div>
    </div>
  );
}
