import { useState } from "react";

export default function Calculator() {
  const [display, setDisplay] = useState("0");
  const [prev, setPrev] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);

  function inputDigit(d: string) {
    if (waiting) {
      setDisplay(d);
      setWaiting(false);
    } else {
      setDisplay(display === "0" ? d : display + d);
    }
  }

  function inputDot() {
    if (waiting) {
      setDisplay("0.");
      setWaiting(false);
      return;
    }
    if (!display.includes(".")) setDisplay(display + ".");
  }

  function compute(a: number, b: number, operator: string): number {
    switch (operator) {
      case "+": return a + b;
      case "−": return a - b;
      case "×": return a * b;
      case "÷": return b !== 0 ? a / b : 0;
      default: return b;
    }
  }

  function handleOp(nextOp: string) {
    const val = parseFloat(display);
    if (prev !== null && !waiting) {
      const result = parseFloat(compute(prev, val, op!).toFixed(10));
      setDisplay(String(result));
      setPrev(result);
    } else {
      setPrev(val);
    }
    setOp(nextOp);
    setWaiting(true);
  }

  function handleEquals() {
    if (prev === null || op === null || waiting) return;
    const result = parseFloat(compute(prev, parseFloat(display), op).toFixed(10));
    setDisplay(String(result));
    setPrev(null);
    setOp(null);
    setWaiting(true);
  }

  function clear() {
    setDisplay("0");
    setPrev(null);
    setOp(null);
    setWaiting(false);
  }

  function toggleSign() {
    setDisplay(String(parseFloat(display) * -1));
  }

  function percent() {
    setDisplay(String(parseFloat(display) / 100));
  }

  const shown = display.length > 9 ? parseFloat(display).toExponential(3) : display;

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-black text-white select-none p-3 gap-2">
      {/* Display */}
      <div className="flex items-end justify-end px-2 pt-4 pb-2 flex-none">
        <span className="text-4xl font-light tracking-tight">{shown}</span>
      </div>

      {/* Buttons */}
      <div className="flex-1 min-h-0 grid grid-cols-4 auto-rows-fr gap-2">
        <Btn label="AC"  kind="gray"   onClick={clear} />
        <Btn label="+/−" kind="gray"   onClick={toggleSign} />
        <Btn label="%"   kind="gray"   onClick={percent} />
        <Btn label="÷"   kind="orange" onClick={() => handleOp("÷")} active={op === "÷" && waiting} />

        <Btn label="7" onClick={() => inputDigit("7")} />
        <Btn label="8" onClick={() => inputDigit("8")} />
        <Btn label="9" onClick={() => inputDigit("9")} />
        <Btn label="×" kind="orange" onClick={() => handleOp("×")} active={op === "×" && waiting} />

        <Btn label="4" onClick={() => inputDigit("4")} />
        <Btn label="5" onClick={() => inputDigit("5")} />
        <Btn label="6" onClick={() => inputDigit("6")} />
        <Btn label="−" kind="orange" onClick={() => handleOp("−")} active={op === "−" && waiting} />

        <Btn label="1" onClick={() => inputDigit("1")} />
        <Btn label="2" onClick={() => inputDigit("2")} />
        <Btn label="3" onClick={() => inputDigit("3")} />
        <Btn label="+" kind="orange" onClick={() => handleOp("+")} active={op === "+" && waiting} />

        <Btn label="0" wide onClick={() => inputDigit("0")} />
        <Btn label="."   onClick={inputDot} />
        <Btn label="=" kind="orange" onClick={handleEquals} />
      </div>
    </div>
  );
}

type Kind = "default" | "gray" | "orange";

function Btn({
  label,
  kind = "default",
  wide = false,
  active = false,
  onClick,
}: {
  label: string;
  kind?: Kind;
  wide?: boolean;
  active?: boolean;
  onClick: () => void;
}) {
  const base =
    "rounded-full flex items-center justify-center text-lg font-medium cursor-pointer transition-opacity active:opacity-50";
  const color: Record<Kind, string> = {
    default: "bg-[#333333] text-white hover:bg-[#4d4d4d]",
    gray:    "bg-[#a5a5a5] text-black hover:bg-[#c0c0c0]",
    orange:  active
      ? "bg-white text-[#ff9500]"
      : "bg-[#ff9500] text-white hover:bg-[#ffb340]",
  };
  return (
    <button
      className={[
        base,
        color[kind],
        wide ? "col-span-2 justify-start pl-7" : "",
      ].join(" ")}
      onClick={onClick}
    >
      {label}
    </button>
  );
}
