import { Loader2 } from "lucide-react";
import { backlinkHistoryCostCents } from "./backlinksTrendBilling";

type LockedTrendChartProps = {
  onGenerate: () => void;
  isLoading?: boolean;
  errorMessage?: string | null;
};

const COST_CENTS = backlinkHistoryCostCents();

export function LockedTrendChart({
  onGenerate,
  isLoading = false,
  errorMessage = null,
}: LockedTrendChartProps) {
  const label = `Generate chart (${COST_CENTS}¢)`;

  return (
    <div className="flex flex-col gap-2">
      <UnlockLabel label={label} onGenerate={onGenerate} isLoading={isLoading} />
      <div className="relative h-56 overflow-hidden rounded-xl border border-base-300 bg-base-200/40">
        <BlurredChartPlaceholder />
        <div className="absolute inset-0 bg-base-100/25" />
      </div>
      {errorMessage ? (
        <p className="text-center text-xs text-error">{errorMessage}</p>
      ) : null}
      <UnlockLabel label={label} onGenerate={onGenerate} isLoading={isLoading} />
    </div>
  );
}

function UnlockLabel({
  label,
  onGenerate,
  isLoading,
}: {
  label: string;
  onGenerate: () => void;
  isLoading: boolean;
}) {
  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm h-auto min-h-0 w-full py-1 text-xs font-medium normal-case text-primary hover:bg-primary/10"
      onClick={onGenerate}
      disabled={isLoading}
    >
      {isLoading ? (
        <span className="inline-flex items-center gap-2">
          <Loader2 className="size-3.5 animate-spin" />
          Generating…
        </span>
      ) : (
        label
      )}
    </button>
  );
}

function BlurredChartPlaceholder() {
  return (
    <svg
      viewBox="0 0 400 224"
      className="h-full w-full blur-md select-none"
      aria-hidden
    >
      <defs>
        <linearGradient id="backlinks-trend-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path
        d="M0 170 C40 150, 60 120, 100 130 S180 90, 220 100 S300 60, 400 80 L400 224 L0 224 Z"
        fill="url(#backlinks-trend-fill)"
      />
      <path
        d="M0 170 C40 150, 60 120, 100 130 S180 90, 220 100 S300 60, 400 80"
        fill="none"
        stroke="#2563eb"
        strokeWidth="3"
      />
      <path
        d="M0 190 C50 175, 90 150, 140 160 S230 120, 280 135 S350 100, 400 110"
        fill="none"
        stroke="#14b8a6"
        strokeWidth="3"
      />
      {[0, 1, 2, 3, 4].map((index) => (
        <line
          key={index}
          x1={0}
          y1={40 + index * 40}
          x2={400}
          y2={40 + index * 40}
          stroke="currentColor"
          strokeOpacity={0.08}
          strokeDasharray="4 6"
        />
      ))}
    </svg>
  );
}
