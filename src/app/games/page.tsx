import { getGames } from "@/server/services/games";
import Link from "next/link";

export default async function GamesPage() {
  const games = await getGames();
  return (
    <div className="flex flex-col items-center justify-center">
      <h1>Games</h1>
      <ul>
        {games.map((game) => (
          <li key={game.id}>
            <Link href={`/games/${game.slug}`}>{game.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
