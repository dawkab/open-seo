import type { ReactNode } from "react";

export function SeoFilterBar({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 ${className ?? ""}`}
    >
      {children}
    </div>
  );
}

export function SeoFilterControl({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex h-8 items-center rounded border border-base-300 bg-base-100 px-2 text-[12px] ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
