import { describe, expect, it } from "vitest";
import { igdbImageUrl } from "./igdb-images";

describe("igdbImageUrl", () => {
  it("builds a CDN URL for the given size", () => {
    const imageId = "co1abc";

    const url = igdbImageUrl(imageId, "cover_big");

    expect(url).toBe(
      "https://images.igdb.com/igdb/image/upload/t_cover_big/co1abc.jpg",
    );
  });
});
