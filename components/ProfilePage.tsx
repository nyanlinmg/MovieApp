"use client";

import { useApp } from "@/Provider/AppProvider";
import ProfileEditDialog from "@/components/ProfileEditDialog";
import ProfileMediaCard from "@/components/ProfileMediaCard";
import MovieNightPicker from "@/components/MovieNightPicker";
import type { ProfileMediaItem, ProfileReview } from "@/services/userServices";
import {
  Bookmark,
  CalendarDays,
  Heart,
  LoaderCircle,
  Mail,
  PenLine,
  Search,
  Star,
  Trash2,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDeleteReview, useSaveReview } from "@/hooks/reviewhook";
import ReviewForm from "@/components/reviews/ReviewForm";
import { useGetProfileData } from "@/hooks/userhook";
import { motion } from "framer-motion";

function MediaSection({
  title,
  mediaType,
  items,
  collection,
  showEmptyState = true,
}: {
  title: string;
  mediaType: "movie" | "tv";
  items: ProfileMediaItem[];
  collection: "favorites" | "watchlists";
  showEmptyState?: boolean;
}) {
  const mediaItems = items.filter((item) => item.mediaType === mediaType);
  const browseHref = mediaType === "movie" ? "/movie/popular" : "/tv/popular";

  if (!mediaItems.length && !showEmptyState) return null;

  return (
    <section className="mt-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h3 className="text-xl font-semibold text-white">{title}</h3>
        <span className="text-sm text-white/50">{mediaItems.length}</span>
      </div>

      {mediaItems.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {mediaItems.map((item, index) => (
            <motion.div
              key={`${item.mediaType}-${item.id}`}
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              viewport={{ amount: 0.2 }}
              transition={{ duration: 0.4, delay: index * 0.06 }}
            >
              <ProfileMediaCard item={item} collection={collection} />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-white/15 bg-white/3 px-5 py-8 text-center">
          <p className="text-white/65">Nothing here yet.</p>
          <Link
            href={browseHref}
            className="mt-2 inline-block text-sm text-[#01b4e4] hover:underline"
          >
            Browse {mediaType === "movie" ? "movies" : "TV shows"}
          </Link>
        </div>
      )}
    </section>
  );
}

function CollectionGroup({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ amount: 0.15 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-white/10 bg-white/3 p-5 sm:p-7"
    >
      <div>
        <h2 className="text-2xl font-bold text-white">{title}</h2>
        <p className="mt-1 text-sm text-white/55">{description}</p>
      </div>
      {children}
    </motion.section>
  );
}

function MediaCollection({
  title,
  description,
  items,
  collection,
}: {
  title: string;
  description: string;
  items: ProfileMediaItem[];
  collection: "favorites" | "watchlists";
}) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const filteredItems = items.filter((item) => item.title.toLowerCase().includes(query));

  return (
    <CollectionGroup title={title} description={description}>
      <label className="relative mt-5 block max-w-md">
        <span className="sr-only">Search {title.toLowerCase()}</span>
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/45" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search saved titles..."
          className="w-full rounded-lg border border-white/10 bg-black/25 py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-white/40 focus:border-[#01b4e4]"
        />
      </label>

      {query && filteredItems.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-white/15 px-5 py-8 text-center text-white/60">
          No saved titles match “{search}”.
        </p>
      ) : (
        <>
          <MediaSection title="Movies" mediaType="movie" items={filteredItems} collection={collection} showEmptyState={!query} />
          <MediaSection title="TV shows" mediaType="tv" items={filteredItems} collection={collection} showEmptyState={!query} />
        </>
      )}
    </CollectionGroup>
  );
}

