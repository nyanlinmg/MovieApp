"use client";

import Link from "next/link";
import { Dices, Star, X } from "lucide-react";
import { useState } from "react";
import type { ProfileMediaItem } from "@/services/userServices";

type MediaType = "all" | "movie" | "tv";

export default function MovieNightPicker({ items }: { items: ProfileMediaItem[] }) {
  const [type, setType] = useState<MediaType>("all");
  const [pick, setPick] = useState<ProfileMediaItem | null>(null);
  const choices = items.filter((item) => type === "all" || item.mediaType === type);

  function pickTitle() {
    const options = choices.filter(
      (item) => item.id !== pick?.id || item.mediaType !== pick?.mediaType
    );
    const list = options.length ? options : choices;
    if (list.length) setPick(list[Math.floor(Math.random() * list.length)]);
  }

  return (
    <section className="rounded-2xl border border-[#01b4e4]/20 bg-[#032541] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
            <Dices className="text-[#01b4e4]" /> Movie night
          </h2>
          <p className="mt-1 text-sm text-white/55">Pick a random title from your watchlist.</p>
        </div>

        <div className="flex gap-3">
          <select
            aria-label="Choose movies or TV shows"
            value={type}
            onChange={(event) => {
              setType(event.target.value as MediaType);
              setPick(null);
            }}
            className="rounded-lg border border-white/15 bg-[#0b1c2b] px-3 py-2 text-sm text-white"
          >
            <option value="all">All</option>
            <option value="movie">Movies</option>
            <option value="tv">TV shows</option>
          </select>
          <button
            type="button"
            onClick={pickTitle}
            disabled={!choices.length}
            className="flex items-center gap-2 rounded-lg bg-[#01b4e4] px-4 py-2 font-semibold text-[#032541] disabled:opacity-50"
          >
            <Dices size={17} /> Pick for me
          </button>
        </div>
      </div>

      {pick ? (
        <div className="relative mt-5 max-w-md">
          <Link href={`/${pick.mediaType}/${pick.id}`} className="flex items-center gap-4 rounded-lg bg-black/25 p-3 pr-12 hover:bg-black/40">
            {pick.posterPath && (
              <img
                src={`https://image.tmdb.org/t/p/w185${pick.posterPath}`}
                alt={`${pick.title} poster`}
                className="h-24 w-16 rounded object-cover"
              />
            )}
            <div>
              <h3 className="font-semibold text-white">{pick.title}</h3>
              <p className="mt-1 text-sm text-white/55">
                {pick.mediaType === "tv" ? "TV show" : "Movie"} ({pick.date?.slice(0, 4) || "year unknown"})
              </p>
              <span className="mt-2 flex items-center gap-1 text-sm text-amber-300">
                <Star size={14} /> {pick.rating.toFixed(1)}
              </span>
            </div>
          </Link>
          <button
            type="button"
            aria-label="Close picked title"
            onClick={() => setPick(null)}
            className="absolute right-2 top-2 rounded-full bg-black/50 p-1.5 text-white/70 hover:bg-black hover:text-white"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <p className="mt-5 text-sm text-white/55">
          {choices.length ? "Click Pick for me to choose a title." : "No titles in this category yet."}
        </p>
      )}

      {!items.length && (
        <div className="mt-3 flex gap-4 text-sm">
          <Link href="/movie/popular" className="text-[#01b4e4] hover:underline">Browse movies</Link>
          <Link href="/tv/popular" className="text-[#01b4e4] hover:underline">Browse TV shows</Link>
        </div>
      )}
    </section>
  );
}
