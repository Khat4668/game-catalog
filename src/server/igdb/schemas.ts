import "server-only";
import * as z from "zod";

const igdbImageSchema = z.object({
  image_id: z.string(),
});

export const gameListItemSchema = z.object({
  id: z.int(),
  name: z.string(),
  slug: z.string(),
  cover: igdbImageSchema.optional(),
});

export const gameListSchema = z.array(gameListItemSchema);

export const gameSchema = z.object({
  id: z.int(),
  name: z.string(),
  slug: z.string(),
  summary: z.string().optional(),
  total_rating: z.number().optional(),
  total_rating_count: z.int().optional(),
  first_release_date: z.int().optional(),
  cover: igdbImageSchema.optional(),
  genres: z
    .array(
      z.object({
        name: z.string(),
      }),
    )
    .optional(),
  platforms: z
    .array(
      z.object({
        name: z.string(),
      }),
    )
    .optional(),
  screenshots: z.array(igdbImageSchema).optional(),
  similar_games: z.array(gameListItemSchema).optional(),
});

export const gameResponseSchema = z.array(gameSchema);

export type GameListItem = z.infer<typeof gameListItemSchema>;
export type Game = z.infer<typeof gameSchema>;
