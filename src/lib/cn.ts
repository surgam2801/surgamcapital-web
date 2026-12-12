/** Joins class names, skipping falsy values: cn("btn", active && "btn--active"). */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
