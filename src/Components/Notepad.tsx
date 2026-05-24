type Props = {
  content: string;
  onChange: (text: string) => void;
};

export default function Notepad({ content, onChange }: Props) {
  return (
    <textarea
      className="flex-1 min-h-0 w-full resize-none outline-none bg-white text-black text-sm font-mono leading-relaxed"
      value={content}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Start typing..."
      spellCheck={false}
    />
  );
}
