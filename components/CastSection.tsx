// components/movie/CastSection.tsx
import Link from "next/link";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { CastMember } from "@/types/global";
import { Users } from "lucide-react";
import MediaCardLoadingOverlay from "@/components/MediaCardLoadingOverlay";

interface CastSectionProps {
  cast: CastMember[];
  id: number;
  basePath?: "movie" | "tv";
}

export default function CastSection({ cast, id, basePath = "movie" }: CastSectionProps) {
  if (!cast || cast.length === 0) return null;

  return (
    <div className="w-full px-10 py-6">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold flex items-center gap-3">
          Top Billed Cast <Users size={32} />
        </h2>
        <Link href={`/${basePath}/${id}/cast`}>
          <Button variant="outline" className="bg-[#111827] px-5 py-4 border-mist-600 cursor-pointer" size="lg">
            View All
          </Button>
        </Link>
      </div>

      <Carousel opts={{ align: "start", dragFree: true }} className="w-full px-12">
        <CarouselContent>
          {cast.map((actor) => (
            <CarouselItem
              key={actor.credit_id}
              className="pl-4 basis-1/2 sm:basis-1/3 md:basis-1/3 lg:basis-1/5 xl:basis-[15%]"
            >
              <Link href={`/person/${actor.id}`} className="relative block">
                  <div className="rounded-lg overflow-hidden border-2 border-mist-600 bg-card">
                    <div className="relative h-65 w-full bg-muted overflow-hidden">
                      {actor.profile_path ? (
                        <img
                          src={`https://image.tmdb.org/t/p/w300${actor.profile_path}`}
                          alt={actor.name}
                          className="object-cover w-full h-full transition-transform duration-300 hover:scale-110 cursor-pointer"
                        />
                      ) : (
                        <img src="/no_profile.svg" alt="" className="w-full h-full hover:scale-110 transition-transform duration-300 object-cover" />
                      )}
                    </div>
                    <div className="p-3 bg-[#111827]">
                      {actor.name ? 
                        <p className="font-semibold text-sm leading-tight truncate">
                        {actor.name}
                        </p> : 
                        <p className="font-semibold text-sm leading-tight truncate">unknown</p>
                      }

                      {actor.character ? 
                        <p className="text-sm text-muted-foreground truncate">
                          {actor.character}
                        </p> :
                        <p className="text-sm text-muted-foreground truncate">
                          N/A
                        </p>
                      }
                    </div>
                  </div>
                  <MediaCardLoadingOverlay />
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-0 bg-mist-600" />
        <CarouselNext className="right-0 bg-mist-600" />
      </Carousel>
    </div>
  );
}
