import { useState } from "react";
import { CELL_W, CELL_H } from "./types";
import type { DesktopIconData, WinState, TrashItem, WinType } from "./types";
import Desktop from "./(Main)/Windows/Windows";
import Taskbar from "./(Main)/Taskbar/Taskbar";

let _id = 0;
const uid = () => String(++_id);

const INITIAL_ICONS: DesktopIconData[] = [
  { id: "icon-mypc",        type: "mypc",        title: "My PC",       col: 0, row: 0, deletable: false, content: "", parentId: null },
  { id: "icon-recyclebin",  type: "recyclebin",  title: "Recycle Bin", col: 0, row: 1, deletable: false, content: "", parentId: null },
  { id: "icon-notepad",     type: "notepad",     title: "Notepad",     col: 0, row: 2, deletable: true,  content: "", parentId: null },
  { id: "icon-calculator",  type: "calculator",  title: "Calculator",  col: 0, row: 3, deletable: true,  content: "", parentId: null },
  { id: "icon-minesweeper", type: "minesweeper", title: "Minesweeper", col: 0, row: 4, deletable: true,  content: "", parentId: null },
  { id: "icon-cv",          type: "cv",          title: "CV",          col: 0, row: 5, deletable: true,  content: "", parentId: null },
];

/**
 * Find the next free desktop grid cell.
 * Scans column-by-column, going DOWN each column before moving right.
 * This gives the Windows-style "fill downward first" behaviour.
 */
function freeDeskCell(icons: DesktopIconData[]): { col: number; row: number } {
  const occupied = new Set(
    icons.filter((ic) => ic.parentId === null).map((ic) => `${ic.col},${ic.row}`),
  );
  for (let col = 0; col < 10; col++) {
    for (let row = 0; row < 40; row++) {
      if (!occupied.has(`${col},${row}`)) return { col, row };
    }
  }
  return { col: 0, row: 99 };
}

/** Restore-time: find a free desktop cell, preferring the original position. */
function freeRestoreCell(
  preferCol: number,
  preferRow: number,
  icons: DesktopIconData[],
): { col: number; row: number } {
  const occupied = new Set(
    icons.filter((ic) => ic.parentId === null).map((ic) => `${ic.col},${ic.row}`),
  );
  if (!occupied.has(`${preferCol},${preferRow}`)) return { col: preferCol, row: preferRow };
  for (let col = 0; col < 10; col++) {
    for (let row = 0; row < 40; row++) {
      if (!occupied.has(`${col},${row}`)) return { col, row };
    }
  }
  return { col: 0, row: 99 };
}

