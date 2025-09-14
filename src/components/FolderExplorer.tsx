"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import React, { useEffect, useState } from "react";
import SetList from "./SetList";

type Folder = {
  id: string;
  name: string;
  parentFolderId: string | null;
};

export default function FolderExplorer() {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [newName, setNewName] = useState("");
  const [parentId, setParentId] = useState<string | null>(null); // dossier courant
  const [selected, setSelected] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [path, setPath] = useState<Folder[]>([]); // chemin de navigation
  const [error, setError] = useState<string>("");

  // Charger les dossiers
  // Récupère les dossiers enfants du dossier courant
  const fetchFolders = React.useCallback(
    async (pid: string | null = parentId) => {
      try {
        const res = await fetch("/api/folder");
        const all: Folder[] = await res.json();
        setFolders(all.filter((f) => f.parentFolderId === pid));
      } catch {
        setFolders([]);
      }
    },
    [parentId]
  );
  useEffect(() => {
    fetchFolders();
  }, [parentId, fetchFolders]);

  // Créer un dossier
  const createFolder = async () => {
    if (!newName.trim()) return;
    setError("");
    try {
      const res = await fetch("/api/folder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName, parentFolderId: parentId }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data?.error || "Erreur lors de la création du dossier.");
        return;
      }
      setNewName("");
      fetchFolders();
    } catch {
      setError("Erreur réseau ou serveur.");
    }
  };

  // Renommer un dossier
  const renameFolder = async (id: string) => {
    try {
      await fetch(`/api/folder/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: renameValue }),
      });
      setRenameValue("");
      setSelected(null);
      fetchFolders();
    } catch {}
  };

  // Supprimer un dossier
  const deleteFolder = async (id: string) => {
    try {
      await fetch(`/api/folder/${id}`, { method: "DELETE" });
      fetchFolders();
    } catch {}
  };

  // Naviguer dans un dossier (afficher ses sous-dossiers)
  const enterFolder = (folder: Folder) => {
    setParentId(folder.id);
    setPath([...path, folder]);
  };

  // Déplacer un dossier dans un autre dossier
  const moveFolder = async (folderId: string, newParentId: string | null) => {
    await fetch("/api/folder/move", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folderId, newParentId }),
    });
    fetchFolders();
  };

  // (Suppression de la fonction getMoveTargets non utilisée)

  // Remonter d'un niveau
  const goUp = () => {
    const newPath = [...path];
    newPath.pop();
    setParentId(newPath.length ? newPath[newPath.length - 1].id : null);
    setPath(newPath);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <nav className="text-sm text-muted-foreground flex items-center gap-1">
          <span className="font-bold text-gray-400">/</span>
          {path.map((f: Folder, i: number) => (
            <span
              key={f.id + "-" + i}
              className="truncate max-w-[120px] flex items-center gap-1"
            >
              <button
                className="hover:underline text-primary"
                onClick={() => {
                  setParentId(f.id);
                  setPath(path.slice(0, i + 1));
                }}
              >
                {f.name}
              </button>
              <span className="font-bold text-gray-400">/</span>
            </span>
          ))}
        </nav>
        {parentId && (
          <Button
            variant="ghost"
            size="icon"
            onClick={goUp}
            title="Retour au dossier parent"
          >
            <span aria-hidden>⬅️</span>
          </Button>
        )}
      </div>
      <div className="flex gap-2 flex-wrap mb-4">
        <Input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nouveau dossier..."
          className="max-w-xs"
        />
        <Button
          onClick={createFolder}
          variant="default"
          disabled={!newName.trim()}
        >
          Créer
        </Button>
      </div>
      {error && <div className="text-red-500 text-sm mb-2">{error}</div>}
      <ul className="grid grid-cols-1 gap-2">
        {folders.map((folder) => (
          <li
            key={folder.id}
            className="group relative flex items-center gap-2 bg-white rounded-lg shadow border border-gray-100 px-4 py-2 hover:shadow-md transition-all cursor-pointer"
            onClick={(e) => {
              // Ne pas ouvrir si clic sur le menu d'action
              if ((e.target as HTMLElement).closest(".folder-actions")) return;
              enterFolder(folder);
            }}
          >
            <span aria-hidden className="mr-2">
              📁
            </span>
            {selected === folder.id ? (
              <>
                <Input
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  className="max-w-xs"
                  size={20}
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                />
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    renameFolder(folder.id);
                  }}
                  variant="default"
                  size="sm"
                >
                  Valider
                </Button>
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelected(null);
                  }}
                  variant="outline"
                  size="sm"
                >
                  Annuler
                </Button>
              </>
            ) : (
              <>
                <span className="truncate max-w-[120px] font-medium text-gray-700 group-hover:text-primary transition-colors">
                  {folder.name}
                </span>
                <div className="folder-actions flex gap-1 ml-auto opacity-100 group-hover:opacity-100 transition-opacity relative z-10">
                  <details className="relative">
                    <summary
                      className="list-none p-1 rounded-full hover:bg-gray-100 cursor-pointer flex items-center justify-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="text-xl">⋮</span>
                    </summary>
                    <div className="absolute right-0 mt-2 w-36 bg-white border border-gray-200 rounded shadow-lg flex flex-col z-20">
                      <button
                        className="px-4 py-2 text-left hover:bg-gray-50"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelected(folder.id);
                          setRenameValue(folder.name);
                        }}
                      >
                        ✏️ Renommer
                      </button>
                      <button
                        className="px-4 py-2 text-left hover:bg-gray-50"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteFolder(folder.id);
                        }}
                      >
                        🗑️ Supprimer
                      </button>
                      <details>
                        <summary className="px-4 py-2 text-left hover:bg-gray-50 cursor-pointer">
                          ↔️ Déplacer
                        </summary>
                        <div className="flex flex-col gap-1 p-2">
                          <button
                            className="text-left hover:underline"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveFolder(folder.id, null);
                            }}
                          >
                            Racine
                          </button>
                          {folders
                            .filter((f) => f.id !== folder.id)
                            .map((target) => (
                              <button
                                key={target.id}
                                className="text-left hover:underline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveFolder(folder.id, target.id);
                                }}
                              >
                                {target.name}
                              </button>
                            ))}
                        </div>
                      </details>
                    </div>
                  </details>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
      {parentId && (
        <div className="mt-6">
          <SetList folderId={parentId} />
        </div>
      )}
    </div>
  );
}
