import type { LucideIcon } from "lucide-react";

export function HomeIcon({ icon, size = 24, strokeWidth = 2 }: { icon: LucideIcon; size?: number; strokeWidth?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <use href={`/home-icons.svg#${icon.displayName}`} />
  </svg>;
}
