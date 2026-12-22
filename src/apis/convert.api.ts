import { useMutation, useQuery } from "@tanstack/react-query";
import { saveAs } from "file-saver";

export const CONVERTER_API_BASE_URL = (
  import.meta.env.VITE_BACKEND_API_URL ||
  import.meta.env.VITE_YOUTUBE_API_URL ||
  "http://localhost:8000"
).replace(/\/+$/, "");

export const DEFAULT_MAX_UPLOAD_MB = 25;

export type ConverterKind =
  | "word-to-pdf"
  | "pdf-to-word"
  | "excel-to-word"
  | "translate-pdf";

export type OcrMode = "auto" | "off" | "force";
export type PageOrientation = "auto" | "portrait" | "landscape";
export type TranslationEngine = "auto" | "google" | "gemini";
export type PdfTranslateLayout = "preserve" | "clean";

export interface ConverterCapabilities {
  max_upload_mb: number;
  word_to_pdf: {
    available: boolean;
    engine: "libreoffice" | "word_com" | null;
    libreoffice_available: boolean;
    word_com_available: boolean;
  };
  pdf_to_word: {
    available: boolean;
    ocr_available: boolean;
  };
  excel_to_word: {
    available: boolean;
  };
  translate_pdf: {
    available: boolean;
    gemini_configured: boolean;
    google_available: boolean;
    unicode_font_available: boolean;
  };
}

export interface ConverterHealthResponse {
  status: string;
  ffmpeg_available?: boolean;
  converters?: ConverterCapabilities;
}

export interface ConversionOutput {
  blob: Blob;
  filename: string;
  size: number;
  mediaType: string;
  engineUsed: string | null;
  pageCount: number | null;
  ocrUsed: boolean;
}

export interface PdfToWordPayload {
  file: File;
  ocrMode: OcrMode;
  ocrLang: string;
  startPage?: number;
  endPage?: number;
}

export interface ExcelToWordPayload {
  file: File;
  orientation: PageOrientation;
  includeSheetTitles: boolean;
  preserveMergedCells: boolean;
  repeatHeaderRow: boolean;
}

export interface TranslatePdfPayload {
  file: File;
  sourceLang: string;
  targetLang: string;
  engine: TranslationEngine;
  layoutMode: PdfTranslateLayout;
  startPage?: number;
  endPage?: number;
}

export const TRANSLATE_LANGUAGES: ReadonlyArray<{
  code: string;
  label: string;
}> = [
  { code: "vi", label: "Tiếng Việt" },
  { code: "en", label: "Tiếng Anh (English)" },
  { code: "zh-CN", label: "Tiếng Trung giản thể" },
  { code: "zh-TW", label: "Tiếng Trung phồn thể" },
  { code: "ja", label: "Tiếng Nhật (日本語)" },
  { code: "ko", label: "Tiếng Hàn (한국어)" },
  { code: "fr", label: "Tiếng Pháp (Français)" },
  { code: "de", label: "Tiếng Đức (Deutsch)" },
  { code: "es", label: "Tiếng Tây Ban Nha" },
  { code: "ru", label: "Tiếng Nga (Русский)" },
  { code: "th", label: "Tiếng Thái (ไทย)" },
];

export const OCR_LANGUAGES: ReadonlyArray<{ code: string; label: string }> = [
  { code: "vie+eng", label: "Tiếng Việt + Tiếng Anh (khuyên dùng)" },
  { code: "vie", label: "Chỉ Tiếng Việt" },
  { code: "eng", label: "Chỉ Tiếng Anh" },
];

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / 1024 ** index;
  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
}

function extractFilenameFromHeader(headerValue: string | null): string | null {
  if (!headerValue) return null;

  const utf8Match = headerValue.match(/filename\*=UTF-8''([^;\n]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim());
    } catch {
      // Fallback to ASCII filename
    }
  }

  const asciiMatch = headerValue.match(/filename="([^"]+)"/i);
  if (asciiMatch?.[1]) {
    return asciiMatch[1].trim();
  }

  return null;
}

function replaceExtension(filename: string, nextExt: string): string {
  const dotIdx = filename.lastIndexOf(".");
  const base = dotIdx > 0 ? filename.slice(0, dotIdx) : filename;
  return `${base}${nextExt}`;
}

async function parseApiError(response: Response): Promise<string> {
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
  return `Yêu cầu chuyển đổi thất bại (HTTP ${response.status}).`;
}

