import { describe, expect, test } from "bun:test";
import { getTikTokId, getVideoEmbedUrl } from "../src/lib/video-embed";

describe("TikTok video links", () => {
  const id = "6718335390845095173";
  test("accepts a shared full link without losing ID precision", () => {
    expect(getVideoEmbedUrl(` https://www.tiktok.com/@scout2015/video/${id}?is_from_webapp=1 `))
      .toBe(`https://www.tiktok.com/player/v1/${id}?autoplay=0`);
  });
  test("accepts existing TikTok embeds", () => {
    expect(getTikTokId(`https://www.tiktok.com/embed/v2/${id}`)).toBe(id);
    expect(getTikTokId(`https://www.tiktok.com/player/v1/${id}?autoplay=0`)).toBe(id);
  });
  test("preserves other video platforms", () => {
    const url = "https://www.youtube.com/embed/dQw4w9WgXcQ";
    expect(getVideoEmbedUrl(url)).toBe(url);
  });
  test("rejects short links, profiles and lookalike hosts", () => {
    for (const url of ["https://vm.tiktok.com/abc/", "https://vt.tiktok.com/abc/", "https://www.tiktok.com/@scout2015", `https://tiktok.com.evil.test/@name/video/${id}`, "not a url"]) {
      expect(getTikTokId(url)).toBeNull();
    }
  });
});