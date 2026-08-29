import { SeoMetric, SeoPanel } from "@/client/components/seo-ui";

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <SeoPanel padding="sm">
      <SeoMetric label={label} value={value} secondary={hint} />
    </SeoPanel>
  );
}
