import type { ReactNode } from "react";
import { useState } from "react";
import { Rnd } from "react-rnd";

type Props = {
  title?: string;
  width?: number;
  height?: number;
  defaultPosition?: { x: number; y: number };
  minWidth?: number;
  minHeight?: number;
  children?: ReactNode;
  className?: string;
  onClose?: () => void;
  onMinimize?: () => void;
  noPadding?: boolean;
  hidden?: boolean;
};

let globalZ = 100;
const nextZ = () => ++globalZ;

export default function TabRnd({
  title = "Window",
  width,
  height,
  defaultPosition,
  minWidth = 240,
  minHeight = 160,
  className,
  children,
  onClose,
  onMinimize,
  noPadding = false,
  hidden = false,
}: Props) {
  const HEADER = 36;

  const [size, setSize] = useState({ width: width ?? 480, height: height ?? 320 });
  const [pos, setPos]   = useState(defaultPosition ?? { x: 80, y: 80 });
  const [isMax, setIsMax] = useState(false);
  const [zIndex, setZIndex] = useState(nextZ);

  const rndSize = isMax
    ? { width: window.innerWidth, height: window.innerHeight }
    : size;
  const rndPos = isMax ? { x: 0, y: 0 } : pos;

  function handleMinimize() {
    onMinimize?.();
  }

  function toggleMax() {
    setZIndex(nextZ());
    setIsMax(prev => !prev);
  }

  return (
    <Rnd
      bounds="parent"
      size={rndSize}
      position={rndPos}
      minWidth={minWidth}
      minHeight={minHeight}
      disableDragging={isMax}
      enableResizing={!isMax}
      onMouseDown={() => setZIndex(nextZ())}
      onDragStop={(_, d) => setPos({ x: d.x, y: d.y })}
      onResizeStop={(_, __, ref, ___, newPos) => {
        setSize({ width: ref.offsetWidth, height: ref.offsetHeight });
        setPos(newPos);
      }}
      dragHandleClassName="win-drag"
      cancel="[data-wbtn]"
      className={["rounded-md overflow-hidden shadow-2xl border border-white/10", className ?? ""].join(" ")}
      style={{ zIndex, visibility: hidden ? "hidden" : "visible", pointerEvents: hidden ? "none" : "auto" }}
    >
      {/*
        Inner wrapper fills the Rnd container 100% so flex-1 children work
        regardless of react-rnd's internal intermediate divs.
      */}
      <div className="w-full h-full flex flex-col" onContextMenu={(e) => e.stopPropagation()}>
        {/* Title bar */}
        <div
          className="win-drag flex-none flex items-center justify-between bg-[#1e1e1e] select-none"
          style={{ height: HEADER }}
          onDoubleClick={toggleMax}
        >
          <span className="text-sm text-white/90 font-medium truncate pl-3 pointer-events-none">
            {title}
          </span>
          <div className="flex items-center pr-1 gap-0">
            <button
              data-wbtn
              className="w-9 h-9 flex items-center justify-center text-white/60 hover:bg-white/10 hover:text-white transition-colors text-base"
              onClick={handleMinimize}
              title="Minimize"
            >
              ─
            </button>
            <button
              data-wbtn
              className="w-9 h-9 flex items-center justify-center text-white/60 hover:bg-white/10 hover:text-white transition-colors text-sm"
              onClick={toggleMax}
              title={isMax ? "Restore" : "Maximize"}
            >
              {isMax ? "❐" : "☐"}
            </button>
            <button
              data-wbtn
              className="w-9 h-9 flex items-center justify-center text-white/60 hover:bg-red-600 hover:text-white transition-colors text-sm"
              onClick={onClose}
              title="Close"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content — flex-1 fills remaining height */}
        <div
          className={[
            "flex-1 min-h-0 overflow-auto flex flex-col bg-white",
            noPadding ? "" : "p-3",
          ].join(" ")}
        >
          {children}
        </div>
      </div>
    </Rnd>
  );
}
