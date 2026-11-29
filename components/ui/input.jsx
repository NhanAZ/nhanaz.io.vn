import { cn } from "../../lib/utils.js";

export function Input({ className, type = "text", ...props }) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex min-h-9 w-full min-w-0 border border-line bg-paper px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-placeholder focus-visible:border-ink disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
