import { Suspense } from "react";
import CastCrewLoading from "@/components/CastCrewLoading";
import MediaCreditsSections from "@/components/MediaCreditsSections";
import { MoreDetail } from "@/components/Moredetails";
import MovieHero from "@/components/MovieHero";
import RelatedMovies from "@/components/RelatedMoies";
import ReviewSection from "@/components/ReviewSection";
import Trailer from "@/components/Trailer";
import { getMovieDetails, getMovieRecommendations, getMovieVideos } from "@/services/tmdb";

export default async function MovieDetail({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    
    const [movie, videos, recommendations] = await Promise.all([
        getMovieDetails(Number(id)),
        getMovieVideos(Number(id)),
        getMovieRecommendations(Number(id))
    ]);

    return (
        <div>
            <MovieHero movie={movie} videos={videos}/>
            <MoreDetail movie={movie} />
            <Trailer videos={videos} movie={movie} />
            <Suspense fallback={<CastCrewLoading />}>
                <MediaCreditsSections id={movie.id} type="movie" />
            </Suspense>
            <ReviewSection
                key={`movie-${movie.id}`}
                tmdbId={movie.id}
                mediaType="movie"
                mediaTitle={movie.title}
            />
            <RelatedMovies movies={recommendations ?? []} basePath="movie" />
        </div>
    );
}
