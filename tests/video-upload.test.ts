import { describe, expect, test } from "bun:test";
import { MAX_VIDEO_BYTES, getUploadedVideoPath, validateVideoFile } from "../src/lib/video-upload";

describe("video uploads", () => {
  test("accepts MP4 and WebM", () => {
    expect(validateVideoFile({ name: "clip.MP4", type: "video/mp4", size: 1000 })).toBeNull();
    expect(validateVideoFile({ name: "clip.webm", type: "video/webm", size: 1000 })).toBeNull();
  });
  test("rejects non-video and mismatched extensions", () => {
    expect(validateVideoFile({ name: "photo.png", type: "image/png", size: 1000 })).not.toBeNull();
    expect(validateVideoFile({ name: "clip.exe", type: "video/mp4", size: 1000 })).not.toBeNull();
  });
  test("enforces the 100 MiB limit and rejects empty files", () => {
    expect(validateVideoFile({ name: "clip.mp4", type: "video/mp4", size: MAX_VIDEO_BYTES })).toBeNull();
    expect(validateVideoFile({ name: "clip.mp4", type: "video/mp4", size: MAX_VIDEO_BYTES + 1 })).not.toBeNull();
    expect(validateVideoFile({ name: "clip.mp4", type: "video/mp4", size: 0 })).not.toBeNull();
  });
  test("only extracts stable video storage references", () => {
    expect(getUploadedVideoPath("https://example.com/storage/v1/object/public/portfolio-videos/abcd-1234/efab-5678.mp4")).toBe("abcd-1234/efab-5678.mp4");
    expect(getUploadedVideoPath("https://www.tiktok.com/@test/video/123")).toBeNull();
    expect(getUploadedVideoPath("https://example.com/storage/v1/object/public/portfolio-videos/../secret.mp4")).toBeNull();
  });
});