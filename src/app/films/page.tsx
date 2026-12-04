import { MovieBrowser } from "@/components/movie-browser";
import { catalogMovies } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Film | Gravity Cinema" };

export default async function FilmsPage() {
  const movies = await catalogMovies();
  return <main className="page-content"><MovieBrowser movies={movies} full/></main>;
}
