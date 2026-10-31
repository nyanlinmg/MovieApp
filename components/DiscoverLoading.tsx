import { LoaderCircle } from "lucide-react";

const gridClass =
  "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5";

function LoadingCard() {
  return (
    <div className="overflow-hidden rounded-lg border border-gray-700 bg-[#111827]">
      <div className="flex aspect-2/3 flex-col items-center justify-center gap-3 bg-gray-800 text-sm text-gray-300">
        <LoaderCircle size={26} className="animate-spin text-cyan-400" />
        Loading...
      </div>
      <div className="space-y-2 p-3">
        <div className="h-4 w-3/4 animate-pulse rounded bg-gray-700" />
        <div className="h-3 w-1/3 animate-pulse rounded bg-gray-800" />
      </div>
    </div>
  );
}

export function DiscoverLoading({ type }: { type: "movie" | "tv" }) {
  const label = type === "movie" ? "movies" : "TV shows";

  return (
    <div aria-busy="true" aria-label={`Loading ${label}`}>
      <p
        role="status"
        className="mt-2 mb-8 flex items-center gap-2 text-sm text-gray-400"
      >
        <LoaderCircle size={16} className="animate-spin text-cyan-400" />
        Loading {label}...
      </p>
      <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
        <aside
          aria-hidden="true"
          className="flex min-h-120 animate-pulse flex-col gap-6 rounded-2xl border border-white/10 bg-white/5 p-5"
        >
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-11 rounded-lg bg-gray-800" />
          ))}
        </aside>
        <div className={gridClass}>
          {Array.from({ length: 20 }, (_, index) => <LoadingCard key={index} />)}
        </div>
      </div>
    </div>
  );
}
