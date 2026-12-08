import { igdbRequest } from "@/server/igdb/client";
import { gameListSchema } from "@/server/igdb/schemas";
import "server-only";

export async function getGames() {
  const query = `fields name, slug, cover.image_id;
    sort total_rating_count desc;
    where total_rating_count != null;
    limit 20;`;

  const data = await igdbRequest("games", query);
  return gameListSchema.parse(data);
}
