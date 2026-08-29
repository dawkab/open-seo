import type { ReactNode } from "react";

const paddingClass = {
  none: "",
  sm: "p-2.5",
  md: "p-3.5",
} as const;

export function SeoPanel({
  children,
  className,
  padding = "md",
}: {
  children: ReactNode;
  className?: string;
  padding?: keyof typeof paddingClass;
}) {
  return (
    <div
      className={`rounded border border-base-300 bg-base-100 ${paddingClass[padding]} ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
