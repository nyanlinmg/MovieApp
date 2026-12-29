import { prisma } from "@/lib/prisma";
import { getMovieDetails, getPerson, getTvDetails } from "@/services/tmdb";
import { verifyAuth } from "@/middleware/auth";
import { NextRequest, NextResponse } from "next/server";

type ProfileMediaItem = {
  id: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  date: string;
  rating: number;
  genres: string[];
};

type ProfileReview = {
  id: number;
  tmdbId: number;
  mediaType: "movie" | "tv" | "person";
  title: string;
  content: string;
  rating: number;
  createdAt: Date;
};

// the user fields we send back (used by both GET and PATCH)
const userFields = {
  id: true,
  name: true,
  username: true,
  email: true,
  image: true,
  createdAt: true,
} as const;

// a short way to send an error message
const fail = (message: string, status: number) =>
  NextResponse.json({ message }, { status });

// trim text, or return "" if it is not text
const clean = (value: unknown) => (typeof value === "string" ? value.trim() : "");

// load one movie or show from TMDB (null if it is gone, so the page still loads)
async function getMediaItem(
  tmdbId: number,
  mediaType: "movie" | "tv"
): Promise<ProfileMediaItem | null> {
  try {
    if (mediaType === "movie") {
      const m = await getMovieDetails(tmdbId);
      return { id: m.id, mediaType, title: m.title, posterPath: m.poster_path, date: m.release_date, rating: m.vote_average, genres: m.genres.map((genre) => genre.name) };
    }

    const s = await getTvDetails(tmdbId);
    return { id: s.id, mediaType, title: s.name, posterPath: s.poster_path, date: s.first_air_date, rating: s.vote_average, genres: s.genres.map((genre) => genre.name) };
  } catch {
    return null;
  }
}

// Load movie and TV records; ignore other media types.
async function loadItems(records: { tmdbId: number; mediaType: string }[]) {
  const items = await Promise.all(
    records.map((r) =>
      r.mediaType === "movie" || r.mediaType === "tv"
        ? getMediaItem(r.tmdbId, r.mediaType)
        : null
    )
  );
  return items.filter((item): item is ProfileMediaItem => item !== null);
}

async function getReviewItem(review: Omit<ProfileReview, "title">): Promise<ProfileReview> {
  const fallback = review.mediaType === "tv" ? "TV show" : review.mediaType;
  let title = `${fallback} #${review.tmdbId}`;

  try {
    if (review.mediaType === "movie") title = (await getMovieDetails(review.tmdbId)).title;
    if (review.mediaType === "tv") title = (await getTvDetails(review.tmdbId)).name;
    if (review.mediaType === "person") title = (await getPerson(review.tmdbId)).name;
  } catch {
    // Keep the review visible if its TMDB title is unavailable.
  }

  return { ...review, title };
}

export async function GET(req: NextRequest) {
  const { user: tokenUser, error } = verifyAuth(req);
  if (error) return error;

  try {
    const userId = (tokenUser as { id: number }).id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        ...userFields,
        favorites: { orderBy: { createdAt: "desc" }, select: { tmdbId: true, mediaType: true } },
        watchlist: { orderBy: { createdAt: "desc" }, select: { tmdbId: true, mediaType: true } },
        reviews: {
          orderBy: { createdAt: "desc" },
          take: 5,
          select: { id: true, tmdbId: true, mediaType: true, content: true, rating: true, createdAt: true },
        },
      },
    });

    if (!user) return fail("User not found", 404);

    // separate the two lists from the profile fields
    const { favorites, watchlist, reviews, ...profile } = user;

    const [favoriteItems, watchlistItems, recentReviews, reviewStats] = await Promise.all([
      loadItems(favorites),
      loadItems(watchlist),
      Promise.all(reviews.map((review) => getReviewItem(review))),
      prisma.review.aggregate({
        where: { userId },
        _count: { _all: true },
        _avg: { rating: true },
      }),
    ]);

    const genreCounts = new Map<string, number>();
    //Map က key → value တွဲပြီး သိမ်းတဲ့ data structure ပါ။
    favoriteItems.forEach((item) =>
      item.genres.forEach((genre) => genreCounts.set(genre, (genreCounts.get(genre) ?? 0) + 1))
    );
    //change MAP to array of objects, sort by count, and take the top 6 genres
    const favoriteGenres = Array.from(genreCounts, ([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return NextResponse.json({
      user: profile,
      favorites: favoriteItems,
      watchlist: watchlistItems,
      reviews: recentReviews,
      favoriteGenres,
      reviewStats: {
        count: reviewStats._count._all,
        averageRating: reviewStats._avg.rating ?? 0,
      },
    });
  } catch {
    return fail("Unable to load profile", 500);
  }
}

export async function PATCH(req: NextRequest) {
  const { user: tokenUser, error } = verifyAuth(req);
  if (error) return error;

  try {
    const userId = (tokenUser as { id: number }).id;
    const body = await req.json();

    const name = clean(body.name);
    const username = clean(body.username);
    const email = clean(body.email).toLowerCase();
    const image = body?.image; // undefined = keep, null = remove, text = new image

    // check the text fields
    if (!name || !username || !email) {
      return fail("Name, username, and email are required", 400);
    }
    if (name.length > 80 || username.length > 40 || email.length > 254) {
      return fail("One or more profile fields are too long", 400);
    }

    // does someone else already use this email?
    const emailTaken = await prisma.user.findFirst({
      where: { email, NOT: { id: userId } },
      select: { id: true },
    });
    if (emailTaken) return fail("Email is already in use", 409);

    // check the image (only when a new one is sent)
    if (image !== undefined && image !== null) {
      if (typeof image !== "string" || !image.startsWith("data:image/")) {
        return fail("Choose a valid image file", 400);
      }
      if (image.length > 2_800_000) {
        return fail("Profile image must be smaller than 2 MB", 413);
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { name, username, email, ...(image !== undefined && { image }) },
      select: userFields,
    });

    return NextResponse.json({ user: updatedUser });
  } catch {
    return fail("Unable to update profile", 500);
  }
}
