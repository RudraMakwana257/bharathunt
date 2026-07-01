export default function ProductLoading() {
  return (
    <div className="min-h-screen py-10 px-4 animate-pulse">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10">
        <div>
          <div className="rounded-xl bg-ash/20 mb-6 aspect-[2/1]" />
          <div className="h-8 bg-ash/20 rounded w-3/4 mb-3" />
          <div className="h-4 bg-ash/20 rounded w-1/2 mb-4" />
          <div className="flex gap-2 mb-4">
            <div className="h-6 bg-ash/20 rounded w-16" />
            <div className="h-6 bg-ash/20 rounded w-20" />
          </div>
          <div className="flex gap-2 mb-6">
            <div className="h-8 bg-ash/20 rounded w-24" />
            <div className="h-8 bg-ash/20 rounded w-24" />
          </div>
          <div className="flex gap-6 mb-8 py-4 border-y border-ash">
            <div className="h-10 bg-ash/20 rounded w-16" />
            <div className="h-10 bg-ash/20 rounded w-16" />
            <div className="h-10 bg-ash/20 rounded w-16" />
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-ash/20 rounded w-full" />
            <div className="h-4 bg-ash/20 rounded w-5/6" />
            <div className="h-4 bg-ash/20 rounded w-4/6" />
          </div>
        </div>
        <aside className="space-y-6">
          <div className="p-5 border border-ash rounded-xl">
            <div className="h-4 bg-ash/20 rounded w-12 mb-3" />
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-ash/20" />
              <div>
                <div className="h-4 bg-ash/20 rounded w-24 mb-1" />
                <div className="h-3 bg-ash/20 rounded w-16" />
              </div>
            </div>
          </div>
          <div className="p-5 border border-ash rounded-xl">
            <div className="h-4 bg-ash/20 rounded w-12 mb-3" />
            <div className="space-y-2">
              <div className="h-4 bg-ash/20 rounded w-full" />
              <div className="h-4 bg-ash/20 rounded w-full" />
              <div className="h-4 bg-ash/20 rounded w-2/3" />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
