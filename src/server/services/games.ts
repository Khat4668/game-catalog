import { igdbRequest } from "@/server/igdb/client";
import { gameListSchema, gameResponseSchema } from "@/server/igdb/schemas";
import "server-only";
import * as z from "zod";

const gameSlugSchema = z.string().regex(/^[a-z0-9-]+$/);

export async function getGames() {
  const query = `fields name, slug, cover.image_id;
    sort total_rating_count desc;
    where total_rating_count != null;
    limit 20;`;

  const data = await igdbRequest("games", query);
  return gameListSchema.parse(data);
}

export async function getGameBySlug(slug: string) {
  const result = gameSlugSchema.safeParse(slug);

  if (!result.success) return null;

  const query = `fields name, slug, cover.image_id, summary, first_release_date, 
    total_rating, total_rating_count, genres.name, platforms.name, screenshots.image_id, 
    similar_games.name, similar_games.slug, similar_games.cover.image_id;
    where slug = "${result.data}";
    limit 1;`;

  const data = await igdbRequest("games", query);
  const games = gameResponseSchema.parse(data);

  return games[0] ?? null;
}
