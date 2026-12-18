export const VIDEO_BUCKET = "portfolio-videos";
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

export function validateVideoFile(file: { name: string; type: string; size: number }): string | null {
  if (!((file.type === "video/mp4" && /\.mp4$/i.test(file.name)) || (file.type === "video/webm" && /\.webm$/i.test(file.name)))) {
    return "Choisis une vidéo MP4 ou WebM.";
  }
  if (file.size === 0) return "Ce fichier est vide.";
  if (file.size > MAX_VIDEO_BYTES) return "La vidéo dépasse la limite de 100 Mo.";
  return null;
}

export function getUploadedVideoPath(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    return url.pathname.match(/^\/storage\/v1\/object\/public\/portfolio-videos\/([a-f0-9-]+\/[a-f0-9-]+\.(?:mp4|webm))$/)?.[1] ?? null;
  } catch {
    return null;
  }
}