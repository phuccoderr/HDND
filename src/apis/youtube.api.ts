import { useMutation, useQuery } from "@tanstack/react-query";
import { saveAs } from "file-saver";

export const YOUTUBE_API_BASE_URL = (
  import.meta.env.VITE_YOUTUBE_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export type DownloadFormat = "mp3" | "mp4";
export type AudioQuality = "128" | "192" | "320";
export type VideoQuality = "360p" | "480p" | "720p";

export interface YouTubeHealthResponse {
  status: string;
  ffmpeg_available: boolean;
}

export interface VideoInfoResponse {
  id: string;
  title: string;
  uploader: string | null;
  duration: number | null;
  thumbnail: string | null;
  webpage_url: string;
}

export interface DownloadRequestPayload {
  url: string;
  format: DownloadFormat;
  audio_quality: AudioQuality;
  video_quality: VideoQuality;
}

export interface DownloadResult {
  filename: string;
  size: number;
  mediaType: string;
}

const ALLOWED_YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "youtu.be",
  "music.youtube.com",
]);

export function validateYouTubeUrl(
  rawUrl: string,
): { valid: true; url: string } | { valid: false; error: string } {
  const cleaned = rawUrl.trim();
  if (!cleaned) {
    return { valid: false, error: "Vui lòng nhập đường dẫn video YouTube." };
  }

  let parsed: URL;
  try {
    parsed = new URL(cleaned);
  } catch {
    return {
      valid: false,
      error: "URL phải bắt đầu bằng http:// hoặc https://",
    };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      valid: false,
      error: "URL phải bắt đầu bằng http:// hoặc https://",
    };
  }

  let hostname = parsed.hostname.toLowerCase();
  if (hostname.startsWith("www.")) {
    hostname = hostname.slice(4);
  } else if (hostname.startsWith("m.")) {
    hostname = hostname.slice(2);
  }

  if (!ALLOWED_YOUTUBE_HOSTS.has(hostname)) {
    return {
      valid: false,
      error:
        "Chỉ hỗ trợ liên kết từ YouTube (youtube.com, youtu.be, music.youtube.com)",
    };
  }

  return { valid: true, url: cleaned };
}

function sanitizeFilename(name: string, fallback = "download"): string {
  const withoutControls = Array.from(name, (ch) =>
    ch.charCodeAt(0) < 32 ? "_" : ch,
  ).join("");
  const cleaned = withoutControls
    .replace(/[<>:"/\\|?*]/g, "_")
    .replace(/\s+/g, " ")
    .replace(/^[ .]+|[ .]+$/g, "");
  if (!cleaned) return fallback;
  return cleaned.slice(0, 120);
}

function extractFilenameFromHeader(headerValue: string | null): string | null {
  if (!headerValue) return null;

  const utf8Match = headerValue.match(/filename\*=UTF-8''([^;\n]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim());
    } catch {
      // Fallback to ascii filename
    }
  }

  const asciiMatch = headerValue.match(/filename="([^"]+)"/i);
  if (asciiMatch?.[1]) {
    return asciiMatch[1].trim();
  }

  return null;
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json();
    if (typeof data?.detail === "string") {
      return data.detail;
    }
    if (Array.isArray(data?.detail) && data.detail.length > 0) {
      const firstMsg = data.detail[0]?.msg;
      if (typeof firstMsg === "string") return firstMsg;
    }
  } catch {
    // Ignore non-JSON error responses
  }
  return `Yêu cầu thất bại (HTTP ${response.status}).`;
}

export async function fetchYouTubeHealth(): Promise<YouTubeHealthResponse> {
  const response = await fetch(`${YOUTUBE_API_BASE_URL}/health`, {
    method: "GET",
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as YouTubeHealthResponse;
}

export async function fetchVideoInfo(url: string): Promise<VideoInfoResponse> {
  const params = new URLSearchParams({ url });
  const response = await fetch(
    `${YOUTUBE_API_BASE_URL}/api/v1/info?${params.toString()}`,
    { method: "GET" },
  );
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as VideoInfoResponse;
}

export function buildDirectDownloadUrl(
  payload: DownloadRequestPayload,
): string {
  const params = new URLSearchParams({
    url: payload.url,
    format: payload.format,
    audio_quality: payload.audio_quality,
    video_quality: payload.video_quality,
  });
  return `${YOUTUBE_API_BASE_URL}/api/v1/download?${params.toString()}`;
}

export async function downloadYouTubeMedia(
  payload: DownloadRequestPayload,
  fallbackTitle?: string,
): Promise<DownloadResult> {
  const response = await fetch(`${YOUTUBE_API_BASE_URL}/api/v1/download`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  const blob = await response.blob();
  const headerFilename = extractFilenameFromHeader(
    response.headers.get("content-disposition"),
  );
  const safeFallback = `${sanitizeFilename(fallbackTitle || "youtube-media")}.${payload.format}`;
  const filename = headerFilename || safeFallback;

  saveAs(blob, filename);

  return {
    filename,
    size: blob.size,
    mediaType:
      response.headers.get("content-type") ||
      (payload.format === "mp3" ? "audio/mpeg" : "video/mp4"),
  };
}

export const youtubeQueryKeys = {
  health: ["youtube", "health"] as const,
};

export const useYouTubeHealthQuery = () => {
  return useQuery({
    queryKey: youtubeQueryKeys.health,
    queryFn: fetchYouTubeHealth,
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 30_000,
  });
};

export const useYouTubeInfoMutation = () => {
  return useMutation({
    mutationFn: (url: string) => fetchVideoInfo(url),
  });
};

export const useYouTubeDownloadMutation = () => {
  return useMutation({
    mutationFn: ({
      payload,
      fallbackTitle,
    }: {
      payload: DownloadRequestPayload;
      fallbackTitle?: string;
    }) => downloadYouTubeMedia(payload, fallbackTitle),
  });
};
