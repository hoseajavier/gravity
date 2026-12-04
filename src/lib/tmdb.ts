import "server-only";

type ImageAsset = { file_path: string };
type Video = { key: string; site: string; type: string; official?: boolean };
type Person = { id: number; name: string; character: string; profile_path: string | null };
type Summary = { id: number; title: string; original_title?: string; overview: string; poster_path: string | null; backdrop_path: string | null; release_date?: string; adult?: boolean; genre_ids?: number[]; original_language?: string };
type Details = Summary & { tagline: string; runtime: number | null; original_language: string; genres: { name: string }[]; credits?: { cast: Person[]; crew: { name: string; job: string }[] }; videos?: { results: Video[] }; images?: { backdrops: ImageAsset[] }; release_dates?: { results: { iso_3166_1: string; release_dates: { certification: string }[] }[] } };
export class TmdbError extends Error {
  constructor(message: string, public status = 502) { super(message); }
}

export function tmdbConfigured() { return Boolean(process.env.TMDB_READ_ACCESS_TOKEN?.trim() || process.env.TMDB_API_KEY?.trim()); }
export function tmdbImage(path: string | null | undefined, size: "w500" | "w1280" | "w185" = "w500") {
  return path && /^\/[\w.-]+$/.test(path) ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}
async function request<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  if (!tmdbConfigured()) throw new TmdbError("Isi TMDB_READ_ACCESS_TOKEN atau TMDB_API_KEY di .env, lalu restart aplikasi.", 503);
  const token = process.env.TMDB_READ_ACCESS_TOKEN?.trim();
  const url = new URL(`https://api.themoviedb.org/3/${path}`);
  url.search = new URLSearchParams({ language: "id-ID", ...params }).toString();
  if (!token) url.searchParams.set("api_key", process.env.TMDB_API_KEY!.trim());
  let response: Response;
  try { response = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: AbortSignal.timeout(12000), next: { revalidate: 3600 } }); }
  catch { throw new TmdbError("TMDB belum dapat dihubungi. Silakan coba lagi."); }
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) throw new TmdbError("Kredensial TMDB tidak valid. Periksa konfigurasi server.", 503);
    if (response.status === 404) throw new TmdbError("Film tidak ditemukan di TMDB.", 404);
    if (response.status === 429) throw new TmdbError("Batas permintaan TMDB tercapai. Coba lagi beberapa saat.", 429);
    throw new TmdbError("TMDB sedang tidak tersedia. Silakan coba lagi.");
  }
  return response.json() as Promise<T>;
}
export async function searchTmdb(query: string, page = 1) {
  const result = await request<{ results: Summary[]; total_pages: number; page: number }>(query ? "search/movie" : "movie/now_playing", { language: "en-US", ...(query ? { query, include_adult: "false" } : { region: "ID" }), page: String(page) });
  return { page: result.page, totalPages: Math.min(result.total_pages, 500), movies: result.results.filter(movie => !movie.adult).map(movie => ({ id: movie.id, title: movie.title, overview: movie.overview, posterUrl: tmdbImage(movie.poster_path), releaseDate: movie.release_date ?? "" })) };
}
export async function tmdbMovie(id: number) {
  const movie = await request<Details>(`movie/${id}`, { append_to_response: "credits,videos,images,release_dates", include_image_language: "id,en,null" });
  if (movie.adult) throw new TmdbError("Film ini tidak tersedia untuk katalog Gravity.", 400);
  const english = await request<Details>(`movie/${id}`, { language: "en-US", append_to_response: "videos" }).catch(() => null);
  const videos = [...(english?.videos?.results ?? []), ...(movie.videos?.results ?? [])];
  const trailer = videos.filter(video => video.site === "YouTube" && video.type === "Trailer" && /^[\w-]{11}$/.test(video.key)).sort((a,b) => Number(Boolean(b.official)) - Number(Boolean(a.official)))[0];
  const certification = movie.release_dates?.results.find(country => country.iso_3166_1 === "ID")?.release_dates.find(release => release.certification)?.certification;
  return {
    tmdbId: id, title: english?.title?.trim() || movie.title?.trim() || movie.original_title || "Film", originalTitle: movie.original_title?.trim() || english?.original_title?.trim() || null, tagline: movie.tagline || english?.tagline || "", synopsis: movie.overview?.trim() || english?.overview?.trim() || "Sinopsis belum tersedia.",
    genre: movie.genres.map(genre => genre.name).join(", ") || "Lainnya", durationMinutes: movie.runtime || 0,
    ageRating: certification || "Belum dinilai", director: movie.credits?.crew.filter(person => person.job === "Director").map(person => person.name).join(", ") || "Belum tersedia",
    posterUrl: tmdbImage(movie.poster_path) || "/images/movie-placeholder.svg", backdropUrl: tmdbImage(movie.backdrop_path, "w1280"),
    images: (movie.images?.backdrops ?? []).slice(0,30).map(image => tmdbImage(image.file_path, "w1280")).filter((url): url is string => Boolean(url)),
    cast: (movie.credits?.cast ?? []).slice(0,60).map(person => ({ id: person.id, name: person.name, character: person.character, photoUrl: tmdbImage(person.profile_path, "w185") })),
    trailerUrl: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : null,
    releaseDate: movie.release_date || null, originalLanguage: movie.original_language, tmdbSyncedAt: new Date(),
  };
}

export async function tmdbCatalog() {
  const genres = await request<{ genres: { id: number; name: string }[] }>("genre/movie/list");
  const names = new Map(genres.genres.map(genre => [genre.id, genre.name]));
  const unique = new Map<number, Summary>();
  async function pageOf(list: string, page: number) {
    const [english,localized] = await Promise.all([
      request<{ results: Summary[]; total_pages: number }>(`movie/${list}`, { language: "en-US", region: "ID", page: String(page) }),
      request<{ results: Summary[] }>(`movie/${list}`, { language: "id-ID", region: "ID", page: String(page) }).catch(()=>null),
    ]);
    const localById=new Map(localized?.results.map(movie=>[movie.id,movie]) ?? []);
    return {...english,results:english.results.map(movie=>({...movie,overview:localById.get(movie.id)?.overview?.trim() || movie.overview}))};
  }
  for (const list of ["now_playing", "upcoming"]) {
    const first = await pageOf(list,1);
    first.results.forEach(movie => unique.set(movie.id, movie));
    // Fetch all pages of these two regional lists, in bounded batches.
    for (let page = 2; page <= Math.min(first.total_pages,500); page += 4) {
      const batch = await Promise.all(Array.from({ length: Math.min(4, first.total_pages-page+1, 501-page) }, (_,offset) => pageOf(list,page+offset)));
      batch.forEach(result => result.results.forEach(movie => unique.set(movie.id,movie)));
    }
  }
  return [...unique.values()].filter(movie=>!movie.adult).map(movie=>({
    tmdbId: movie.id, title: movie.title, originalTitle: movie.original_title?.trim() || null, synopsis: movie.overview?.trim() || "Sinopsis belum tersedia.",
    posterUrl: tmdbImage(movie.poster_path) || "/images/movie-placeholder.svg", backdropUrl: tmdbImage(movie.backdrop_path,"w1280"),
    releaseDate: movie.release_date || null, originalLanguage: movie.original_language || null,
    genre: (movie.genre_ids ?? []).map(id=>names.get(id)).filter(Boolean).join(", ") || "Lainnya",
  }));
}
