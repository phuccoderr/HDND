import { type ClipboardEvent, type FormEvent, useState } from "react";
import { toast } from "sonner";
import {
  useYouTubeDownloadMutation,
  useYouTubeHealthQuery,
  useYouTubeInfoMutation,
  validateYouTubeUrl,
  YOUTUBE_API_BASE_URL,
  type AudioQuality,
  type DownloadFormat,
  type DownloadRequestPayload,
  type VideoInfoResponse,
  type VideoQuality,
} from "@/apis/youtube.api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import {
  CirclePlay,
  ClipboardPaste,
  Download,
  Film,
  History,
  Link2,
  Music,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { DownloadOptions } from "./components/download-options.component";
import { VideoPreview } from "./components/video-preview.component";
import { Label } from "@/components/ui/label";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

interface DownloadHistoryItem {
  id: string;
  filename: string;
  title: string;
  thumbnail: string | null;
  url: string;
  format: DownloadFormat;
  audioQuality: AudioQuality;
  videoQuality: VideoQuality;
  size: number;
  downloadedAt: string;
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / 1024 ** index;
  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
}

export default function YouTubeDownloaderPage() {
  const [urlInput, setUrlInput] = useState("");
  const [urlError, setUrlError] = useState<string | null>(null);
  const [videoInfo, setVideoInfo] = useState<VideoInfoResponse | null>(null);

  const [format, setFormat] = useState<DownloadFormat>("mp3");
  const [audioQuality, setAudioQuality] = useState<AudioQuality>("192");
  const [videoQuality, setVideoQuality] = useState<VideoQuality>("720p");
  const [history, setHistory] = useState<DownloadHistoryItem[]>([]);

  const {
    data: health,
    isLoading: isCheckingHealth,
    isFetching: isRefetchingHealth,
    isError: isHealthError,
    refetch: refetchHealth,
  } = useYouTubeHealthQuery();

  const infoMutation = useYouTubeInfoMutation();
  const downloadMutation = useYouTubeDownloadMutation();

  const fetchInfoForUrl = async (rawUrl: string) => {
    const validation = validateYouTubeUrl(rawUrl);
    if (!validation.valid) {
      setUrlError(validation.error);
      return;
    }

    setUrlError(null);
    try {
      const info = await infoMutation.mutateAsync(validation.url);
      setVideoInfo(info);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Không thể lấy thông tin video.";
      toast.error("Lấy thông tin video thất bại", { description: message });
    }
  };

  const handleSubmitInfo = async (e: FormEvent) => {
    e.preventDefault();
    await fetchInfoForUrl(urlInput);
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        toast.info("Bộ nhớ tạm đang trống.");
        return;
      }
      setUrlInput(text.trim());
      setUrlError(null);
      const validation = validateYouTubeUrl(text);
      if (validation.valid) {
        await fetchInfoForUrl(validation.url);
      }
    } catch {
      toast.error("Không thể đọc bộ nhớ tạm", {
        description: "Vui lòng nhấn Ctrl+V trực tiếp vào ô nhập liên kết.",
      });
    }
  };

  const handleInputPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text");
    const validation = validateYouTubeUrl(pasted);
    if (validation.valid && !infoMutation.isPending) {
      setUrlError(null);
      void fetchInfoForUrl(validation.url);
    }
  };

  const handleClearInput = () => {
    setUrlInput("");
    setUrlError(null);
    setVideoInfo(null);
  };

  const executeDownload = async (
    payload: DownloadRequestPayload,
    meta?: { title?: string; thumbnail?: string | null },
  ) => {
    try {
      const result = await downloadMutation.mutateAsync({
        payload,
        fallbackTitle: meta?.title,
      });

      toast.success("Tải tệp thành công", {
        description: `${result.filename} (${formatBytes(result.size)})`,
      });

      setHistory((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          filename: result.filename,
          title: meta?.title || result.filename,
          thumbnail: meta?.thumbnail ?? null,
          url: payload.url,
          format: payload.format,
          audioQuality: payload.audio_quality,
          videoQuality: payload.video_quality,
          size: result.size,
          downloadedAt: new Date().toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        ...prev.slice(0, 9),
      ]);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Tải tệp từ YouTube thất bại.";
      toast.error("Tải xuống thất bại", { description: message });
    }
  };

  const handleDownload = async () => {
    const targetUrl = urlInput.trim() || videoInfo?.webpage_url || "";
    const validation = validateYouTubeUrl(targetUrl);
    if (!validation.valid) {
      setUrlError(validation.error);
      toast.error("Liên kết không hợp lệ", { description: validation.error });
      return;
    }

    setUrlError(null);
    const matchesCurrentVideo =
      videoInfo &&
      (videoInfo.webpage_url === validation.url ||
        (videoInfo.id && validation.url.includes(videoInfo.id)));

    await executeDownload(
      {
        url: validation.url,
        format,
        audio_quality: audioQuality,
        video_quality: videoQuality,
      },
      matchesCurrentVideo
        ? { title: videoInfo.title, thumbnail: videoInfo.thumbnail }
        : undefined,
    );
  };


  const apiOffline = !isCheckingHealth && isHealthError;
  const ffmpegMissing = !apiOffline && health?.ffmpeg_available === false;
  const hasCandidateUrl = Boolean(urlInput.trim() || videoInfo?.webpage_url);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 p-4 sm:p-6">
      {/* Header + Trạng thái backend */}
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-500">
              <CirclePlay className="size-5" />
            </div>
            <div>
              <Label variant="title" >
                Tải nhạc & video YouTube
              </Label>
              <Label className="text-muted-foreground">
                Lấy thông tin và tải tệp âm thanh (MP3) hoặc video (MP4) chất
                lượng cao từ YouTube.
              </Label>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium",
                isCheckingHealth
                  ? "border-border bg-muted/50 text-muted-foreground"
                  : apiOffline
                    ? "border-destructive/30 bg-destructive/10 text-destructive"
                    : ffmpegMissing
                      ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                      : "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
              )}
              title={`API: ${YOUTUBE_API_BASE_URL}`}
            >
              <Label
                className={cn(
                  "size-2 rounded-full",
                  isCheckingHealth
                    ? "animate-pulse bg-muted-foreground"
                    : apiOffline
                      ? "bg-destructive"
                      : ffmpegMissing
                        ? "bg-amber-500"
                        : "bg-emerald-500",
                )}
              />
              <Label>
                {isCheckingHealth
                  ? "Đang kiểm tra API..."
                  : apiOffline
                    ? "Mất kết nối API"
                    : ffmpegMissing
                      ? "API online · Thiếu FFmpeg"
                      : "API sẵn sàng · FFmpeg OK"}
              </Label>
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              onClick={() => refetchHealth()}
              disabled={isRefetchingHealth}
              title="Kiểm tra lại trạng thái máy chủ API"
              aria-label="Kiểm tra lại trạng thái máy chủ API"
            >
              <RefreshCw
                className={cn("size-3.5", isRefetchingHealth && "animate-spin")}
              />
            </Button>
          </div>
        </div>

        {/* Form nhập URL */}
        <form onSubmit={handleSubmitInfo} className="flex flex-col gap-2 pt-1">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <InputGroup>
                <InputGroupAddon>
                  <Link2 />
                </InputGroupAddon>
                <InputGroupInput
                  type="url"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (urlError) setUrlError(null);
                  }}
                  onPaste={handleInputPaste}
                  placeholder="Dán đường dẫn YouTube (vd: https://www.youtube.com/watch?v=...)"
                  aria-invalid={Boolean(urlError)}
                />
              </InputGroup>

              <div className="absolute top-1/2 right-1.5 flex -translate-y-1/2 items-center gap-1">
                {urlInput ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={handleClearInput}
                    title="Xóa đường dẫn"
                    aria-label="Xóa đường dẫn"
                  >
                    <X className="size-3.5" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={handlePasteFromClipboard}
                    className="text-muted-foreground"
                  >
                    <ClipboardPaste className="size-3" />
                    <span>Dán</span>
                  </Button>
                )}
              </div>
            </div>

            <Button
              type="submit"
              variant="secondary"
              disabled={!urlInput.trim() || infoMutation.isPending}
              className="sm:min-w-36"
            >
              {infoMutation.isPending ? (
                <>
                  <Spinner className="size-3.5" />
                  <Label>Đang lấy tin...</Label>
                </>
              ) : (
                <>
                  <Search className="size-3.5" />
                  <Label>Kiểm tra video</Label>
                </>
              )}
            </Button>
          </div>

          {urlError && (
            <p className="text-xs text-destructive" role="alert">
              {urlError}
            </p>
          )}
        </form>
      </div>

      {/* Khu vực chính: Xem trước + Tùy chọn tải */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <VideoPreview
            videoInfo={videoInfo}
            isLoading={infoMutation.isPending}
          />
        </div>
        <div className="lg:col-span-5">
          <DownloadOptions
            format={format}
            onFormatChange={setFormat}
            audioQuality={audioQuality}
            onAudioQualityChange={setAudioQuality}
            videoQuality={videoQuality}
            onVideoQualityChange={setVideoQuality}
            onDownload={handleDownload}
            isDownloading={downloadMutation.isPending}
            canDownload={hasCandidateUrl}
            ffmpegMissing={ffmpegMissing}
            apiOffline={apiOffline}
          />
        </div>
      </div>

      {/* Lịch sử tải gần đây trong phiên */}
      {history.length > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <History className="size-4 text-muted-foreground" />
              <span>Đã tải gần đây ({history.length})</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setHistory([])}
              className="text-muted-foreground"
            >
              <Trash2 className="size-3" />
              <span>Xóa danh sách</span>
            </Button>
          </div>

          <div className="divide-y rounded-lg border">
            {history.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 p-2.5 text-xs"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {item.thumbnail ? (
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="h-10 w-16 shrink-0 rounded object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-16 shrink-0 items-center justify-center rounded bg-muted text-muted-foreground">
                      {item.format === "mp3" ? (
                        <Music className="size-4" />
                      ) : (
                        <Film className="size-4" />
                      )}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium text-foreground">
                      {item.filename}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Badge variant="secondary" className="uppercase">
                        {item.format} ·{" "}
                        {item.format === "mp3"
                          ? `${item.audioQuality} kbps`
                          : item.videoQuality}
                      </Badge>
                      <span>{formatBytes(item.size)}</span>
                      <span>•</span>
                      <span>{item.downloadedAt}</span>
                    </div>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  disabled={downloadMutation.isPending}
                  onClick={() =>
                    executeDownload(
                      {
                        url: item.url,
                        format: item.format,
                        audio_quality: item.audioQuality,
                        video_quality: item.videoQuality,
                      },
                      { title: item.title, thumbnail: item.thumbnail },
                    )
                  }
                >
                  <Download className="size-3" />
                  <span>Tải lại</span>
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
