import { type ChangeEvent, type DragEvent, useRef, type ReactNode } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileCheck2,
  FileUp,
  History,
  RefreshCw,
  Trash2,
  Upload,
  WifiOff,
  X,
} from "lucide-react";
import { CONVERTER_API_BASE_URL, formatFileSize } from "@/apis/convert.api";
import { useConverter } from "./converter.context";

export function ConverterFrame({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-5xl flex-col gap-5 p-4 sm:p-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function ConverterHeader({ children }: { children?: ReactNode }) {
  const { state, actions, meta } = useConverter();
  const Icon = meta.icon;

  return (
    <Card>
      <CardHeader className="items-center">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-4" />
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <CardTitle>{meta.title}</CardTitle>
            <CardDescription>{meta.description}</CardDescription>
          </div>
        </div>

        <CardAction>
          <div className="flex items-center gap-1.5">
            {state.isCheckingHealth ? (
              <Badge variant="secondary" title={`API: ${CONVERTER_API_BASE_URL}`}>
                <Spinner data-icon="inline-start" />
                Đang kiểm tra API...
              </Badge>
            ) : state.isApiOffline ? (
              <Badge
                variant="destructive"
                title={`API: ${CONVERTER_API_BASE_URL}`}
              >
                <WifiOff data-icon="inline-start" />
                Mất kết nối API
              </Badge>
            ) : (
              <Badge variant="secondary" title={`API: ${CONVERTER_API_BASE_URL}`}>
                <CheckCircle2 data-icon="inline-start" />
                API sẵn sàng
              </Badge>
            )}

            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              onClick={actions.refetchHealth}
              disabled={state.isRefetchingHealth}
              title="Kiểm tra lại trạng thái máy chủ API"
              aria-label="Kiểm tra lại trạng thái máy chủ API"
            >
              <RefreshCw
                className={cn(state.isRefetchingHealth ? "animate-spin" : null)}
              />
            </Button>
          </div>
        </CardAction>
      </CardHeader>

      {children ? (
        <>
          <Separator />
          <CardContent className="flex flex-wrap items-center gap-2">
            {children}
          </CardContent>
        </>
      ) : null}
    </Card>
  );
}

export function ConverterWorkspace({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("grid grid-cols-1 gap-5 lg:grid-cols-12", className)}>
      {children}
    </div>
  );
}

export function ConverterDropzone({ className }: { className?: string }) {
  const { state, actions, meta } = useConverter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (file) {
      actions.selectFile(file);
    }
    event.target.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!state.isDragging) {
      actions.setIsDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      actions.setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    actions.setIsDragging(false);
    const file = event.dataTransfer.files?.[0] ?? null;
    if (file) {
      actions.selectFile(file);
    }
  };

  return (
    <Card
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "flex flex-col transition-colors lg:col-span-7",
        state.isDragging ? "border-primary ring-2 ring-primary/30" : null,
        className,
      )}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={meta.acceptAttr}
        className="sr-only"
        onChange={handleFileInputChange}
        aria-label={`Chọn tệp ${meta.allowedExtensions.join(", ")}`}
      />

      <CardHeader className="items-center">
        <div className="flex flex-col gap-0.5">
          <CardTitle>Tệp đầu vào</CardTitle>
          <CardDescription>
            Chọn hoặc kéo thả tệp cần xử lý ({meta.allowedExtensions.join(", ")})
          </CardDescription>
        </div>
        <CardAction>
          <div className="flex items-center gap-1">
            {meta.allowedExtensions.map((ext) => (
              <Badge key={ext} variant="outline" className="uppercase">
                {ext.replace(".", "")}
              </Badge>
            ))}
          </div>
        </CardAction>
      </CardHeader>

      <Separator />

      <CardContent className="flex flex-1 flex-col justify-center gap-3">
        {state.selectedFile ? (
          <div className="flex flex-col gap-3 rounded-lg border bg-muted/30 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileCheck2 className="size-5" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate text-sm font-medium text-foreground">
                    {state.selectedFile.name}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="tabular-nums">
                      {formatFileSize(state.selectedFile.size)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      Đầu ra dự kiến
                      <ArrowRight className="size-3" />
                      <Badge variant="secondary" className="uppercase">
                        {meta.outputExtension.replace(".", "")}
                      </Badge>
                    </span>
                  </div>
                </div>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                disabled={state.isConverting}
                onClick={actions.clearFile}
                title="Bỏ chọn tệp"
                aria-label="Bỏ chọn tệp"
              >
                <X />
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={state.isConverting}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload data-icon="inline-start" />
                Chọn tệp khác
              </Button>

              {state.lastResult ? (
                <Badge variant="secondary">
                  <CheckCircle2 data-icon="inline-start" />
                  Đã xuất: {state.lastResult.filename}
                </Badge>
              ) : null}
            </div>
          </div>
        ) : (
          <Empty
            className={cn(
              "min-h-64 cursor-pointer border transition-colors hover:bg-muted/30",
              state.isDragging ? "border-primary bg-primary/5" : null,
            )}
            onClick={() => fileInputRef.current?.click()}
          >
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FileUp />
              </EmptyMedia>
              <EmptyTitle>
                {state.isDragging
                  ? "Thả tệp vào đây để tải lên"
                  : "Kéo thả tệp vào đây hoặc nhấn để chọn"}
              </EmptyTitle>
              <EmptyDescription>
                Hỗ trợ định dạng {meta.allowedExtensions.join(", ")} với dung
                lượng tối đa {meta.maxUploadMb} MB.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={(event) => {
                  event.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                <Upload data-icon="inline-start" />
                Chọn tệp từ máy tính
              </Button>
            </EmptyContent>
          </Empty>
        )}

        {state.fileError ? (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertTitle>Không thể xử lý tệp</AlertTitle>
            <AlertDescription>{state.fileError}</AlertDescription>
          </Alert>
        ) : null}

        {state.isApiOffline ? (
          <Alert variant="destructive">
            <WifiOff />
            <AlertTitle>Không thể kết nối máy chủ API</AlertTitle>
            <AlertDescription>
              Hãy đảm bảo backend FastAPI đang chạy tại{" "}
              <code className="font-mono">{CONVERTER_API_BASE_URL}</code>.
            </AlertDescription>
          </Alert>
        ) : null}
      </CardContent>

      <CardFooter className="justify-between gap-2 py-2 text-xs text-muted-foreground">
        <span>Tối đa {meta.maxUploadMb} MB / tệp</span>
        <span>Tệp tạm tự động xóa ngay sau khi chuyển đổi</span>
      </CardFooter>
    </Card>
  );
}

export function ConverterOptionsCard({
  title = "Tùy chọn chuyển đổi",
  description,
  className,
  children,
}: {
  title?: string;
  description?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Card className={cn("flex flex-col lg:col-span-5", className)}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <Separator />
      {children}
    </Card>
  );
}

export function ConverterOptionsBody({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <CardContent className={cn("flex flex-1 flex-col gap-4", className)}>
      {children}
    </CardContent>
  );
}

export function ConverterOptionsFooter({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <CardFooter className={cn("flex-col items-stretch gap-2", className)}>
      {children}
    </CardFooter>
  );
}

export function ConverterSubmitButton({
  label,
  pendingLabel = "Đang xử lý tệp...",
  disabled = false,
  onClick,
}: {
  label: string;
  pendingLabel?: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  const { state } = useConverter();
  const isDisabled =
    !state.selectedFile || state.isConverting || state.isApiOffline || disabled;

  return (
    <div className="flex flex-col gap-1.5">
      <Button
        type="button"
        variant="default"
        size="default"
        disabled={isDisabled}
        onClick={onClick}
        className="w-full"
      >
        {state.isConverting ? (
          <>
            <Spinner data-icon="inline-start" />
            {pendingLabel}
          </>
        ) : (
          <>
            <Download data-icon="inline-start" />
            {label}
          </>
        )}
      </Button>

      {state.isConverting ? (
        <p className="text-center text-xs text-muted-foreground">
          Hệ thống đang xử lý tài liệu trên máy chủ, vui lòng giữ nguyên trang
          này.
        </p>
      ) : null}
    </div>
  );
}

export function ConverterHistoryCard() {
  const { state, actions } = useConverter();

  if (state.history.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="items-center">
        <div className="flex items-center gap-2">
          <History className="size-4 text-muted-foreground" />
          <div className="flex flex-col gap-0.5">
            <CardTitle>
              Lịch sử chuyển đổi trong phiên ({state.history.length})
            </CardTitle>
            <CardDescription>
              Các tệp đã xử lý được lưu tạm trong phiên để tải lại nhanh mà
              không cần gửi lại lên máy chủ.
            </CardDescription>
          </div>
        </div>
        <CardAction>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={actions.clearHistory}
          >
            <Trash2 data-icon="inline-start" />
            Xóa lịch sử
          </Button>
        </CardAction>
      </CardHeader>

      <Separator />

      <CardContent>
        <div className="flex flex-col divide-y rounded-lg border">
          {state.history.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 p-2.5 text-xs"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="truncate font-medium text-foreground">
                  {item.outputFilename}
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
                  <Badge variant="secondary">{item.kindLabel}</Badge>
                  {item.engineUsed ? (
                    <Badge variant="outline">{item.engineUsed}</Badge>
                  ) : null}
                  {item.ocrUsed ? <Badge variant="outline">OCR</Badge> : null}
                  {item.pageCount !== null ? (
                    <span className="tabular-nums">
                      {item.kind === "excel-to-word"
                        ? `${item.pageCount} sheet`
                        : `${item.pageCount} trang`}
                    </span>
                  ) : null}
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {formatFileSize(item.outputSize)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{item.convertedAt}</span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => actions.redownloadHistoryItem(item)}
                >
                  <Download data-icon="inline-start" />
                  Tải lại
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => actions.removeHistoryItem(item.id)}
                  aria-label={`Xóa ${item.outputFilename} khỏi lịch sử`}
                  title="Xóa mục này"
                >
                  <X />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
