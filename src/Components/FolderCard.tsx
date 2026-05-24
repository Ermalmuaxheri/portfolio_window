type Props = {
  icon?: string;
  color: string;
  title: string;
  onOpen?: () => void;
};

export default function FolderCard({ icon, title, color, onOpen }: Props) {
  return (
    <div
      className="flex flex-col items-center w-20 rounded p-2 cursor-pointer hover:bg-white/15 active:bg-white/25 transition-colors"
      onDoubleClick={onOpen}
    >
      {icon ? (
        <img src={icon} alt={title} className="w-12 h-12 rounded" />
      ) : (
        <div
          className="w-12 h-12 rounded-md"
          style={{ backgroundColor: color }}
        />
      )}
      <p className="text-xs mt-1.5 text-white text-center leading-tight drop-shadow-md select-none">
        {title}
      </p>
    </div>
  );
}
