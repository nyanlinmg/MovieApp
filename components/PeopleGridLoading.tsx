import { LoaderCircle } from "lucide-react";

export default function PeopleGridLoading({ title }: { title: string }) {
  return (
    <div className="px-10 py-8" aria-busy="true">
      <h1 className="mb-3 text-3xl font-bold">{title}</h1>
      <p role="status" className="mb-8 flex items-center gap-2 text-sm text-gray-400">
        <LoaderCircle size={16} className="animate-spin text-cyan-400" />
        Loading {title.toLowerCase()}...
      </p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {Array.from({ length: 20 }, (_, index) => (
          <div key={index} className="overflow-hidden rounded-lg border-2 border-mist-600">
            <div className="flex h-64 flex-col items-center justify-center gap-3 bg-gray-800 text-sm text-gray-300 md:h-70 lg:h-80">
              <LoaderCircle size={26} className="animate-spin text-cyan-400" />
              Loading...
            </div>
            <div className="space-y-2 bg-[#111827] p-3">
              <div className="h-4 w-3/4 animate-pulse rounded bg-gray-700" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-gray-800" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
