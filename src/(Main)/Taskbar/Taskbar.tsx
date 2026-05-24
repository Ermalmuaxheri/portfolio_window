import type { WinState } from "../../types";

type Props = {
  minimizedWindows: WinState[];
  onRestore: (id: string) => void;
};

export default function Taskbar({ minimizedWindows, onRestore }: Props) {
  return (
    <div className="h-12 bg-gray-900 border-t border-gray-700 flex items-center px-3 gap-1 select-none flex-none">
      <button className="text-white text-sm px-4 py-1.5 rounded hover:bg-white/10 transition-colors font-medium">
        Start
      </button>

      {minimizedWindows.length > 0 && (
        <div className="w-px h-6 bg-gray-600 mx-1" />
      )}

      {minimizedWindows.map((w) => (
        <button
          key={w.id}
          className="text-white text-xs px-3 py-1.5 bg-white/10 border border-white/15 rounded hover:bg-white/20 transition-colors max-w-36 truncate"
          onClick={() => onRestore(w.id)}
          title={w.title}
        >
          {w.title}
        </button>
      ))}
    </div>
  );
}
