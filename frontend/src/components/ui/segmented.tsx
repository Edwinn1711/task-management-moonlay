import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { useId } from "react";

type Props<T extends string> = {
  label: string;
  options: { value: T; label: string; icon: LucideIcon }[];
  value: T;
  onChange: (value: T) => void;
};

/** A choice between a few views, with the chosen one highlighted. */
export function Segmented<T extends string>({ label, options, value, onChange }: Props<T>) {
  const id = useId();
  return (
    <div role="group" aria-label={label} className="flex rounded-control bg-white p-1 shadow-panel">
      {options.map(({ value: option, label: text, icon: Icon }) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className="relative flex h-9 flex-1 items-center justify-center gap-2 rounded-[9px] px-3.5 font-semibold text-muted transition-colors hover:text-ink aria-pressed:text-coal"
        >
          {option === value && (
            <motion.span
              layoutId={id}
              transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
              className="absolute inset-0 rounded-[9px] bg-sun"
            />
          )}
          <Icon className="relative size-4" aria-hidden />
          <span className="relative">{text}</span>
        </button>
      ))}
    </div>
  );
}
