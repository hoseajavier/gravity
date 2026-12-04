export function jakartaDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
export function isComingSoon(releaseDate: string | null, now = new Date()) {
  return !releaseDate || releaseDate > jakartaDate(now);
}
export function movieSlug(title: string, id: number) {
  return `${title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0,90) || "film"}-tmdb-${id}`;
}
