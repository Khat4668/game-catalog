type IgdbImageSize = "cover_big" | "screenshot_big";

export function igdbImageUrl(imageId: string, size: IgdbImageSize): string {
  return `https://images.igdb.com/igdb/image/upload/t_${size}/${imageId}.jpg`;
}
