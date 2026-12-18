import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { SectionHeader } from "./Skills";
import { getTikTokId, getVideoEmbedUrl } from "@/lib/video-embed";
import { VIDEO_BUCKET, getUploadedVideoPath } from "@/lib/video-upload";
import { useEffect, useState } from "react";

type VideoEmbed = {
  id: string;
  title: string;
  platform: "YouTube" | "Instagram" | "TikTok" | "Upload";
  embedUrl: string;
  playbackUrl: string | null;
};

async function fetchVideos() {
  const { data, error } = await supabase
    .from("videos")
    .select("id, title, platform, embed_url, category, display_order")
    .order("display_order", { ascending: true });
  if (error) throw error;
  return Promise.all((data ?? []).filter((d) => d.category === "creative").map(async (r) => {
    let playbackUrl: string | null = null;
    if (r.platform === "Upload") {
      const path = getUploadedVideoPath(r.embed_url);
      if (path) {
        const { data: signed, error: signingError } = await supabase.storage.from(VIDEO_BUCKET).createSignedUrl(path, 3600);
        if (signingError) console.error("Video playback URL failed", signingError);
        playbackUrl = signed?.signedUrl ?? null;
      }
    }
    return { id: r.id, title: r.title, platform: r.platform, embedUrl: r.embed_url, playbackUrl };
  }));
}

function VideoCard({
  video,
  ratio,
}: {
  video: VideoEmbed;
  ratio: "16/9" | "9/16";
}) {
  const tikTokId = getTikTokId(video.embedUrl);
  const invalidTikTok = video.platform === "TikTok" && !tikTokId;
  const [mediaError, setMediaError] = useState(false);
  useEffect(() => setMediaError(false), [video.playbackUrl]);
  return (
    <motion.figure
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5 }}
      className="group relative overflow-hidden rounded-2xl border border-violet bg-white/[0.02] glow-violet-hover"
    >
      <div
        className="relative w-full overflow-hidden bg-black"
        style={{ aspectRatio: ratio }}
      >
        {video.platform === "Upload" ? (
          video.playbackUrl && !mediaError ? <video
            src={video.playbackUrl} title={video.title} aria-label={video.title}
            controls playsInline preload="none" onError={() => setMediaError(true)}
            className="absolute inset-0 h-full w-full object-contain"
          /> : <p role="status" className="flex h-full items-center justify-center p-4 text-center text-sm text-white/60">
            La vidéo est indisponible. Recharge la page pour réessayer.
          </p>
        ) : invalidTikTok ? (
          <div className="flex h-full items-center justify-center p-4 text-center text-sm text-white/60">
            Le lien TikTok doit être remplacé par le lien complet de la vidéo.
          </div>
        ) : <iframe
          src={getVideoEmbedUrl(video.embedUrl)}
          title={video.title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />}
      </div>
      <figcaption className="flex items-center justify-between gap-3 px-4 py-3">
        <span className="text-sm font-medium text-white truncate">
          {video.title}
        </span>
        <span className="shrink-0 rounded-full border border-violet px-2 py-0.5 text-[10px] uppercase tracking-wider text-violet">
          {video.platform === "Upload" ? "Vidéo" : tikTokId ? "TikTok" : video.platform}
        </span>
      </figcaption>
      {tikTokId && (
        <a
          href={`https://www.tiktok.com/@_/video/${tikTokId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="block px-4 pb-3 text-xs text-violet underline underline-offset-4"
        >
          Voir sur TikTok
        </a>
      )}
    </motion.figure>
  );
}

export function Portfolio() {
  const { data } = useQuery({ queryKey: ["videos"], queryFn: fetchVideos, refetchInterval: 50 * 60 * 1000 });
  const videos = data ?? [];
  return (
    <section id="portfolio" className="relative section px-4 sm:px-6 md:px-12 lg:px-20">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          eyebrow="Portfolio"
          title="Une exécution adaptée à chaque univers."
          description="Des formats verticaux à fort impact, pensés pour retenir l'attention."
        />

        <div className="mt-8 sm:mt-12 grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} ratio="9/16" />
          ))}
        </div>
      </div>
    </section>
  );
}