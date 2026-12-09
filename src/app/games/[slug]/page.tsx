import { getGameBySlug } from "@/server/services/games";
import { notFound } from "next/navigation";

export default async function Game({ params }: PageProps<"/games/[slug]">) {
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  if (!game) notFound();

  return (
    <div className="flex items-center justify-center">
      <h1>Game: {game.name}</h1>
    </div>
  );
}
