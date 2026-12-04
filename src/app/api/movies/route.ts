import { catalogMovies } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const movies = await catalogMovies();
    return Response.json({ data: movies });
  } catch (error) {
    console.error("Catalog unavailable", error instanceof Error ? { name: error.name, location: error.stack?.split("\n")[1] } : "unknown error");
    return Response.json({ error: "Film belum tersedia." }, { status: 503 });
  }
}
