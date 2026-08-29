import type { ReactNode } from "react";

export function SeoTabs({
  children,
  "aria-label": ariaLabel,
  className,
}: {
  children: ReactNode;
  "aria-label"?: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`flex h-[30px] items-end gap-0 border-b border-base-300 ${className ?? ""}`}
    >
      {children}
    </div>
  );
}

export function SeoTab({
  active,
  children,
  onClick,
  className,
}: {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active ?? false}
      onClick={onClick}
      className={`h-[30px] shrink-0 px-2.5 text-[12px] ${
        active
          ? "border-b-2 border-primary font-semibold text-base-content"
          : "border-b-2 border-transparent text-base-content/60 hover:text-base-content"
      } ${className ?? ""}`}
    >
      {children}
    </button>
  );
}
