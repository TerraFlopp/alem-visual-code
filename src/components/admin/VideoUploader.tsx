import { useRef, useState } from "react";
import { Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { VIDEO_BUCKET, validateVideoFile } from "@/lib/video-upload";

export function VideoUploader({ videoId, onUploaded, onBusyChange }: {
  videoId: string;
  onUploaded: (url: string) => Promise<boolean>;
  onBusyChange: (busy: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function upload(file: File) {
    const invalid = validateVideoFile(file);
    if (invalid) {
      toast.error(invalid);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setUploading(true);
    onBusyChange(true);
    const path = `${videoId}/${crypto.randomUUID()}.${file.type === "video/mp4" ? "mp4" : "webm"}`;
    let stored = false;
    try {
      const { error } = await supabase.storage.from(VIDEO_BUCKET).upload(path, file, {
        upsert: false, contentType: file.type, cacheControl: "3600",
      });
      if (error) throw error;
      stored = true;
      const { data } = supabase.storage.from(VIDEO_BUCKET).getPublicUrl(path);
      // Persist a stable file reference; readers obtain a temporary signed URL.
      if (!await onUploaded(data.publicUrl)) throw new Error("La vidéo n’a pas pu être enregistrée. Réessaie.");
      stored = false;
    } catch (error) {
      if (stored) {
        const { error: cleanupError } = await supabase.storage.from(VIDEO_BUCKET).remove([path]);
        if (cleanupError) console.error("Video upload cleanup failed", cleanupError);
      }
      toast.error(error instanceof Error ? error.message : "L’envoi de la vidéo a échoué.");
    } finally {
      setUploading(false);
      onBusyChange(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <Button type="button" variant="outline" disabled={uploading}
        className="border-white/20 bg-transparent text-white hover:bg-white/10"
        onClick={() => inputRef.current?.click()}>
        {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
        {uploading ? "Envoi de la vidéo…" : "Importer une vidéo"}
      </Button>
      <input ref={inputRef} type="file" accept="video/mp4,video/webm,.mp4,.webm"
        aria-label="Fichier vidéo" className="hidden"
        onChange={(e) => { const file = e.target.files?.[0]; if (file) void upload(file); }} />
      <p className="text-xs text-white/50">MP4 ou WebM · 100 Mo maximum. L’import enregistre la vidéo et l’affiche dans le portfolio.</p>
    </div>
  );
}