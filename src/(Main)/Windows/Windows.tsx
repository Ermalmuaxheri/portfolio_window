import { useState, useRef } from "react";
import type { DesktopIconData, WinState, TrashItem, WinType } from "../../types";
import DesktopIcon from "../../Components/DesktopIcon";
import TabRnd from "../../Components/TabRnd";
import Calculator from "../../Components/Calculator";
import Notepad from "../../Components/Notepad";
import Minesweeper from "../../Components/Minesweeper";

type Props = {
  icons: DesktopIconData[];
  windows: WinState[];
  trash: TrashItem[];
  cellW: number;
  cellH: number;
  onMoveIcon: (id: string, col: number, row: number) => void;
  onOpenWindow: (type: WinType, title: string, iconId?: string) => void;
  onCloseWindow: (id: string) => void;
  onMinimizeWindow: (id: string) => void;
  onCreateNotepad: () => void;
  onCreateFolder: () => void;
  onCreateFileInFolder: (folderId: string) => void;
  onDeleteIcon: (iconId: string) => void;
  onRenameIcon: (iconId: string, newTitle: string) => void;
  onUpdateWindowContent: (winId: string, content: string) => void;
  onRestoreFromTrash: (trashId: string) => void;
};

const WIN_SIZE: Record<WinType, { width: number; height: number }> = {
  calculator:  { width: 260, height: 420 },
  notepad:     { width: 520, height: 380 },
  mypc:        { width: 480, height: 320 },
  recyclebin:  { width: 480, height: 360 },
  folder:      { width: 520, height: 380 },
  minesweeper: { width: 320, height: 420 },
  cv:          { width: 680, height: 860 },
};

