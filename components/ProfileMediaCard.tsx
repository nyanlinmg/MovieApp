import Link from "next/link";
import { Film, LoaderCircle, Star, Trash2, Tv } from "lucide-react";
import { useToggleMedia } from "@/hooks/mediahook";
import type { ProfileMediaItem } from "@/services/userServices";

type Props = {
  item: ProfileMediaItem;
  collection?: "favorites" | "watchlists";
};

export default function ProfileMediaCard({ item, collection }: Props) {
  const year = item.date ? item.date.slice(0, 4) : null;
  const removeItem = useToggleMedia(collection ?? "watchlists", item.id, item.mediaType);
  const label = collection === "favorites" ? "favorites" : "watchlist";

  return (
    <div className="group relative min-w-0 overflow-hidden rounded-lg border border-white/10 bg-[#032541] transition hover:-translate-y-1 hover:border-[#01b4e4]/60">
      <Link href={`/${item.mediaType}/${item.id}`} className="block">
        {item.posterPath ? (
          <img src={`https://image.tmdb.org/t/p/w342${item.posterPath}`} alt={`${item.title} poster`} loading="lazy" className="aspect-2/3 w-full object-cover" />
        ) : (
          <div className="flex aspect-2/3 items-center justify-center bg-white/5 text-white/40">
            {item.mediaType === "movie" ? <Film size={34} /> : <Tv size={34} />}
          </div>
        )}
        <div className="space-y-1 p-3">
          <p className="line-clamp-2 min-h-10 font-medium text-white group-hover:text-[#01b4e4]">{item.title}</p>
          <div className="flex items-center justify-between gap-2 text-sm text-white/60">
            <span>{year || "Release date unknown"}</span>
            <span className="flex items-center gap-1"><Star size={14} className="fill-amber-400 text-amber-400" />{item.rating.toFixed(1)}</span>
          </div>
        </div>
      </Link>

      {collection && (
        <button
          type="button"
          aria-label={`Remove ${item.title} from ${label}`}
          title={`Remove from ${label}`}
          disabled={removeItem.isPending}
          onClick={() => removeItem.mutate()}
          className="absolute right-2 top-2 rounded-full bg-black/75 p-2 text-white transition cursor-pointer hover:bg-red-600 disabled:opacity-60"
        >
          {removeItem.isPending ? <LoaderCircle size={17} className="animate-spin" /> : <Trash2 size={17} />}
        </button>
      )}
      {collection && removeItem.isError && <p role="alert" className="px-3 pb-3 text-xs text-red-300">Could not remove this item. Try again.</p>}
    </div>
  );
}
