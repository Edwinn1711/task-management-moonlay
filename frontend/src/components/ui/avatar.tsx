const SIZES = { sm: "size-6 text-[10px]", md: "size-8 text-xs" };

/** The user's initials. The name is always shown next to it, so it is hidden from screen readers. */
export function Avatar({ name, size = "sm" }: { name: string; size?: keyof typeof SIZES }) {
  const words = name.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 ? words[words.length - 1] : ""]
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-slate-200 font-semibold text-slate-700 ${SIZES[size]}`}
    >
      {initials}
    </span>
  );
}
