import { LoaderCircle } from "lucide-react";

export default function CastCrewLoading() {
  return (
    <div className="space-y-10 px-10 py-6" aria-busy="true">
      {["Top Billed Cast", "Crew Members"].map((title) => (
        <section key={title}>
          <h2 className="mb-8 text-3xl font-bold">{title}</h2>
          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="w-48 shrink-0 overflow-hidden rounded-lg border-2 border-mist-600">
                <div className="flex h-65 flex-col items-center justify-center gap-2 bg-gray-800 text-sm text-gray-300">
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
        </section>
      ))}
    </div>
  );
}
