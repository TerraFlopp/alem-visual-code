export function getTikTokId(value: string): string | null {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || !["tiktok.com", "www.tiktok.com", "m.tiktok.com"].includes(url.hostname)) return null;
    return url.pathname.match(/^\/@[^/]+\/video\/(\d+)\/?$/)?.[1]
      ?? url.pathname.match(/^\/(?:player\/v1|embed\/v2|embed)\/(\d+)\/?$/)?.[1]
      ?? null;
  } catch {
    return null;
  }
}

export function getVideoEmbedUrl(value: string): string {
  const id = getTikTokId(value);
  return id ? `https://www.tiktok.com/player/v1/${id}?autoplay=0` : value.trim();
}