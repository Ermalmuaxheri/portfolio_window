export const CELL_W = 90;   // desktop grid cell width  (px)
export const CELL_H = 100;  // desktop grid cell height (px)

export type WinType =
  | "mypc"
  | "recyclebin"
  | "notepad"
  | "calculator"
  | "folder"
  | "minesweeper"
  | "cv";

export type DesktopIconData = {
  id: string;
  type: WinType;
  title: string;
  col: number;
  row: number;
  deletable: boolean;
  content: string;
  parentId: string | null; // null = desktop, string = inside that folder
};

export type WinState = {
  id: string;
  iconId?: string;
  type: WinType;
  title: string;
  position: { x: number; y: number };
  isMinimized: boolean;
  content: string;
};

export type TrashItem = {
  id: string;
  type: WinType;
  title: string;
  col: number;
  row: number;
  deletable: boolean;
  content: string;
};
