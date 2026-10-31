import { getMovieCredits, getTvCredits } from "@/services/tmdb";
import CastSection from "@/components/CastSection";
import CrewSection from "@/components/CrewSection";

export default async function MediaCreditsSections({
  id,
  type,
}: {
  id: number;
  type: "movie" | "tv";
}) {
  const credits = type === "movie" ? await getMovieCredits(id) : await getTvCredits(id);
  const crew = credits.crew ?? [];
  const keyCrew = crew
    .filter((person) => ["Director", "Writer", "Screenplay", "Producer", "Original Music Composer"].includes(person.job))
    .slice(0, 12);

  return (
    <>
      <CastSection cast={credits.cast ?? []} id={id} basePath={type} />
      <CrewSection crew={keyCrew} id={id} basePath={type} />
    </>
  );
}
