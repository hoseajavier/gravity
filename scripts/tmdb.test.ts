import { test } from "node:test";
import assert from "node:assert/strict";
import { searchTmdb, tmdbMovie, tmdbImage, TmdbError, tmdbCatalog } from "../src/lib/tmdb";
import { isComingSoon } from "../src/lib/movie-status";

test("release status changes at Jakarta midnight and includes today's releases",()=>{
  const midnight=new Date("2026-11-18T17:00:00Z");
  assert.equal(isComingSoon("2026-11-19",new Date("2026-11-18T16:59:59Z")),true);
  assert.equal(isComingSoon("2026-11-19",midnight),false);
  assert.equal(isComingSoon("2026-11-18",midnight),false);
  assert.equal(isComingSoon("2026-11-20",midnight),true);
  assert.equal(isComingSoon(null,midnight),true);
});

test("TMDB mapping, credential selection, fallback and safe errors", async () => {
  const originalFetch = globalThis.fetch;
  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  const key = process.env.TMDB_API_KEY;
  const calls: { url: URL; init?: RequestInit }[] = [];
  try {
    process.env.TMDB_READ_ACCESS_TOKEN = "fixture-token";
    process.env.TMDB_API_KEY = "fixture-key";
    globalThis.fetch = async (input, init) => {
      const url = new URL(String(input)); calls.push({ url, init });
      const data = (url.pathname.endsWith("search/movie") || url.pathname.endsWith("now_playing")) ? { page: 1, total_pages: 1, results: [{ id: 42, title: "Fixture", overview: "", poster_path: null }, { id: 43, adult: true }] }
        : url.searchParams.get("language") === "en-US" ? { title: "English Fixture", overview: "English synopsis", videos: { results: [{ site: "YouTube", type: "Trailer", official: true, key: "abcdefghijk" }] } }
        : { id: 42, title: "Fixture", original_title: "Fixture Original", overview: "", tagline: "", runtime: 123, genres: [{ name: "Aksi" }, { name: "Drama" }], poster_path: "/poster.jpg", backdrop_path: "/backdrop.jpg", original_language: "en", release_date: "2026-01-01", credits: { cast: [{ id: 1, name: "Actor", character: "Lead", profile_path: null }], crew: [{ job: "Director", name: "Director" }] }, images: { backdrops: [{ file_path: "/scene.jpg" }] }, release_dates: { results: [{ iso_3166_1: "ID", release_dates: [{ certification: "13+" }] }] } };
      return Response.json(data);
    };
    const results = await searchTmdb("Fixture & more");
    assert.equal(results.movies.length, 1); assert.equal(results.movies[0].posterUrl, null);
    assert.equal(calls[0].url.searchParams.get("query"), "Fixture & more");
    assert.equal(calls[0].url.searchParams.has("api_key"), false);
    assert.equal((calls[0].init?.headers as Record<string,string>).Authorization, "Bearer fixture-token");
    const movie = await tmdbMovie(42);
    assert.equal(movie.title,"English Fixture");
    assert.equal(movie.originalTitle,"Fixture Original");
    assert.equal(movie.durationMinutes, 123); assert.equal(movie.genre, "Aksi, Drama");
    assert.equal(movie.synopsis, "English synopsis"); assert.equal(movie.ageRating, "13+");
    assert.equal(movie.backdropUrl, "https://image.tmdb.org/t/p/w1280/backdrop.jpg");
    assert.equal(movie.cast[0].photoUrl, null); assert.equal(movie.trailerUrl, "https://www.youtube.com/watch?v=abcdefghijk");
    assert.equal(movie.images.length, 1); assert.equal(movie.director, "Director");
    assert.equal(tmdbImage("https://evil.example/a.jpg"), null);
    process.env.TMDB_READ_ACCESS_TOKEN = "";
    await searchTmdb(""); assert.equal(calls.at(-1)?.url.searchParams.get("api_key"), "fixture-key");
    assert.equal(calls.at(-1)?.url.searchParams.get("region"), "ID");
    globalThis.fetch = async () => new Response("secret upstream content", { status: 401 });
    await assert.rejects(tmdbMovie(42), (error: unknown) => error instanceof TmdbError && error.status === 503 && !error.message.includes("secret"));
    globalThis.fetch = async () => { throw new Error("private request URL"); };
    await assert.rejects(tmdbMovie(42), (error: unknown) => error instanceof TmdbError && !error.message.includes("private"));
    process.env.TMDB_API_KEY = "";
    await assert.rejects(searchTmdb(""), (error: unknown) => error instanceof TmdbError && error.status === 503);
  } finally {
    globalThis.fetch = originalFetch;
    if (token === undefined) delete process.env.TMDB_READ_ACCESS_TOKEN; else process.env.TMDB_READ_ACCESS_TOKEN = token;
    if (key === undefined) delete process.env.TMDB_API_KEY; else process.env.TMDB_API_KEY = key;
  }
});

test("catalog and details use English titles while preserving Indonesian synopsis",async()=>{
  const originalFetch=globalThis.fetch,token=process.env.TMDB_READ_ACCESS_TOKEN;
  process.env.TMDB_READ_ACCESS_TOKEN="fixture-token";
  try{
    globalThis.fetch=async input=>{
      const url=new URL(String(input)),english=url.searchParams.get("language")==="en-US";
      if(url.pathname.endsWith("genre/movie/list"))return Response.json({genres:[{id:1,name:"Drama"}]});
      const movie={id:42,original_title:"日本語の映画",title:english?"English Movie":"日本語の映画",overview:english?"English synopsis":"Sinopsis Indonesia",poster_path:null,backdrop_path:null,genre_ids:[1],runtime:120,genres:[{name:"Drama"}],videos:{results:[]},original_language:"ja"};
      return Response.json(url.pathname.endsWith("/42")?movie:{page:1,total_pages:1,results:[movie]});
    };
    const catalog=await tmdbCatalog();
    assert.equal(catalog.length,1);assert.equal(catalog[0].originalTitle,"日本語の映画");assert.equal(catalog[0].title,"English Movie");assert.equal(catalog[0].synopsis,"Sinopsis Indonesia");
    const detail=await tmdbMovie(42);assert.equal(detail.title,"English Movie");assert.equal(detail.synopsis,"Sinopsis Indonesia");
    const fetchWithEnglish=globalThis.fetch;
    globalThis.fetch=async(input,init)=>new URL(String(input)).searchParams.get("language")==="en-US"?new Response("Unavailable",{status:503}):fetchWithEnglish(input,init);
    assert.equal((await tmdbMovie(42)).title,"日本語の映画");
  }finally{globalThis.fetch=originalFetch;if(token===undefined)delete process.env.TMDB_READ_ACCESS_TOKEN;else process.env.TMDB_READ_ACCESS_TOKEN=token;}
});
