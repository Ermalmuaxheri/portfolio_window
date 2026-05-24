import { useEffect, useRef, useState } from "react";
import { Rnd } from "react-rnd";
import type { DesktopIconData } from "../types";

export const ICON_COLOR: Record<string, string> = {
  mypc:        "#4a9eff",
  recyclebin:  "#fbbf24",
  notepad:     "#6ee7b7",
  calculator:  "#a78bfa",
  folder:      "#f59e0b",
  minesweeper: "#ef4444",
  cv:          "#f97316",
};

type Props = {
  icon: DesktopIconData;
  cellW: number;
  cellH: number;
  onOpen: () => void;
  onMove: (col: number, row: number) => void;
  onDelete?: () => void;
  onRename?: (newTitle: string) => void;
};

export default function DesktopIcon({ icon, cellW, cellH, onOpen, onMove, onDelete, onRename }: Props) {
  const [menu,     setMenu]     = useState<{ x: number; y: number } | null>(null);
  const [renaming, setRenaming] = useState(false);
  const [renameVal, setRenameVal] = useState(icon.title);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep local rename value in sync if the title changes externally
  useEffect(() => {
    if (!renaming) setRenameVal(icon.title);
  }, [icon.title, renaming]);

  useEffect(() => {
    if (renaming) inputRef.current?.select();
  }, [renaming]);

  function commitRename() {
    const v = renameVal.trim();
    onRename?.(v || icon.title);
    setRenaming(false);
  }

  return (
    <>
      <Rnd
        position={{ x: icon.col * cellW, y: icon.row * cellH }}
        size={{ width: cellW, height: cellH }}
        enableResizing={false}
        bounds="parent"
        grid={[cellW, cellH]}
        onDragStop={(_, d) => {
          const col = Math.max(0, Math.round(d.x / cellW));
          const row = Math.max(0, Math.round(d.y / cellH));
          onMove(col, row);
        }}
        style={{ zIndex: 2 }}
        dragHandleClassName="icon-inner"
      >
        <div
          className="icon-inner w-full h-full flex flex-col items-center justify-center gap-1 cursor-pointer rounded px-1 hover:bg-white/15 active:bg-white/25 transition-colors select-none"
          onDoubleClick={() => { if (!renaming) onOpen(); }}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setMenu({ x: e.clientX, y: e.clientY });
          }}
        >
          <div
            className="w-12 h-12 rounded-xl flex-none"
            style={{ backgroundColor: ICON_COLOR[icon.type] ?? "#888" }}
          />
          {renaming ? (
            <input
              ref={inputRef}
              className="text-xs text-black text-center w-full bg-white border border-blue-400 rounded px-0.5 outline-none leading-tight"
              value={renameVal}
              onChange={(e) => setRenameVal(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === "Enter")  { e.preventDefault(); commitRename(); }
                if (e.key === "Escape") { setRenaming(false); setRenameVal(icon.title); }
                e.stopPropagation();
              }}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <p className="text-xs text-white text-center leading-tight drop-shadow w-full line-clamp-2">
              {icon.title}
            </p>
          )}
        </div>
      </Rnd>

      {menu && (
        <>
          <div
            className="fixed inset-0 z-[9998]"
            onClick={() => setMenu(null)}
            onContextMenu={(e) => { e.preventDefault(); setMenu(null); }}
          />
          <div
            className="fixed z-[9999] bg-white rounded-md shadow-xl border border-gray-200 py-1 min-w-36 text-sm"
            style={{ top: menu.y, left: menu.x }}
          >
            <button
              className="w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100"
              onClick={() => { onOpen(); setMenu(null); }}
            >
              Open
            </button>
            {onRename && (
              <button
                className="w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100"
                onClick={() => { setRenaming(true); setRenameVal(icon.title); setMenu(null); }}
              >
                Rename
              </button>
            )}
            {onDelete && (
              <>
                <div className="h-px bg-gray-100 mx-2 my-0.5" />
                <button
                  className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50"
                  onClick={() => { onDelete(); setMenu(null); }}
                >
                  Delete
                </button>
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}
