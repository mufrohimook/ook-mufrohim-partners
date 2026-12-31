import type { ReactNode } from "react";

// Keep content visible in the server-rendered page without serializing it
// through a client animation component.
export function Reveal({ children, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return <div className={className}>{children}</div>;
}
