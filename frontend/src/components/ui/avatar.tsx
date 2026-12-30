const SIZES = { sm: "size-7 text-[10px]", md: "size-10 text-[13px]" };

const COLORS = [
  "bg-[#ffd8c4] text-[#74310f]",
  "bg-[#e3dbff] text-[#47309a]",
  "bg-[#c5ece5] text-[#0d564c]",
  "bg-[#ffd3e3] text-[#872050]",
  "bg-[#dce5b8] text-[#465018]",
  "bg-[#cfe0ff] text-[#234889]",
  "bg-[#ffe08a] text-[#5c4300]",
  "bg-[#d3d9da] text-[#33393c]",
];

/** The same person has the same color everywhere. */
function colorOf(name: string): string {
  let hash = 0;
  for (const letter of name) hash = (hash * 131 + letter.charCodeAt(0)) >>> 0;
  return COLORS[hash % COLORS.length];
}

/** The user's initials. The name is always shown next to it, so it is hidden from screen readers. */
export function Avatar({ name, size = "sm" }: { name: string; size?: keyof typeof SIZES }) {
  const words = name.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 ? words[words.length - 1] : ""]
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${SIZES[size]} ${colorOf(name)}`}
    >
      {initials}
    </span>
  );
}
