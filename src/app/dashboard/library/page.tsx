import FolderExplorer from "../../../components/FolderExplorer";

export default function LibraryPage() {
  return (
    <div className="w-full min-h-[80vh] bg-gray-50 rounded-2xl shadow-lg overflow-hidden animate-fade-in">
      <header className="sticky top-0 z-10 bg-white p-6 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-primary mb-1">
          Ma bibliothèque
        </h1>
        <p className="text-gray-400 text-sm">
          Organisez vos dossiers et sets de fiches.
        </p>
      </header>
      <div className="flex-1 overflow-y-auto p-6">
        <FolderExplorer />
      </div>
    </div>
  );
}
