import { useCallback, useMemo, useState, type ReactNode } from "react";
import { saveAs } from "file-saver";
import { toast } from "sonner";
import type { LucideIcon } from "lucide-react";
import {
  DEFAULT_MAX_UPLOAD_MB,
  formatFileSize,
  useConverterHealthQuery,
  type ConversionOutput,
  type ConverterKind,
} from "@/apis/convert.api";
import {
  useConverterHistoryStore,
  type ConverterHistoryItem,
} from "@/stores/converter-history.store";
import {
  ConverterContext,
  type ConverterActions,
  type ConverterContextValue,
  type ConverterMeta,
  type ConverterState,
} from "./converter.context";

export function ConverterProvider({
  value,
  children,
}: {
  value: ConverterContextValue;
  children: ReactNode;
}) {
  return <ConverterContext value={value}>{children}</ConverterContext>;
}

export interface LocalConverterProviderProps {
  kind: ConverterKind;
  kindLabel: string;
  title: string;
  description: string;
  acceptAttr: string;
  allowedExtensions: readonly string[];
  outputExtension: string;
  icon: LucideIcon;
  children: ReactNode;
}

export function LocalConverterProvider({
  kind,
  kindLabel,
  title,
  description,
  acceptAttr,
  allowedExtensions,
  outputExtension,
  icon,
  children,
}: LocalConverterProviderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [lastResult, setLastResult] = useState<ConversionOutput | null>(null);

  const history = useConverterHistoryStore((store) => store.items);
  const addHistoryItem = useConverterHistoryStore((store) => store.addItem);
  const removeHistoryItem = useConverterHistoryStore(
    (store) => store.removeItem,
  );
  const clearHistory = useConverterHistoryStore((store) => store.clearAll);

  const {
    data: health,
    isLoading: isCheckingHealth,
    isFetching: isRefetchingHealth,
    isError: isHealthError,
    refetch,
  } = useConverterHealthQuery();

  const maxUploadMb =
    health?.converters?.max_upload_mb ?? DEFAULT_MAX_UPLOAD_MB;
  const maxUploadBytes = maxUploadMb * 1024 * 1024;
  const isApiOffline = !isCheckingHealth && isHealthError;

  const selectFile = useCallback(
    (file: File | null) => {
      if (!file) {
        setSelectedFile(null);
        setFileError(null);
        setLastResult(null);
        return;
      }

      const lowerName = file.name.toLowerCase();
      const matchesExt = allowedExtensions.some((ext) =>
        lowerName.endsWith(ext.toLowerCase()),
      );
      if (!matchesExt) {
        setFileError(
          `Định dạng tệp không hợp lệ. Chỉ chấp nhận: ${allowedExtensions.join(", ")}.`,
        );
        return;
      }

      if (file.size === 0) {
        setFileError("Tệp đã chọn đang trống (0 byte).");
        return;
      }

      if (file.size > maxUploadBytes) {
        setFileError(
          `Dung lượng tệp (${formatFileSize(file.size)}) vượt quá giới hạn tối đa ${maxUploadMb} MB.`,
        );
        return;
      }

      setFileError(null);
      setSelectedFile(file);
      setLastResult(null);
    },
    [allowedExtensions, maxUploadBytes, maxUploadMb],
  );

  const clearFile = useCallback(() => {
    setSelectedFile(null);
    setFileError(null);
    setLastResult(null);
  }, []);

  const refetchHealth = useCallback(() => {
    void refetch();
  }, [refetch]);

  const runConversion = useCallback(
    async (execute: (file: File) => Promise<ConversionOutput>) => {
      if (!selectedFile) {
        setFileError("Vui lòng chọn tệp trước khi bắt đầu.");
        return;
      }

      setFileError(null);
      setIsConverting(true);
      try {
        const output = await execute(selectedFile);
        setLastResult(output);

        addHistoryItem({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          kind,
          kindLabel,
          sourceFilename: selectedFile.name,
          outputFilename: output.filename,
          outputSize: output.size,
          engineUsed: output.engineUsed,
          pageCount: output.pageCount,
          ocrUsed: output.ocrUsed,
          blob: output.blob,
          convertedAt: new Date().toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        });

        const metaParts = [formatFileSize(output.size)];
        if (output.pageCount !== null) {
          metaParts.push(
            kind === "excel-to-word"
              ? `${output.pageCount} sheet`
              : `${output.pageCount} trang`,
          );
        }
        if (output.ocrUsed) {
          metaParts.push("OCR");
        }

        toast.success("Xử lý tệp thành công", {
          description: `${output.filename} (${metaParts.join(" · ")})`,
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Chuyển đổi tệp thất bại.";
        setFileError(message);
        toast.error("Xử lý tệp thất bại", { description: message });
      } finally {
        setIsConverting(false);
      }
    },
    [selectedFile, addHistoryItem, kind, kindLabel],
  );

  const redownloadHistoryItem = useCallback((item: ConverterHistoryItem) => {
    saveAs(item.blob, item.outputFilename);
    toast.success("Đã tải lại tệp", { description: item.outputFilename });
  }, []);

  const state = useMemo<ConverterState>(
    () => ({
      selectedFile,
      fileError,
      isDragging,
      isConverting,
      lastResult,
      health,
      isCheckingHealth,
      isRefetchingHealth,
      isApiOffline,
      history,
    }),
    [
      selectedFile,
      fileError,
      isDragging,
      isConverting,
      lastResult,
      health,
      isCheckingHealth,
      isRefetchingHealth,
      isApiOffline,
      history,
    ],
  );

  const actions = useMemo<ConverterActions>(
    () => ({
      selectFile,
      clearFile,
      setIsDragging,
      refetchHealth,
      runConversion,
      redownloadHistoryItem,
      removeHistoryItem,
      clearHistory,
    }),
    [
      selectFile,
      clearFile,
      refetchHealth,
      runConversion,
      redownloadHistoryItem,
      removeHistoryItem,
      clearHistory,
    ],
  );

  const meta = useMemo<ConverterMeta>(
    () => ({
      kind,
      kindLabel,
      title,
      description,
      acceptAttr,
      allowedExtensions,
      outputExtension,
      maxUploadMb,
      icon,
    }),
    [
      kind,
      kindLabel,
      title,
      description,
      acceptAttr,
      allowedExtensions,
      outputExtension,
      maxUploadMb,
      icon,
    ],
  );

  const contextValue = useMemo<ConverterContextValue>(
    () => ({ state, actions, meta }),
    [state, actions, meta],
  );

  return <ConverterContext value={contextValue}>{children}</ConverterContext>;
}
