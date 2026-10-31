// app/tv/[id]/page.tsx
import { Suspense } from "react";
import {
  getTvDetails,
  getTvRecommendations,
  getTvVideos,
} from "@/services/tmdb";

import CastCrewLoading from "@/components/CastCrewLoading";
import MediaCreditsSections from "@/components/MediaCreditsSections";
import RelatedMovies from "@/components/RelatedMoies";
import ReviewSection from "@/components/ReviewSection";
import TvHero from "@/components/TvHero";
import TvTrailer from "@/components/TvTrailer";
import { TvMoreDetail } from "@/components/TvMoreDetails";

interface TvDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function TvDetailsPage({ params }: TvDetailsPageProps) {
  const { id } = await params;
  const tvId = Number(id);

  const [tv, recommendations, videos] = await Promise.all([
    getTvDetails(tvId),
    getTvRecommendations(tvId),
    getTvVideos(Number(id))
  ]);

  return (
    <div className="bg-black text-white min-h-screen">
      {/* Hero */}
      <TvHero tv={tv} videos={videos} />

      {/* More Details */}
      <TvMoreDetail tv={tv} />

      <TvTrailer videos={videos} tv={tv} />

      <Suspense fallback={<CastCrewLoading />}>
        <MediaCreditsSections id={tv.id} type="tv" />
      </Suspense>

      {/* Reviews */}
      <ReviewSection
        key={`tv-${tv.id}`}
        tmdbId={tv.id}
        mediaType="tv"
        mediaTitle={tv.name}
      />

      {/* Related */}
      <div className="px-10 py-6">
        <RelatedMovies movies={recommendations} basePath="tv" />
      </div>
    </div>
  );
}
