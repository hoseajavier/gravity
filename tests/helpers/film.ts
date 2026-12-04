import "dotenv/config";
import { Pool } from "pg";
import { randomUUID, randomInt } from "node:crypto";

export async function createTestFilm() {
  const pool=new Pool({connectionString:process.env.DATABASE_URL});
  const id=randomUUID(),cinemaId=randomUUID(),studioId=randomUUID(),showtimeId=randomUUID(),slug=`qa-film-${id}`;
  const releaseDate="2000-01-01", startsAt=new Date(Date.now()+3600000);
  await pool.query('INSERT INTO movies (id,slug,title,"originalTitle",tagline,synopsis,genre,"durationMinutes","ageRating",director,"posterUrl","backdropUrl","tmdbId","catalogActive","releaseDate","tmdbSyncedAt","cast",images,"trailerUrl") VALUES ($1,$2,\'QA Movie\',\'Judul Asli QA\',\'A story\',\'Sinopsis QA\',\'Action, Drama\',120,\'13+\',\'QA Director\',\'/images/movie-placeholder.svg\',\'/images/ocean.jpg\',$3,true,$4,NOW(),$5::jsonb,$6,\'https://www.youtube.com/watch?v=abcdefghijk\')',[id,slug,randomInt(1500000000,2000000000),releaseDate,JSON.stringify(Array.from({length:30},(_,i)=>({id:i,name:`QA Actor ${i}`,character:"Lead",photoUrl:null}))),Array.from({length:12},()=>"/images/ocean.jpg")]);
  await pool.query('INSERT INTO cinemas (id,slug,name,city,address) VALUES ($1,$2,\'QA Cinema\',\'Jakarta\',\'Jakarta Pusat\')',[cinemaId,`qa-${id}`]);
  await pool.query('INSERT INTO auditoriums (id,name,"cinemaId") VALUES ($1,\'QA Studio\',$2)',[studioId,cinemaId]);
  await pool.query('INSERT INTO showtimes (id,"movieId","auditoriumId","startsAt",price) VALUES ($1,$2,$3,$4,50000)',[showtimeId,id,studioId,startsAt.toISOString()]);
  return {id,slug,cinemaId,studioId,showtimeId,startsAt,pool,async cleanup(){
    await pool.query('DELETE FROM booked_seats WHERE "showtimeId" IN (SELECT id FROM showtimes WHERE "movieId"=$1)',[id]);
    await pool.query('DELETE FROM bookings WHERE "showtimeId" IN (SELECT id FROM showtimes WHERE "movieId"=$1)',[id]);
    await pool.query('DELETE FROM showtimes WHERE "auditoriumId"=$1 OR "movieId"=$2',[studioId,id]);
    await pool.query('DELETE FROM auditoriums WHERE id=$1',[studioId]);
    await pool.query('DELETE FROM cinemas WHERE id=$1',[cinemaId]);
    await pool.query('DELETE FROM movies WHERE id=$1',[id]);await pool.end();
  }};
}