export default function App() {
  const [icons,   setIcons]   = useState<DesktopIconData[]>(INITIAL_ICONS);
  const [windows, setWindows] = useState<WinState[]>([]);
  const [trash,   setTrash]   = useState<TrashItem[]>([]);

  // ── Window handlers ──────────────────────────────────────────────
  function openWindow(type: WinType, title: string, iconId?: string) {
    // Singleton windows — restore instead of duplicate
    if (type === "mypc" || type === "recyclebin") {
      const existing = windows.find((w) => w.type === type);
      if (existing) {
        setWindows((prev) => prev.map((w) => w.id === existing.id ? { ...w, isMinimized: false } : w));
        return;
      }
    }
    const id   = `win-${uid()}`;
    const off  = (_id % 8) * 28;
    const saved = icons.find((ic) => ic.id === iconId)?.content ?? "";
    setWindows((prev) => [
      ...prev,
      { id, iconId, type, title, position: { x: 110 + off, y: 80 + off }, isMinimized: false, content: saved },
    ]);
  }

  function closeWindow(id: string) {
    setWindows((prev) => {
      const win = prev.find((w) => w.id === id);
      // Persist notepad text to icon on close
      if (win?.type === "notepad" && win.iconId) {
        setIcons((ics) => ics.map((ic) => ic.id === win.iconId ? { ...ic, content: win.content } : ic));
      }
      return prev.filter((w) => w.id !== id);
    });
  }

  function minimizeWindow(id: string) {
    setWindows((prev) => prev.map((w) => w.id === id ? { ...w, isMinimized: true } : w));
  }

  function restoreWindow(id: string) {
    setWindows((prev) => prev.map((w) => w.id === id ? { ...w, isMinimized: false } : w));
  }

  function updateWindowContent(winId: string, content: string) {
    setWindows((prev) => prev.map((w) => w.id === winId ? { ...w, content } : w));
  }

  // ── Icon handlers ────────────────────────────────────────────────
  function moveIcon(id: string, col: number, row: number) {
    setIcons((prev) => {
      const moved = prev.find((ic) => ic.id === id);
      if (!moved) return prev;

      // Only compare against icons at the same level (desktop)
      const collision = prev.find(
        (ic) => ic.col === col && ic.row === row && ic.id !== id && ic.parentId === null,
      );

      if (!collision) {
        return prev.map((ic) => ic.id === id ? { ...ic, col, row } : ic);
      }

      // Drop onto a folder → move inside it
      if (collision.type === "folder") {
        const folderFiles = prev.filter((ic) => ic.parentId === collision.id);
        return prev.map((ic) =>
          ic.id === id
            ? { ...ic, col: folderFiles.length, row: 0, parentId: collision.id }
            : ic,
        );
      }

      // Otherwise swap
      return prev.map((ic) => {
        if (ic.id === id)           return { ...ic, col, row };
        if (ic.id === collision.id) return { ...ic, col: moved.col, row: moved.row };
        return ic;
      });
    });
  }

  function renameIcon(iconId: string, newTitle: string) {
    if (!newTitle.trim()) return;
    setIcons((prev) => prev.map((ic) => ic.id === iconId ? { ...ic, title: newTitle } : ic));
    // Also update the title of any open window for this icon
    setWindows((prev) => prev.map((w) => w.iconId === iconId ? { ...w, title: newTitle } : w));
  }

  function createNotepad() {
    const desktopNotepads = icons.filter((ic) => ic.type === "notepad" && ic.parentId === null);
    const count  = desktopNotepads.length;
    const title  = count > 0 ? `Notepad (${count + 1})` : "Notepad";
    const iconId = `icon-notepad-${uid()}`;
    const cell   = freeDeskCell(icons);
    setIcons((prev) => [
      ...prev,
      { id: iconId, type: "notepad", title, col: cell.col, row: cell.row, deletable: true, content: "", parentId: null },
    ]);
    const winId = `win-${uid()}`;
    const off   = (_id % 8) * 28;
    setWindows((prev) => [
      ...prev,
      { id: winId, iconId, type: "notepad", title, position: { x: 110 + off, y: 80 + off }, isMinimized: false, content: "" },
    ]);
  }

  function createFolder() {
    const cell   = freeDeskCell(icons);
    const iconId = `icon-folder-${uid()}`;
    setIcons((prev) => [
      ...prev,
      { id: iconId, type: "folder", title: "New Folder", col: cell.col, row: cell.row, deletable: true, content: "", parentId: null },
    ]);
  }

  function createFileInFolder(folderId: string) {
    const siblings = icons.filter((ic) => ic.parentId === folderId);
    const count    = siblings.length;
    const title    = count > 0 ? `New File (${count + 1})` : "New File";
    const iconId   = `icon-file-${uid()}`;
    setIcons((prev) => [
      ...prev,
      { id: iconId, type: "notepad", title, col: count, row: 0, deletable: true, content: "", parentId: folderId },
    ]);
    // Open the file immediately in a notepad window
    const winId = `win-${uid()}`;
    const off   = (_id % 8) * 28;
    setWindows((prev) => [
      ...prev,
      { id: winId, iconId, type: "notepad", title, position: { x: 130 + off, y: 100 + off }, isMinimized: false, content: "" },
    ]);
  }

  function deleteIcon(iconId: string) {
    const icon = icons.find((ic) => ic.id === iconId);
    if (!icon?.deletable) return;

    // Collect IDs to close: the icon itself + folder children if any
    const childIds = icon.type === "folder"
      ? icons.filter((ic) => ic.parentId === iconId).map((ic) => ic.id)
      : [];
    const allIds = [iconId, ...childIds];

    // Save notepad content from any open window before closing
    const openWin = windows.find((w) => w.iconId === iconId);
    const content = openWin?.content ?? icon.content;

    setWindows((prev) => prev.filter((w) => !allIds.includes(w.iconId ?? "")));
    setIcons((prev) => prev.filter((ic) => ic.id !== iconId && ic.parentId !== iconId));
    setTrash((prev) => [
      ...prev,
      { id: `trash-${uid()}`, type: icon.type, title: icon.title, col: icon.col, row: icon.row, deletable: true, content },
    ]);
  }

  function restoreFromTrash(trashId: string) {
    const item = trash.find((t) => t.id === trashId);
    if (!item) return;
    setIcons((prev) => {
      const cell = freeRestoreCell(item.col, item.row, prev);
      return [
        ...prev,
        {
          id: `icon-restored-${uid()}`,
          type: item.type,
          title: item.title,
          col: cell.col,
          row: cell.row,
          deletable: item.deletable,
          content: item.content,
          parentId: null,
        },
      ];
    });
    setTrash((prev) => prev.filter((t) => t.id !== trashId));
  }

  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      <div className="flex-1 relative overflow-hidden">
        <Desktop
          icons={icons}
          windows={windows}
          trash={trash}
          cellW={CELL_W}
          cellH={CELL_H}
          onMoveIcon={moveIcon}
          onOpenWindow={openWindow}
          onCloseWindow={closeWindow}
          onMinimizeWindow={minimizeWindow}
          onUpdateWindowContent={updateWindowContent}
          onCreateNotepad={createNotepad}
          onCreateFolder={createFolder}
          onCreateFileInFolder={createFileInFolder}
          onDeleteIcon={deleteIcon}
          onRenameIcon={renameIcon}
          onRestoreFromTrash={restoreFromTrash}
        />
      </div>
      <Taskbar
        minimizedWindows={windows.filter((w) => w.isMinimized)}
        onRestore={restoreWindow}
      />
    </div>
  );
}
