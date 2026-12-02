import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { VideoInfoResponse } from "@/apis/youtube.api";
import {
  CirclePlay,
  Clock,
  ExternalLink,
  Hash,
  UserRound,
} from "lucide-react";

interface VideoPreviewProps {
  videoInfo: VideoInfoResponse | null;
  isLoading: boolean;
}

function formatDuration(seconds: number | null | undefined): string {
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0) {
    return "--:--";
  }
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  const pad = (value: number) => String(value).padStart(2, "0");
  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(secs)}`;
  }
  return `${minutes}:${pad(secs)}`;
}

export function VideoPreview({ videoInfo, isLoading }: VideoPreviewProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:p-5 shadow-xs">
        <Skeleton className="aspect-video w-full rounded-lg" />
        <div className="space-y-2">
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-4 w-3/5" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-6 w-28 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
      </div>
    );
  }

  if (!videoInfo) {
    return (
      <div className="flex h-full min-h-72 flex-col items-center justify-center gap-4 rounded-xl border border-dashed bg-card/60 p-6 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500">
          <CirclePlay className="size-7" />
        </div>
        <div className="max-w-sm space-y-1.5">
          <h2 className="text-sm font-semibold text-foreground">
            Xem trước thông tin video
          </h2>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Dán đường dẫn YouTube vào ô phía trên và nhấn{" "}
            <span className="font-medium text-foreground">Kiểm tra video</span>{" "}
            để xem ảnh thu nhỏ, tên kênh và thời lượng trước khi tải.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <Badge variant="secondary">youtube.com</Badge>
          <Badge variant="secondary">youtu.be</Badge>
          <Badge variant="secondary">music.youtube.com</Badge>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:p-5 shadow-xs">
      <div className="relative overflow-hidden rounded-lg border bg-muted">
        <AspectRatio ratio={16 / 9}>
          {videoInfo.thumbnail ? (
            <img
              src={videoInfo.thumbnail}
              alt={videoInfo.title}
              className="size-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <CirclePlay className="size-10 opacity-40" />
            </div>
          )}
        </AspectRatio>

        {videoInfo.duration != null && (
          <span className="absolute right-2.5 bottom-2.5 rounded-md bg-black/80 px-2 py-0.5 font-mono text-xs font-medium text-white backdrop-blur-xs">
            {formatDuration(videoInfo.duration)}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-sm sm:text-base font-semibold leading-snug text-foreground">
            {videoInfo.title}
          </h2>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            asChild
            title="Mở video trên YouTube"
          >
            <a
              href={videoInfo.webpage_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Mở video trên YouTube"
            >
              <ExternalLink className="size-3.5" />
            </a>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {videoInfo.uploader && (
            <Badge variant="secondary" className="gap-1.5 py-1">
              <UserRound className="size-3" />
              <span>{videoInfo.uploader}</span>
            </Badge>
          )}
          <Badge variant="outline" className="gap-1.5 py-1">
            <Clock className="size-3" />
            <span>{formatDuration(videoInfo.duration)}</span>
          </Badge>
          {videoInfo.id && (
            <Badge variant="outline" className="gap-1 py-1 font-mono">
              <Hash className="size-3" />
              <span>{videoInfo.id}</span>
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}
