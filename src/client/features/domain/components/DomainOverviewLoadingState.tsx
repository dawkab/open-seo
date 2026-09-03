export function DomainOverviewLoadingState() {
  return (
    <div className="space-y-4" aria-busy>
      <div className="overflow-hidden rounded-xl border border-base-300 bg-base-100 shadow-sm">
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="space-y-2">
            <div className="skeleton h-5 w-36" />
            <div className="skeleton h-3 w-44" />
          </div>
        </div>
        <div className="grid gap-0 border-t border-base-300 lg:grid-cols-2">
          <div className="space-y-6 p-5">
            <div className="flex items-center gap-4">
              <div className="skeleton size-[88px] rounded-full" />
              <div className="space-y-2">
                <div className="skeleton h-4 w-28" />
                <div className="skeleton h-3 w-36" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2">
                <div className="skeleton h-3 w-20" />
                <div className="skeleton h-8 w-16" />
              </div>
              <div className="space-y-2">
                <div className="skeleton h-3 w-16" />
                <div className="skeleton h-8 w-20" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6 border-t border-base-300 p-5 lg:border-t-0">
            <div className="space-y-3">
              <div className="skeleton h-3 w-28" />
              <div className="skeleton h-8 w-16" />
              <div className="skeleton h-4 w-full" />
              <div className="skeleton h-4 w-full" />
              <div className="skeleton h-4 w-full" />
            </div>
            <div className="space-y-3">
              <div className="skeleton h-3 w-24" />
              <div className="skeleton h-8 w-16" />
              <div className="skeleton h-4 w-full" />
            </div>
          </div>
        </div>
      </div>

      <div className="card bg-base-100 border border-base-300">
        <div className="card-body gap-3">
          <div className="flex items-center justify-between">
            <div className="skeleton h-8 w-48" />
            <div className="skeleton h-8 w-60" />
          </div>
          <div className="skeleton h-9 w-64" />
          <div className="space-y-2">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="grid grid-cols-7 gap-3">
                <div className="skeleton h-4 col-span-2" />
                <div className="skeleton h-4" />
                <div className="skeleton h-4" />
                <div className="skeleton h-4" />
                <div className="skeleton h-4 col-span-2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
