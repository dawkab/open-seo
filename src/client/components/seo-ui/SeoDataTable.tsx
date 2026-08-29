import { AppDataTable } from "@/client/components/table/AppDataTable";

type AppDataTableProps<TData> = Parameters<typeof AppDataTable<TData>>[0];

export function SeoDataTable<TData>(props: AppDataTableProps<TData>) {
  return (
    <AppDataTable
      {...props}
      className={props.className ?? "table table-xs"}
    />
  );
}