function ProfileReviewCard({ review }: { review: ProfileReview }) {
  const [editing, setEditing] = useState(false);
  const deleteReview = useDeleteReview(review.tmdbId, review.mediaType);
  const saveReview = useSaveReview(review.tmdbId, review.mediaType);

  function handleDelete() {
    if (window.confirm("Delete this review and its comments and helpful votes?")) {
      deleteReview.mutate(review.id);
    }
  }

  function handleSave(rating: number, content: string) {
    saveReview.mutate(
      { tmdbId: review.tmdbId, mediaType: review.mediaType, rating, content },
      { onSuccess: () => setEditing(false) }
    );
  }

  return (
    <article className="rounded-xl border border-white/10 bg-black/20 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href={`/${review.mediaType}/${review.tmdbId}`} className="font-semibold text-white hover:text-[#01b4e4]">
            {review.title}
          </Link>
          <p className="mt-1 text-xs capitalize text-white/45">{review.mediaType} review</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-400/10 px-2.5 py-1.5 text-sm font-semibold text-amber-300">
            <Star size={14} className="fill-amber-400 text-amber-400" /> {review.rating}/10
          </span>
          {!editing && (
            <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-1.5 text-sm text-[#01b4e4] hover:text-cyan-200">
              <PenLine size={15} /> Edit
            </button>
          )}
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleteReview.isPending}
            className="inline-flex items-center gap-1.5 text-sm text-red-300 hover:text-red-200 disabled:opacity-60"
          >
            {deleteReview.isPending ? <LoaderCircle size={15} className="animate-spin" /> : <Trash2 size={15} />}
            {deleteReview.isPending ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
      {editing ? (
        <div className="mt-4">
          <ReviewForm
            review={review}
            isSaving={saveReview.isPending}
            error={saveReview.error?.message}
            onClose={() => setEditing(false)}
            onSubmit={handleSave}
          />
        </div>
      ) : (
        <>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-white/75">{review.content}</p>
          <time className="mt-3 flex items-center gap-1.5 text-xs text-white/45" dateTime={review.createdAt}>
            <CalendarDays size={13} />
            {new Date(review.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}
          </time>
        </>
      )}
      {deleteReview.isError && <p role="alert" className="mt-3 text-sm text-red-300">Could not delete this review. Try again.</p>}
    </article>
  );
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function ProfilePage() {
  const { auth, authLoading } = useApp();
  const router = useRouter();
  const { data, isLoading, isError } = useGetProfileData();

  useEffect(() => {
    if (!authLoading && !auth) router.replace("/login");
  }, [auth, authLoading, router]);

  if (authLoading || (!auth && !authLoading) || (auth && isLoading)) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center gap-3 text-white/70">
        <LoaderCircle className="animate-spin text-[#01b4e4]" />
        <span>{auth ? "Loading your profile..." : "Opening sign in..."}</span>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
        <h1 className="text-2xl font-semibold">We couldn't load your profile</h1>
        <p className="mt-2 text-white/60">Please try again in a moment.</p>
      </div>
    );
  }

  const memberSince = new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
  }).format(new Date(data.user.createdAt));

  const movieFavorites = data.favorites.filter((item) => item.mediaType === "movie").length;
  const tvFavorites = data.favorites.filter((item) => item.mediaType === "tv").length;
  const movieWatchlist = data.watchlist.filter((item) => item.mediaType === "movie").length;
  const tvWatchlist = data.watchlist.filter((item) => item.mediaType === "tv").length;

  return (
    <div className="min-h-screen bg-black pb-16 text-white">
      <section className="relative overflow-hidden border-b border-[#01b4e4]/15 bg-[#032541]">
        <div className="pointer-events-none absolute -right-24 -top-40 h-96 w-96 rounded-full bg-[#01b4e4]/10 blur-3xl" />
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14"
        >
          <div className="flex flex-col gap-8 flex-wrap md:flex-row md:items-center md:justify-between">
            <div className="flex min-w-0 items-center gap-5 sm:gap-7">
              {data.user.image ? (
                <img
                  src={data.user.image}
                  alt={`${data.user.name}'s profile`}
                  className="size-24 shrink-0 rounded-full border-2 border-[#01b4e4]/50 object-cover sm:size-32"
                />
              ) : (
                <div className="flex size-24 shrink-0 items-center justify-center rounded-full border-2 border-[#01b4e4]/50 bg-[#01b4e4]/15 text-3xl font-semibold text-[#8ce8ff] sm:size-32 sm:text-4xl">
                  {getInitials(data.user.name) || <UserRound size={38} />}
                </div>
              )}
              <div className="min-w-0">
                <p className="mb-1 text-sm font-medium uppercase tracking-[0.2em] text-[#01b4e4]">
                  Your profile
                </p>
                <h1 className="truncate text-3xl font-bold sm:text-4xl">{data.user.name}</h1>
                <p className="mt-1 text-white/60">{data.user.username}</p>
                <div className="mt-4 flex flex-col gap-2 text-sm text-white/75 sm:flex-row sm:gap-5">
                  <span className="flex items-center gap-2">
                    <Mail size={16} className="text-[#01b4e4]" />
                    {data.user.email}
                  </span>
                  <span className="flex items-center gap-2">
                    <CalendarDays size={16} className="text-[#01b4e4]" />
                    Member since {memberSince}
                  </span>
                </div>
                <ProfileEditDialog user={data.user} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:min-w-lg">
              <div className="rounded-xl border border-white/10 bg-black/15 p-3 sm:p-4">
                <div className="flex items-center gap-2 text-white/65">
                  <Bookmark size={17} className="text-[#01b4e4]" /> Watchlist
                </div>
                <p className="mt-2 text-3xl font-bold">{data.watchlist.length}</p>
                <p className="mt-1 text-xs text-white/45">{movieWatchlist} movies | {tvWatchlist} TV shows</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/15 p-3 sm:p-4">
                <div className="flex items-center gap-2 text-white/65">
                  <Heart size={17} className="text-pink-400" /> Favorites
                </div>
                <p className="mt-2 text-3xl font-bold">{data.favorites.length}</p>
                <p className="mt-1 text-xs text-white/45">{movieFavorites} movies | {tvFavorites} TV shows</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/15 p-3 sm:p-4">
                <div className="flex items-center gap-2 text-white/65">
                  <Star size={17} className="text-amber-300" /> Reviews
                </div>
                <p className="mt-2 text-3xl font-bold">{data.reviewStats.count}</p>
                <p className="mt-1 text-xs text-white/45">
                  {data.reviewStats.count
                    ? `${data.reviewStats.averageRating.toFixed(1)} average rating`
                    : "No ratings yet"}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-5 pt-9 sm:px-8">
        <MovieNightPicker items={data.watchlist} />

        <MediaCollection
          title="Your watchlist"
          description="Titles you've saved to watch later."
          items={data.watchlist}
          collection="watchlists"
        />

        <MediaCollection
          title="Your favorites"
          description="Movies and shows you've marked as favorites."
          items={data.favorites}
          collection="favorites"
        />

        <CollectionGroup title="Your favorite genres" description="Genres from your favorited movies and TV shows.">
          {data.favoriteGenres.length ? (
            <div className="mt-5 flex flex-wrap gap-3">
              {data.favoriteGenres.map((genre) => (
                <div key={genre.name} className="rounded-full border border-[#01b4e4]/25 bg-[#01b4e4]/10 px-4 py-2 text-sm">
                  <span className="font-medium text-white">{genre.name}</span>
                  <span className="ml-2 text-white/50">{genre.count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-5 rounded-xl border border-dashed border-white/15 px-5 py-8 text-center text-white/60">
              Favorite some movies or TV shows to see your top genres.
            </p>
          )}
        </CollectionGroup>

        <CollectionGroup title="Your reviews" description="Your five most recent reviews.">
          {data.reviews.length ? (
            <div className="mt-5 space-y-4">
              {data.reviews.map((review) => <ProfileReviewCard key={review.id} review={review} />)}
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-dashed border-white/15 px-5 py-8 text-center">
              <p className="text-white/65">You haven't written any reviews yet.</p>
              <Link href="/movie/popular" className="mt-2 inline-block text-sm text-[#01b4e4] hover:underline">
                Find something to review
              </Link>
            </div>
          )}
        </CollectionGroup>
      </main>
    </div>
  );
}