// ── Recycle Bin window content ──────────────────────────────────────
function RecycleBin({
  trash,
  onRestore,
}: {
  trash: TrashItem[];
  onRestore: (id: string) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-2">
      <div className="flex-1 min-h-0 overflow-auto">
        {trash.length === 0 ? (
          <p className="text-sm text-gray-400 italic select-none">Recycle Bin is empty.</p>
        ) : (
          <div className="flex flex-col gap-0.5">
            {trash.map((item) => (
              <div
                key={item.id}
                className={[
                  "flex items-center gap-2 px-2 py-1.5 rounded cursor-default select-none",
                  selected === item.id
                    ? "bg-blue-100 border border-blue-300"
                    : "hover:bg-gray-100 border border-transparent",
                ].join(" ")}
                onClick={() => setSelected(item.id === selected ? null : item.id)}
              >
                <span className="text-base">🗑️</span>
                <span className="text-sm text-gray-700 flex-1">{item.title}</span>
                <span className="text-xs text-gray-400">{item.type}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="flex justify-end pt-1 border-t border-gray-200">
        <button
          className="px-4 py-1.5 text-sm rounded bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          disabled={selected === null}
          onClick={() => {
            if (selected) { onRestore(selected); setSelected(null); }
          }}
        >
          Restore
        </button>
      </div>
    </div>
  );
}

// ── Folder window content ───────────────────────────────────────────
function FolderContent({
  folderId,
  icons,
  onOpen,
  onDelete,
  onRename,
  onCreateFile,
}: {
  folderId: string;
  icons: DesktopIconData[];
  onOpen: (iconId: string, type: WinType, title: string) => void;
  onDelete: (iconId: string) => void;
  onRename: (iconId: string, newTitle: string) => void;
  onCreateFile: () => void;
}) {
  const files = icons.filter((ic) => ic.parentId === folderId);
  const [fileMenu,  setFileMenu]  = useState<{ x: number; y: number; iconId: string } | null>(null);
  const [bgMenu,    setBgMenu]    = useState<{ x: number; y: number } | null>(null);
  const [renaming,  setRenaming]  = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function startRename(iconId: string, currentTitle: string) {
    setRenaming(iconId);
    setRenameVal(currentTitle);
    setTimeout(() => inputRef.current?.select(), 0);
  }

  function commitRename() {
    if (renaming) {
      const v = renameVal.trim();
      if (v) onRename(renaming, v);
    }
    setRenaming(null);
  }

  return (
    <div
      className="flex-1 min-h-0 flex flex-wrap content-start gap-3 p-3 bg-white overflow-auto"
      onContextMenu={(e) => {
        e.preventDefault();
        setFileMenu(null);
        setBgMenu({ x: e.clientX, y: e.clientY });
      }}
      onClick={() => { setFileMenu(null); setBgMenu(null); }}
    >
      {files.length === 0 && (
        <p className="text-sm text-gray-400 italic select-none w-full text-center pt-8">
          Empty folder — right-click to add a file.
        </p>
      )}

      {files.map((ic) => (
        <div
          key={ic.id}
          className="flex flex-col items-center gap-1 w-16 cursor-default select-none hover:bg-blue-50 rounded p-1"
          onDoubleClick={() => { if (renaming !== ic.id) onOpen(ic.id, ic.type, ic.title); }}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setBgMenu(null);
            setFileMenu({ x: e.clientX, y: e.clientY, iconId: ic.id });
          }}
        >
          <div className="w-10 h-10 rounded-lg bg-[#6ee7b7] flex-none" />
          {renaming === ic.id ? (
            <input
              ref={inputRef}
              className="text-xs text-black text-center w-full bg-white border border-blue-400 rounded px-0.5 outline-none leading-tight"
              value={renameVal}
              onChange={(e) => setRenameVal(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === "Enter")  { e.preventDefault(); commitRename(); }
                if (e.key === "Escape") setRenaming(null);
                e.stopPropagation();
              }}
              onClick={(e) => e.stopPropagation()}
              autoFocus
            />
          ) : (
            <p className="text-xs text-center text-gray-700 leading-tight line-clamp-2 w-full break-words">
              {ic.title}
            </p>
          )}
        </div>
      ))}

      {/* File context menu */}
      {fileMenu && (
        <>
          <div
            className="fixed inset-0 z-[9998]"
            onClick={() => setFileMenu(null)}
            onContextMenu={(e) => { e.preventDefault(); setFileMenu(null); }}
          />
          <div
            className="fixed z-[9999] bg-white rounded-md shadow-xl border border-gray-200 py-1 text-sm min-w-36"
            style={{ top: fileMenu.y, left: fileMenu.x }}
          >
            <button
              className="w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100"
              onClick={() => {
                const ic = files.find((f) => f.id === fileMenu.iconId);
                if (ic) onOpen(ic.id, ic.type, ic.title);
                setFileMenu(null);
              }}
            >
              Open
            </button>
            <button
              className="w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100"
              onClick={() => {
                const ic = files.find((f) => f.id === fileMenu.iconId);
                if (ic) startRename(ic.id, ic.title);
                setFileMenu(null);
              }}
            >
              Rename
            </button>
            <div className="h-px bg-gray-100 mx-2 my-0.5" />
            <button
              className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50"
              onClick={() => { onDelete(fileMenu.iconId); setFileMenu(null); }}
            >
              Delete
            </button>
          </div>
        </>
      )}

      {/* Background context menu */}
      {bgMenu && (
        <>
          <div
            className="fixed inset-0 z-[9998]"
            onClick={() => setBgMenu(null)}
            onContextMenu={(e) => { e.preventDefault(); setBgMenu(null); }}
          />
          <div
            className="fixed z-[9999] bg-white rounded-md shadow-xl border border-gray-200 py-1 text-sm min-w-36"
            style={{ top: bgMenu.y, left: bgMenu.x }}
          >
            <button
              className="w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100"
              onClick={() => { onCreateFile(); setBgMenu(null); }}
            >
              New File
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ── Desktop ─────────────────────────────────────────────────────────
export default function Windows({
  icons,
  windows,
  trash,
  cellW,
  cellH,
  onMoveIcon,
  onOpenWindow,
  onCloseWindow,
  onMinimizeWindow,
  onCreateNotepad,
  onCreateFolder,
  onCreateFileInFolder,
  onDeleteIcon,
  onRenameIcon,
  onUpdateWindowContent,
  onRestoreFromTrash,
}: Props) {
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);

  function renderContent(w: WinState) {
    switch (w.type) {
      case "calculator":
        return <Calculator />;
      case "notepad":
        return (
          <Notepad
            content={w.content}
            onChange={(text) => onUpdateWindowContent(w.id, text)}
          />
        );
      case "mypc":
        return <p className="text-sm text-gray-500 select-none">This PC — no drives connected.</p>;
      case "recyclebin":
        return <RecycleBin trash={trash} onRestore={onRestoreFromTrash} />;
      case "folder":
        return (
          <FolderContent
            folderId={w.iconId ?? ""}
            icons={icons}
            onOpen={(iconId, type, title) => onOpenWindow(type, title, iconId)}
            onDelete={onDeleteIcon}
            onRename={onRenameIcon}
            onCreateFile={() => { if (w.iconId) onCreateFileInFolder(w.iconId); }}
          />
        );
      case "minesweeper":
        return <Minesweeper />;
      case "cv":
        return (
          <img
            src="/cv.jpg"
            alt="CV"
            className="w-full h-full object-contain bg-gray-100"
            draggable={false}
          />
        );
    }
  }

  const desktopIcons = icons.filter((ic) => ic.parentId === null);

  return (
    <div
      className="relative w-full h-full select-none"
      style={{
        background: "linear-gradient(160deg, #0f3460 0%, #16537e 60%, #0d2137 100%)",
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        setMenu({ x: e.clientX, y: e.clientY });
      }}
      onClick={() => setMenu(null)}
    >
      {/* ── Desktop icons ─────────────────────────────────────── */}
      {desktopIcons.map((icon) => (
        <DesktopIcon
          key={icon.id}
          icon={icon}
          cellW={cellW}
          cellH={cellH}
          onOpen={() => onOpenWindow(icon.type, icon.title, icon.id)}
          onMove={(col, row) => onMoveIcon(icon.id, col, row)}
          onDelete={icon.deletable ? () => onDeleteIcon(icon.id) : undefined}
          onRename={(newTitle) => onRenameIcon(icon.id, newTitle)}
        />
      ))}

      {/* ── Open windows (minimised ones stay mounted but invisible) ── */}
      {windows.map((w) => {
        const { width, height } = WIN_SIZE[w.type];
        return (
          <TabRnd
            key={w.id}
            title={w.title}
            width={width}
            height={height}
            defaultPosition={w.position}
            onClose={() => onCloseWindow(w.id)}
            onMinimize={() => onMinimizeWindow(w.id)}
            noPadding={w.type === "calculator" || w.type === "minesweeper" || w.type === "folder" || w.type === "cv"}
            hidden={w.isMinimized}
          >
            {renderContent(w)}
          </TabRnd>
        );
      })}

      {/* ── Desktop right-click menu ───────────────────────────── */}
      {menu && (
        <>
          <div
            className="fixed inset-0 z-[9998]"
            onClick={() => setMenu(null)}
            onContextMenu={(e) => { e.preventDefault(); setMenu(null); }}
          />
          <div
            className="fixed z-[9999] bg-white rounded-md shadow-xl border border-gray-200 py-1 min-w-44 text-sm"
            style={{ top: menu.y, left: menu.x }}
          >
            <button
              className="w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100 transition-colors"
              onClick={() => { onCreateNotepad(); setMenu(null); }}
            >
              New Notepad
            </button>
            <button
              className="w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100 transition-colors"
              onClick={() => { onCreateFolder(); setMenu(null); }}
            >
              New Folder
            </button>
          </div>
        </>
      )}
    </div>
  );
}
