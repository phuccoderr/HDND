import { useEffect, useRef, useState } from "react";
import { renderAsync } from "docx-preview";
import { Loader2, AlertCircle } from "lucide-react";

interface LichKhttsPreviewProps {
  blob: Blob | null;
  isLoading: boolean;
}

export function LichKhttsPreview({ blob, isLoading }: LichKhttsPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState<boolean>(false);

  useEffect(() => {
    let isCancelled = false;

    async function doRender() {
      if (!blob || !containerRef.current) return;

      setIsRendering(true);
      setRenderError(null);

      try {
        // Xóa nội dung preview cũ
        containerRef.current.innerHTML = "";

        await renderAsync(blob, containerRef.current, undefined, {
          className: "docx-preview-content",
          inWrapper: false,
          ignoreWidth: false,
          ignoreHeight: false,
          ignoreFonts: false,
          breakPages: true,
          renderHeaders: true,
          renderFooters: true,
          renderFootnotes: true,
          renderEndnotes: true,
          useBase64URL: true,
        });

        if (isCancelled) return;
      } catch (err: unknown) {
        if (!isCancelled) {
          console.error("Error rendering docx preview:", err);
          setRenderError(
            err instanceof Error ? err.message : "Không thể hiển thị xem trước tài liệu",
          );
        }
      } finally {
        if (!isCancelled) {
          setIsRendering(false);
        }
      }
    }

    doRender();

    return () => {
      isCancelled = true;
    };
  }, [blob]);

  const showLoading = isLoading || isRendering;

  return (
    <div className="relative w-full rounded-xl border bg-muted/30 p-2 sm:p-6 overflow-hidden min-h-[500px] flex flex-col items-center">
      {showLoading && (
        <div className="absolute inset-0 bg-background/70 backdrop-blur-xs z-20 flex flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="text-sm font-medium text-muted-foreground">
            Đang kết xuất bản xem trước tài liệu Word...
          </span>
        </div>
      )}

      {renderError && (
        <div className="p-4 my-auto flex items-center gap-2 text-destructive bg-destructive/10 rounded-lg text-sm">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>Lỗi xem trước: {renderError}</span>
        </div>
      )}

      {/* Khung chứa trang tài liệu docx chuẩn */}
      <div
        ref={containerRef}
        className="docx-viewer-wrapper w-full max-w-[850px] bg-white text-black shadow-lg rounded-sm border p-4 sm:p-10 min-h-[842px] overflow-x-auto [&_.docx-preview-content]:w-full [&_table]:border-collapse [&_table]:w-full [&_td]:border [&_td]:border-black [&_td]:p-1 [&_p]:my-1"
      />
    </div>
  );
}
