import type { ReactNode } from "react";

export function SeoReportHeader({
  title,
  description,
  filters,
  tabs,
  toolbar,
}: {
  title: ReactNode;
  description?: ReactNode;
  filters?: ReactNode;
  tabs?: ReactNode;
  toolbar?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <div>
        <h1 className="text-lg font-semibold leading-tight text-base-content">
          {title}
        </h1>
        {description ? (
          <p className="mt-0.5 text-[12px] text-base-content/55">{description}</p>
        ) : null}
      </div>
      {filters}
      {tabs}
      {toolbar}
    </div>
  );
}
