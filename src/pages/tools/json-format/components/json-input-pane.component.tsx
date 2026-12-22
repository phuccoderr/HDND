import {
  type DragEvent,
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
} from "react";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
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
import { Field, FieldLabel } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { AlertCircle, Crosshair, FileInput, Upload } from "lucide-react";
import {
  countLines,
  formatByteSize,
  getUtf8ByteLength,
} from "../json-format.util";
import { useJsonFormatter } from "./json-formatter.context";

export function JsonInputPane() {
  const { state, actions, meta } = useJsonFormatter();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    meta.registerInputElement(textareaRef.current);
    return () => meta.registerInputElement(null);
  }, [meta]);

  const isError = state.result.status === "error";

  const inputMetrics = useMemo(
    () => ({
      lines: countLines(state.rawInput),
      bytes: getUtf8ByteLength(state.rawInput),
    }),
    [state.rawInput],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      actions.formatInputInPlace();
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!state.isDraggingFile) {
      actions.setIsDraggingFile(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      actions.setIsDraggingFile(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    actions.setIsDraggingFile(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void actions.importFile(file);
    }
  };

  return (
    <Card
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "flex h-full min-h-120 flex-col transition-colors",
        state.isDraggingFile ? "border-primary ring-2 ring-primary/30" : null,
      )}
    >
      <CardHeader className="items-center">
        <div className="flex items-center gap-2">
          <FileInput className="size-4 text-muted-foreground" />
          <div className="flex flex-col gap-0.5">
            <CardTitle>JSON đầu vào</CardTitle>
            <CardDescription>
              Dán chuỗi JSON hoặc kéo thả tệp .json vào đây
            </CardDescription>
          </div>
        </div>
        <CardAction>
          <Badge variant="outline" className="tabular-nums">
            {inputMetrics.lines} dòng
          </Badge>
        </CardAction>
      </CardHeader>

      <Separator />

      <CardContent className="relative flex flex-1 flex-col gap-3">
        {state.isDraggingFile ? (
          <div className="pointer-events-none flex items-center justify-center gap-2 rounded-lg border border-dashed border-primary bg-primary/5 px-3 py-2 text-xs font-medium text-primary">
            <Upload className="size-4" />
            <span>Thả tệp .json để mở nội dung</span>
          </div>
        ) : null}

        <Field
          data-invalid={isError || undefined}
          className="flex flex-1 flex-col"
        >
          <FieldLabel htmlFor="json-raw-input" className="sr-only">
            Nội dung JSON đầu vào
          </FieldLabel>
          <Textarea
            id="json-raw-input"
            ref={textareaRef}
            value={state.rawInput}
            onChange={(event) => actions.setRawInput(event.target.value)}
            onKeyDown={handleKeyDown}
            aria-invalid={isError || undefined}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            placeholder={'{\n  "example": "Dán dữ liệu JSON tại đây..."\n}'}
            className={cn(
              "field-sizing-fixed min-h-96 flex-1 resize-none font-mono text-xs leading-6",
              state.wordWrap
                ? "whitespace-pre-wrap break-all"
                : "whitespace-pre overflow-x-auto",
            )}
          />
        </Field>

        {state.result.status === "error" ? (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertTitle>
              Lỗi cú pháp JSON
              {state.result.error.line !== null &&
              state.result.error.column !== null
                ? ` (Dòng ${state.result.error.line}, Cột ${state.result.error.column})`
                : ""}
            </AlertTitle>
            <AlertDescription>
              <code className="font-mono text-xs">
                {state.result.error.message}
              </code>
            </AlertDescription>
            {state.result.error.position !== null ? (
              <AlertAction>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={actions.focusErrorPosition}
                >
                  <Crosshair data-icon="inline-start" />
                  Tới lỗi
                </Button>
              </AlertAction>
            ) : null}
          </Alert>
        ) : null}
      </CardContent>

      <CardFooter className="justify-between gap-2 py-2 text-xs text-muted-foreground">
        <span className="tabular-nums">
          Kích thước: {formatByteSize(inputMetrics.bytes)}
        </span>
        <span className="hidden items-center gap-1 sm:inline-flex">
          Nhấn{" "}
          <kbd className="rounded border bg-background px-1.5 py-0.5 font-mono text-[10px] text-foreground">
            Ctrl Enter
          </kbd>{" "}
          để định dạng nhanh
        </span>
      </CardFooter>
    </Card>
  );
}
