import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import type {
  AudioQuality,
  DownloadFormat,
  VideoQuality,
} from "@/apis/youtube.api";
import {
  AlertTriangle,
  Download,
  Film,
  Music,
} from "lucide-react";

interface DownloadOptionsProps {
  format: DownloadFormat;
  onFormatChange: (format: DownloadFormat) => void;
  audioQuality: AudioQuality;
  onAudioQualityChange: (quality: AudioQuality) => void;
  videoQuality: VideoQuality;
  onVideoQualityChange: (quality: VideoQuality) => void;
  onDownload: () => void;
  isDownloading: boolean;
  canDownload: boolean;
  ffmpegMissing: boolean;
  apiOffline: boolean;
}

const AUDIO_QUALITIES: { value: AudioQuality; label: string; hint: string }[] =
  [
    { value: "128", label: "128 kbps", hint: "Nhẹ" },
    { value: "192", label: "192 kbps", hint: "Tiêu chuẩn" },
    { value: "320", label: "320 kbps", hint: "Cao nhất" },
  ];

const VIDEO_QUALITIES: { value: VideoQuality; label: string; hint: string }[] =
  [
    { value: "720p", label: "720p", hint: "HD · Tối đa" },
    { value: "480p", label: "480p", hint: "SD" },
    { value: "360p", label: "360p", hint: "Nhẹ" },
  ];

export function DownloadOptions({
  format,
  onFormatChange,
  audioQuality,
  onAudioQualityChange,
  videoQuality,
  onVideoQualityChange,
  onDownload,
  isDownloading,
  canDownload,
  ffmpegMissing,
  apiOffline,
}: DownloadOptionsProps) {
  const activeQualityLabel =
    format === "mp3"
      ? `${audioQuality} kbps`
      : VIDEO_QUALITIES.find((item) => item.value === videoQuality)?.label ??
      videoQuality;

  return (
    <div className="flex flex-col justify-between gap-5 rounded-xl border bg-card p-4 sm:p-5 shadow-xs">
      <div className="flex flex-col gap-5">
        {/* Chọn định dạng */}
        <div className="space-y-2">
          <span className="text-xs font-medium text-muted-foreground">
            Định dạng tệp
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onFormatChange("mp3")}
              disabled={isDownloading}
              aria-pressed={format === "mp3"}
              className={cn(
                "flex flex-col items-start gap-1.5 rounded-lg border p-3 text-left transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                format === "mp3"
                  ? "border-primary bg-primary/8 text-foreground shadow-xs"
                  : "border-border bg-background/60 text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              <div className="flex w-full items-center justify-between">
                <div
                  className={cn(
                    "flex size-8 items-center justify-center rounded-md",
                    format === "mp3"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  <Music className="size-4" />
                </div>
                <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase">
                  MP3
                </span>
              </div>
              <div>
                <div className="text-xs font-semibold text-foreground">
                  Âm thanh
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Tách nhạc chất lượng cao
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onFormatChange("mp4")}
              disabled={isDownloading}
              aria-pressed={format === "mp4"}
              className={cn(
                "flex flex-col items-start gap-1.5 rounded-lg border p-3 text-left transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                format === "mp4"
                  ? "border-primary bg-primary/8 text-foreground shadow-xs"
                  : "border-border bg-background/60 text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              <div className="flex w-full items-center justify-between">
                <div
                  className={cn(
                    "flex size-8 items-center justify-center rounded-md",
                    format === "mp4"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  <Film className="size-4" />
                </div>
                <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase">
                  MP4
                </span>
              </div>
              <div>
                <div className="text-xs font-semibold text-foreground">
                  Video
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Hình ảnh kèm âm thanh
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Chọn chất lượng */}
        <div className="space-y-2">
          <span className="text-xs font-medium text-muted-foreground">
            {format === "mp3"
              ? "Chất lượng âm thanh (bitrate)"
              : "Độ phân giải tối đa"}
          </span>

          {format === "mp3" ? (
            <div className="grid grid-cols-3 gap-2">
              {AUDIO_QUALITIES.map((option) => {
                const selected = audioQuality === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    disabled={isDownloading}
                    aria-pressed={selected}
                    onClick={() => onAudioQualityChange(option.value)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-0.5 rounded-lg border px-2 py-2.5 text-center transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background/60 text-foreground hover:bg-muted/70",
                    )}
                  >
                    <span className="text-xs font-semibold">{option.label}</span>
                    <span
                      className={cn(
                        "text-[10px]",
                        selected
                          ? "text-primary-foreground/80"
                          : "text-muted-foreground",
                      )}
                    >
                      {option.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {VIDEO_QUALITIES.map((option) => {
                const selected = videoQuality === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    disabled={isDownloading}
                    aria-pressed={selected}
                    onClick={() => onVideoQualityChange(option.value)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-0.5 rounded-lg border px-2 py-2 text-center transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background/60 text-foreground hover:bg-muted/70",
                    )}
                  >
                    <span className="text-xs font-semibold">{option.label}</span>
                    <span
                      className={cn(
                        "text-[10px]",
                        selected
                          ? "text-primary-foreground/80"
                          : "text-muted-foreground",
                      )}
                    >
                      {option.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Cảnh báo hệ thống */}
        {apiOffline && (
          <div className="flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <div className="space-y-0.5 leading-relaxed">
              <div className="font-medium">Không thể kết nối máy chủ API</div>
              <p className="opacity-90">
                Hãy chắc chắn backend FastAPI đang chạy ở cổng 8000 (hoặc kiểm
                tra lại biến môi trường <code>VITE_YOUTUBE_API_URL</code>).
              </p>
            </div>
          </div>
        )}

        {!apiOffline && ffmpegMissing && (
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-600 dark:text-amber-400">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <div className="space-y-0.5 leading-relaxed">
              <div className="font-medium">Thiếu FFmpeg trên máy chủ</div>
              <p className="opacity-90">
                Backend cần cài đặt FFmpeg trong PATH để chuyển đổi MP3 và ghép
                video MP4.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Nút tải xuống */}
      <div className="flex flex-col gap-2 border-t pt-4">
        <Button
          type="button"
          onClick={onDownload}
          disabled={!canDownload || isDownloading || ffmpegMissing}
          className="w-full"
        >
          {isDownloading ? (
            <>
              <Spinner className="size-4" />
              <span>Đang xử lý & tải {format.toUpperCase()}...</span>
            </>
          ) : (
            <>
              <Download className="size-4" />
              <span>
                Tải {format.toUpperCase()} ({activeQualityLabel})
              </span>
            </>
          )}
        </Button>


        {isDownloading && (
          <p className="text-center text-[11px] text-muted-foreground">
            Hệ thống đang tải và chuyển đổi định dạng, vui lòng giữ nguyên trang
            này.
          </p>
        )}
      </div>
    </div>
  );
}
