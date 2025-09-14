"use client";
import FlashcardList from "@/components/FlashcardList";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface SetPageParams {
  params: Promise<{ id: string }>;
}

interface FlashcardSet {
  id: string;
  name: string;
  description?: string;
  // Ajoute d'autres champs si besoin
}

export default function SetPage({ params }: SetPageParams) {
  const [set, setSet] = useState<FlashcardSet | { error: boolean } | null>(
    null
  );
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  // params est une Promise<{ id: string }>
  const [id, setId] = useState<string>("");
  useEffect(() => {
    params.then((p) => setId(p.id));
  }, [params]);

  useEffect(() => {
    fetch(`/api/set/${id}`)
      .then(async (res) => {
        if (!res.ok) {
          setSet({ error: true });
          setLoading(false);
          return;
        }
        try {
          const data = await res.json();
          setSet(data);
          setName(data.name || "");
          setDescription(data.description || "");
        } catch {
          setSet({ error: true });
        }
        setLoading(false);
      })
      .catch(() => {
        setSet({ error: true });
        setLoading(false);
      });
  }, [id]);

  const save = async () => {
    setSaving(true);
    await fetch(`/api/set/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    setSaving(false);
    router.refresh();
  };

  if (loading) return <div>Chargement...</div>;
  if (!set || ("error" in set && set.error))
    return <div>Set introuvable ou accès refusé.</div>;

  return (
    <div className="w-full min-h-[80vh] flex flex-col items-center bg-gray-50 animate-fade-in">
      <header className="sticky top-0 z-10 w-full bg-gray-50/80 backdrop-blur border-b border-gray-100 flex items-center justify-between px-4 py-3 mb-4">
        <Button
          onClick={() => router.back()}
          variant="ghost"
          size="icon"
          title="Retour"
        >
          ⬅️
        </Button>
        <span className="text-lg font-bold text-primary">Set</span>
        <div className="w-8" />
      </header>
      <div className="w-full max-w-2xl mx-auto mt-4 px-2">
        <Card className="mb-6 shadow-lg border border-gray-100">
          <CardHeader>
            <CardTitle className="text-2xl text-primary">
              Modifier le set
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <label className="block mb-1 font-medium">Nom</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full"
                maxLength={64}
              />
            </div>
            <div className="mb-4">
              <label className="block mb-1 font-medium">Description</label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full"
                maxLength={256}
              />
            </div>
            <Button onClick={save} className="mb-2" disabled={saving}>
              {saving ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </CardContent>
        </Card>
        <div className="mb-8">
          <FlashcardList setId={id} />
        </div>
      </div>
    </div>
  );
}
