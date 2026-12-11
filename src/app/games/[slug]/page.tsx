import { getGameBySlug } from "@/server/services/games";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function GamePage({ params }: PageProps<"/games/[slug]">) {
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  if (!game) notFound();

  const genreNames = game.genres?.map((genre) => genre.name).join(", ");
  const platformNames = game.platforms
    ?.map((platform) => platform.name)
    .join(", ");

  const similarGames = game.similar_games;

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <h1>{game.name}</h1>
      {game.summary && <p>Description: {game.summary}</p>}
      {genreNames && <p>Genres: {genreNames}</p>}
      {platformNames && <p>Platforms: {platformNames}</p>}

      {similarGames && (
        <>
          <h2>Similar games:</h2>
          <ul>
            {similarGames.map((similarGame) => (
              <li key={similarGame.id}>
                <Link href={`/games/${similarGame.slug}`}>
                  {similarGame.name}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
