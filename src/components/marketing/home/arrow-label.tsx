import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Link text with a trailing arrow that never wraps onto a line of its own:
 * the last word and the icon are kept together.
 */
export function ArrowLabel({
  text,
  icon: Icon,
  className,
}: {
  text: string;
  icon: LucideIcon;
  /** Extra classes for the icon, e.g. hover motion. */
  className?: string;
}) {
  const at = text.lastIndexOf(" ");
  return (
    <>
      {at < 0 ? null : text.slice(0, at + 1)}
      <span className="whitespace-nowrap">
        {text.slice(at + 1)}
        <Icon aria-hidden className={cn("ml-2 inline h-4 w-4 align-[-0.125em] transition-transform", className)} />
      </span>
    </>
  );
}