async function postMultipartAndDownload(
  endpoint: string,
  formData: FormData,
  fallbackFilename: string,
): Promise<ConversionOutput> {
  const response = await fetch(`${CONVERTER_API_BASE_URL}${endpoint}`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  const blob = await response.blob();
  const filename =
    extractFilenameFromHeader(response.headers.get("content-disposition")) ||
    fallbackFilename;

  const rawPageCount = response.headers.get("x-page-count");
  const parsedPages = rawPageCount ? Number.parseInt(rawPageCount, 10) : NaN;

  saveAs(blob, filename);

  return {
    blob,
    filename,
    size: blob.size,
    mediaType: response.headers.get("content-type") || blob.type,
    engineUsed: response.headers.get("x-converter-engine"),
    pageCount: Number.isNaN(parsedPages) ? null : parsedPages,
    ocrUsed: response.headers.get("x-ocr-used") === "true",
  };
}

export async function fetchConverterHealth(): Promise<ConverterHealthResponse> {
  const response = await fetch(`${CONVERTER_API_BASE_URL}/health`, {
    method: "GET",
  });
  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }
  return (await response.json()) as ConverterHealthResponse;
}

export async function convertWordToPdf(file: File): Promise<ConversionOutput> {
  const formData = new FormData();
  formData.append("file", file);
  return postMultipartAndDownload(
    "/api/v1/convert/word-to-pdf",
    formData,
    replaceExtension(file.name, ".pdf"),
  );
}

export async function convertPdfToWord(
  payload: PdfToWordPayload,
): Promise<ConversionOutput> {
  const formData = new FormData();
  formData.append("file", payload.file);
  formData.append("ocr_mode", payload.ocrMode);
  formData.append("ocr_lang", payload.ocrLang);
  if (payload.startPage !== undefined) {
    formData.append("start_page", String(payload.startPage));
  }
  if (payload.endPage !== undefined) {
    formData.append("end_page", String(payload.endPage));
  }

  return postMultipartAndDownload(
    "/api/v1/convert/pdf-to-word",
    formData,
    replaceExtension(payload.file.name, ".docx"),
  );
}

export async function convertExcelToWord(
  payload: ExcelToWordPayload,
): Promise<ConversionOutput> {
  const formData = new FormData();
  formData.append("file", payload.file);
  formData.append("orientation", payload.orientation);
  formData.append("include_sheet_titles", String(payload.includeSheetTitles));
  formData.append(
    "preserve_merged_cells",
    String(payload.preserveMergedCells),
  );
  formData.append("repeat_header_row", String(payload.repeatHeaderRow));

  return postMultipartAndDownload(
    "/api/v1/convert/excel-to-word",
    formData,
    replaceExtension(payload.file.name, ".docx"),
  );
}

export async function translatePdfDocument(
  payload: TranslatePdfPayload,
): Promise<ConversionOutput> {
  const formData = new FormData();
  formData.append("file", payload.file);
  formData.append("source_lang", payload.sourceLang);
  formData.append("target_lang", payload.targetLang);
  formData.append("engine", payload.engine);
  formData.append("layout_mode", payload.layoutMode);
  if (payload.startPage !== undefined) {
    formData.append("start_page", String(payload.startPage));
  }
  if (payload.endPage !== undefined) {
    formData.append("end_page", String(payload.endPage));
  }

  return postMultipartAndDownload(
    "/api/v1/convert/translate-pdf",
    formData,
    replaceExtension(payload.file.name, `_${payload.targetLang}.pdf`),
  );
}

export const converterQueryKeys = {
  health: ["converter", "health"] as const,
};

export function useConverterHealthQuery() {
  return useQuery({
    queryKey: converterQueryKeys.health,
    queryFn: fetchConverterHealth,
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 30_000,
  });
}

export function useWordToPdfMutation() {
  return useMutation({
    mutationFn: (file: File) => convertWordToPdf(file),
  });
}

export function usePdfToWordMutation() {
  return useMutation({
    mutationFn: (payload: PdfToWordPayload) => convertPdfToWord(payload),
  });
}

export function useExcelToWordMutation() {
  return useMutation({
    mutationFn: (payload: ExcelToWordPayload) => convertExcelToWord(payload),
  });
}

export function useTranslatePdfMutation() {
  return useMutation({
    mutationFn: (payload: TranslatePdfPayload) => translatePdfDocument(payload),
  });
}
