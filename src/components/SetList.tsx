import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type Set = {
  id: string;
  name: string;
  folderId: string;
};

interface SetListProps {
  folderId: string;
  moveTargets?: Set[];
}

export default function SetList({ folderId, moveTargets }: SetListProps) {
  const [sets, setSets] = useState<Set[]>([]);
  const [newSetName, setNewSetName] = useState("");
  // Removed unused states
  const router = useRouter();
  // Déplacer un set dans un autre dossier
  const moveSet = async (setId: string, newFolderId: string) => {
    await fetch("/api/set/move", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ setId, newFolderId }),
    });
    fetchSets();
  };

  const fetchSets = useCallback(async () => {
    const res = await fetch(`/api/set?folderId=${folderId}`);
    setSets(await res.json());
  }, [folderId]);
  useEffect(() => {
    fetchSets();
  }, [fetchSets]);

  const createSet = async () => {
    if (!newSetName.trim()) return;
    await fetch("/api/set", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newSetName, folderId }),
    });
    setNewSetName("");
    fetchSets();
  };

  return (
    <div className="w-full space-y-4 mt-4">
      <div className="flex gap-2 flex-wrap mb-2">
        <Input
          value={newSetName}
          onChange={(e) => setNewSetName(e.target.value)}
          placeholder="Nouveau set..."
          className="max-w-xs"
        />
        <Button
          onClick={createSet}
          variant="default"
          disabled={!newSetName.trim()}
        >
          Créer
        </Button>
      </div>
      <ul className="grid grid-cols-1 gap-2">
        {sets.map((set) => (
          <li
            key={set.id}
            className="group relative flex items-center gap-2 bg-white rounded-lg shadow border border-gray-100 px-4 py-2 hover:shadow-md transition-all cursor-pointer"
            onClick={(e) => {
              // Ne pas ouvrir si clic sur le menu d'action
              if ((e.target as HTMLElement).closest(".set-actions")) return;
              router.push(`/set/${set.id}`);
            }}
          >
            <span aria-hidden className="mr-2">
              📄
            </span>
            <span className="font-semibold truncate max-w-[180px] text-gray-700 group-hover:text-primary transition-colors">
              {set.name}
            </span>
            <div className="set-actions flex gap-1 ml-auto opacity-100 group-hover:opacity-100 transition-opacity relative z-10">
              <details className="relative">
                <summary
                  className="list-none p-1 rounded-full hover:bg-gray-100 cursor-pointer flex items-center justify-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-xl">⋮</span>
                </summary>
                <div className="absolute right-0 mt-2 w-36 bg-white border border-gray-200 rounded shadow-lg flex flex-col z-20">
                  {moveTargets && moveTargets.length > 0 && (
                    <>
                      {/* Bouton Renommer désactivé car la logique n'est pas implémentée */}
                      <button
                        className="px-4 py-2 text-left hover:bg-gray-50 opacity-50 cursor-not-allowed"
                        disabled
                      >
                        ✏️ Renommer
                      </button>
                      <details>
                        <summary className="px-4 py-2 text-left hover:bg-gray-50 cursor-pointer">
                          ↔️ Déplacer
                        </summary>
                        <div className="flex flex-col gap-1 p-2">
                          {moveTargets
                            .filter((f) => f.id !== folderId)
                            .map((target) => (
                              <button
                                key={target.id}
                                className="text-left hover:underline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveSet(set.id, target.id);
                                }}
                              >
                                {target.name}
                              </button>
                            ))}
                        </div>
                      </details>
                    </>
                  )}
                  <button
                    className="px-4 py-2 text-left hover:bg-gray-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/set/${set.id}`);
                    }}
                  >
                    📄 Ouvrir
                  </button>
                </div>
              </details>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
