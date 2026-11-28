import { useEffect, useRef, useState } from "react";
import { renderAsync } from "docx-preview";
import { Loader2, AlertCircle, FileCheck2 } from "lucide-react";

interface KhttsPreviewProps {
  blob: Blob | null;
  isLoading: boolean;
}

export function KhttsPreview({ blob, isLoading }: KhttsPreviewProps) {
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
        // Xóa nội dung xem trước cũ trước khi render mới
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
            err instanceof Error
              ? err.message
              : "Không thể hiển thị xem trước tài liệu Word",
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
    <div className="relative w-full rounded-xl border bg-muted/30 p-2 sm:p-6 overflow-hidden min-h-[600px] flex flex-col items-center">
      {/* Header trạng thái xem trước */}
      <div className="w-full max-w-[850px] mb-4 flex items-center justify-between text-xs text-muted-foreground px-1">
        <div className="flex items-center gap-1.5 font-medium">
          <FileCheck2 className="h-4 w-4 text-emerald-600" />
          <span>Bản xem trước trực tiếp tài liệu Word (chuẩn 100% mẫu A4)</span>
        </div>
        <span>Times New Roman • Khổ A4</span>
      </div>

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

      {/* Vùng hiển thị tài liệu Word render từ Blob qua thư viện docx-preview */}
      <div
        ref={containerRef}
        className="docx-viewer-wrapper w-full max-w-[850px] bg-white text-black shadow-lg rounded-sm border p-4 sm:p-12 min-h-[842px] overflow-x-auto [&_.docx-preview-content]:w-full [&_table]:border-collapse [&_table]:w-full [&_p]:my-1.5"
      />
    </div>
  );
}
