import "server-only";
import * as z from "zod";

export const gameListItemSchema = z.object({
  id: z.int(),
  name: z.string(),
  slug: z.string(),
  cover: z
    .object({
      image_id: z.string(),
    })
    .optional(),
});

export const gameListSchema = z.array(gameListItemSchema);

export type GameListItem = z.infer<typeof gameListItemSchema>;
