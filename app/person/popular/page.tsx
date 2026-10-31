import Form from "next/form";
import { Search } from "lucide-react";
import PeopleGrid from "@/components/PeopleGrid";
import { Pagination } from "@/components/Pagination";
import { getPopularPeople, searchPeople } from "@/services/tmdb";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ personPage?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const page = Number(sp.personPage) || 1;
  const query = sp.q?.trim() || "";
  const data = query
    ? await searchPeople(query, page)
    : await getPopularPeople(page);

  const people = data.results.map((person) => ({
    key: String(person.id),
    id: person.id,
    name: person.name,
    subtitle: person.known_for_department,
    profile_path: person.profile_path,
  }));

  return (
    <>
      <section className="mx-10 mb-8 max-w-2xl pt-8">
        <label htmlFor="people-search" className="mb-3 block text-lg font-semibold">
          Find your favorite people
        </label>
        <Form action="/person/popular" className="flex gap-3">
          <div className="relative flex-1">
            <Search
              size={18}
              aria-hidden="true"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              id="people-search"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Search by name..."
              className="h-12 w-full rounded-lg border border-white/15 bg-[#111827] pl-11 pr-4 text-white outline-none focus:border-cyan-400"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-cyan-500 px-6 font-semibold text-black transition hover:bg-cyan-400"
          >
            Search
          </button>
        </Form>
      </section>

      <PeopleGrid
        title={query ? `Results for "${query}"` : "Popular People"}
        people={people}
      />
      {query && people.length === 0 && (
        <p className="px-10 pb-8 text-gray-400">No people found for "{query}".</p>
      )}
      <Pagination
        paramPrefix="person"
        currentPage={page}
        totalPages={data.total_pages}
      />
      {!query && (
        <p className="mx-auto mt-6 mb-10 max-w-2xl text-center text-gray-500">
          This page shows the most popular people on the platform. The list is updated daily.
        </p>
      )}
    </>
  );
}
