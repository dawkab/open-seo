import { RefreshCw } from "lucide-react";

/** Compact icon button to force-refresh provider-cached research data. */
export function RefreshDataButton({
  onClick,
  isRefreshing,
  label = "Refresh data",
}: {
  onClick: () => void;
  isRefreshing: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      className="btn btn-ghost btn-xs btn-square"
      onClick={onClick}
      disabled={isRefreshing}
      title={label}
      aria-label={label}
    >
      <RefreshCw className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
    </button>
  );
}
