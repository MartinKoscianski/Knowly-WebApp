import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";

type Flashcard = {
  id: string;
  recto: string;
  verso: string;
  rectoType?: string;
  versoType?: string;
  hint?: string;
};

export default function FlashcardList({ setId }: { setId: string }) {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [recto, setRecto] = useState("");
  const [verso, setVerso] = useState("");
  const [hint, setHint] = useState("");
  const [rectoType, setRectoType] = useState<string>("text");
  const [versoType, setVersoType] = useState<string>("text");

  const fetchCards = async () => {
    try {
      const res = await fetch(`/api/flashcard?setId=${setId}`);
      setCards(await res.json());
    } catch {
      setCards([]);
    }
  };
  useEffect(() => {
    fetchCards();
  }, [setId]);

  const createCard = async () => {
    if (!recto.trim() || !verso.trim()) return;
    await fetch("/api/flashcard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        flashcardSetId: setId,
        recto,
        rectoType,
        verso,
        versoType,
        hint,
      }),
    });
    setRecto("");
    setRectoType("text");
    setVerso("");
    setVersoType("text");
    setHint("");
    fetchCards();
  };

  const [editId, setEditId] = useState<string | null>(null);
  const [editRecto, setEditRecto] = useState("");
  const [editVerso, setEditVerso] = useState("");
  const [editHint, setEditHint] = useState("");
  const [editRectoType, setEditRectoType] = useState<string>("text");
  const [editVersoType, setEditVersoType] = useState<string>("text");

  const startEdit = (card: Flashcard) => {
    setEditId(card.id);
    setEditRecto(card.recto);
    setEditRectoType(card.rectoType || "text");
    setEditVerso(card.verso);
    setEditVersoType(card.versoType || "text");
    setEditHint(card.hint || "");
  };
  const cancelEdit = () => {
    setEditId(null);
    setEditRecto("");
    setEditVerso("");
    setEditHint("");
  };
  const saveEdit = async () => {
    await fetch(`/api/flashcard/${editId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recto: editRecto,
        rectoType: editRectoType,
        verso: editVerso,
        versoType: editVersoType,
        hint: editHint,
      }),
    });
    cancelEdit();
    fetchCards();
  };
  const deleteCard = async (id: string) => {
    await fetch(`/api/flashcard/${id}`, { method: "DELETE" });
    fetchCards();
  };

  function renderContent(content: string, type: string | undefined) {
    switch (type) {
      case "image":
        return (
          <img src={content} alt="recto/verso" className="my-2 max-h-32" />
        );
      case "audio":
        return <audio src={content} controls className="my-2 w-full" />;
      case "video":
        return <video src={content} controls className="my-2 w-full" />;
      default:
        return <span>{content}</span>;
    }
  }

  return (
    <Card className="mt-8 p-4">
      <h2 className="text-lg font-bold mb-2">Flashcards</h2>
      <div className="flex gap-2 mb-2 flex-wrap">
        <select
          value={rectoType}
          onChange={(e) => setRectoType(e.target.value)}
          className="max-w-xs border rounded px-2"
        >
          <option value="text">Texte recto</option>
          <option value="image">Image recto</option>
          <option value="audio">Audio recto</option>
          <option value="video">Vidéo recto</option>
        </select>
        {rectoType === "text" ? (
          <Input
            value={recto}
            onChange={(e) => setRecto(e.target.value)}
            placeholder="Recto (texte)"
            className="max-w-xs"
          />
        ) : (
          <Input
            value={recto}
            onChange={(e) => setRecto(e.target.value)}
            placeholder="URL recto"
            className="max-w-xs"
          />
        )}
        <select
          value={versoType}
          onChange={(e) => setVersoType(e.target.value)}
          className="max-w-xs border rounded px-2"
        >
          <option value="text">Texte verso</option>
          <option value="image">Image verso</option>
          <option value="audio">Audio verso</option>
          <option value="video">Vidéo verso</option>
        </select>
        {versoType === "text" ? (
          <Input
            value={verso}
            onChange={(e) => setVerso(e.target.value)}
            placeholder="Verso (texte)"
            className="max-w-xs"
          />
        ) : (
          <Input
            value={verso}
            onChange={(e) => setVerso(e.target.value)}
            placeholder="URL verso"
            className="max-w-xs"
          />
        )}
        <Input
          value={hint}
          onChange={(e) => setHint(e.target.value)}
          placeholder="Indice (optionnel)"
          className="max-w-xs"
        />
        <Button
          onClick={createCard}
          variant="default"
          disabled={!recto.trim() || !verso.trim()}
        >
          Ajouter
        </Button>
      </div>
      <ul className="space-y-2">
        {cards.map((card) => (
          <li key={card.id}>
            <Card className="p-3">
              {editId === card.id ? (
                <>
                  <select
                    value={editRectoType}
                    onChange={(e) => setEditRectoType(e.target.value)}
                    className="mb-1 border rounded px-2"
                  >
                    <option value="text">Texte recto</option>
                    <option value="image">Image recto</option>
                    <option value="audio">Audio recto</option>
                    <option value="video">Vidéo recto</option>
                  </select>
                  {editRectoType === "text" ? (
                    <Input
                      value={editRecto}
                      onChange={(e) => setEditRecto(e.target.value)}
                      className="mb-1"
                      placeholder="Recto (texte)"
                    />
                  ) : (
                    <Input
                      value={editRecto}
                      onChange={(e) => setEditRecto(e.target.value)}
                      className="mb-1"
                      placeholder="URL recto"
                    />
                  )}
                  <select
                    value={editVersoType}
                    onChange={(e) => setEditVersoType(e.target.value)}
                    className="mb-1 border rounded px-2"
                  >
                    <option value="text">Texte verso</option>
                    <option value="image">Image verso</option>
                    <option value="audio">Audio verso</option>
                    <option value="video">Vidéo verso</option>
                  </select>
                  {editVersoType === "text" ? (
                    <Input
                      value={editVerso}
                      onChange={(e) => setEditVerso(e.target.value)}
                      className="mb-1"
                      placeholder="Verso (texte)"
                    />
                  ) : (
                    <Input
                      value={editVerso}
                      onChange={(e) => setEditVerso(e.target.value)}
                      className="mb-1"
                      placeholder="URL verso"
                    />
                  )}
                  <Input
                    value={editHint}
                    onChange={(e) => setEditHint(e.target.value)}
                    className="mb-1"
                    placeholder="Indice (optionnel)"
                  />
                  <div className="flex gap-2 mt-2">
                    <Button onClick={saveEdit} size="sm">
                      Enregistrer
                    </Button>
                    <Button onClick={cancelEdit} variant="outline" size="sm">
                      Annuler
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <span>
                    <b>Recto :</b> {renderContent(card.recto, card.rectoType)}
                  </span>
                  <br />
                  <span>
                    <b>Verso :</b> {renderContent(card.verso, card.versoType)}
                  </span>
                  <br />
                  {card.hint && (
                    <span className="text-xs text-muted-foreground">
                      Indice : {card.hint}
                    </span>
                  )}
                  <br />
                  <div className="flex gap-2 mt-2">
                    <Button
                      onClick={() => startEdit(card)}
                      variant="outline"
                      size="sm"
                    >
                      Modifier
                    </Button>
                    <Button
                      onClick={() => deleteCard(card.id)}
                      variant="destructive"
                      size="sm"
                    >
                      Supprimer
                    </Button>
                  </div>
                </>
              )}
            </Card>
          </li>
        ))}
      </ul>
    </Card>
  );
}
