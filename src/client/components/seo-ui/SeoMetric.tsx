import type { ReactNode } from "react";

export function SeoMetric({
  label,
  value,
  secondary,
}: {
  label: string;
  value: ReactNode;
  secondary?: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-wide text-base-content/55">
        {label}
      </p>
      <p className="text-xl font-semibold tabular-nums leading-tight text-base-content">
        {value}
      </p>
      {secondary ? (
        <div className="mt-0.5 text-[11px] text-base-content/50">{secondary}</div>
      ) : null}
    </div>
  );
}

export function SeoMetricGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4 ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
