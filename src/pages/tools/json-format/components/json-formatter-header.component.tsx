import { type ChangeEvent, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  AlertCircle,
  Braces,
  CheckCircle2,
  ClipboardPaste,
  Code2,
  FileJson,
  Minimize2,
  Quote,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import type { IndentOption } from "../json-format.util";
import { useJsonFormatter } from "./json-formatter.context";

const INDENT_OPTIONS: ReadonlyArray<{ value: IndentOption; label: string }> = [
  { value: "2", label: "2" },
  { value: "4", label: "4" },
  { value: "tab", label: "Tab" },
];

export function JsonFormatterStatusBadge() {
  const { state } = useJsonFormatter();

  if (state.isStale || state.isPending) {
    return (
      <Badge variant="secondary">
        <Spinner data-icon="inline-start" />
        Đang xử lý...
      </Badge>
    );
  }

  if (state.result.status === "valid") {
    return (
      <Badge variant="secondary">
        <CheckCircle2 data-icon="inline-start" />
        JSON hợp lệ
      </Badge>
    );
  }

  if (state.result.status === "error") {
    const locationSuffix =
      state.result.error.line !== null && state.result.error.column !== null
        ? ` · Dòng ${state.result.error.line}:${state.result.error.column}`
        : "";
    return (
      <Badge variant="destructive">
        <AlertCircle data-icon="inline-start" />
        Lỗi cú pháp{locationSuffix}
      </Badge>
    );
  }

  return (
    <Badge variant="outline">
      <Braces data-icon="inline-start" />
      Chờ dữ liệu
    </Badge>
  );
}

export function JsonFormatterHeader() {
  return (
    <Card>
      <CardHeader className="items-center">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Braces className="size-4" />
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <CardTitle className="text-sm font-semibold">
              Định dạng JSON
            </CardTitle>
            <CardDescription>
              Định dạng, kiểm tra cú pháp, thu gọn, giải mã chuỗi escape và
              duyệt cấu trúc cây JSON trực tiếp trên trình duyệt.
            </CardDescription>
          </div>
        </div>
        <CardAction>
          <JsonFormatterStatusBadge />
        </CardAction>
      </CardHeader>
      <Separator />
      <CardContent>
        <JsonFormatterToolbar />
      </CardContent>
    </Card>
  );
}

export function JsonFormatterToolbar() {
  const { state, actions } = useJsonFormatter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const hasInput = state.rawInput.trim().length > 0;
  const isValid = state.result.status === "valid";

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      void actions.importFile(file);
    }
    event.target.value = "";
  };

  const handleIndentChange = (value: string) => {
    if (value === "2" || value === "4" || value === "tab") {
      actions.setIndent(value);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json,.txt,text/plain"
        className="sr-only"
        onChange={handleFileChange}
        aria-label="Chọn tệp JSON từ máy tính"
      />

      {/* Primary transformation & input actions */}
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          variant="default"
          size="sm"
          disabled={!isValid}
          onClick={actions.formatInputInPlace}
        >
          <Sparkles data-icon="inline-start" />
          Định dạng
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!isValid}
          onClick={actions.minifyInputInPlace}
        >
          <Minimize2 data-icon="inline-start" />
          Thu gọn
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!hasInput}
          onClick={actions.unescapeInput}
        >
          <Quote data-icon="inline-start" />
          Giải mã chuỗi
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!hasInput}
          onClick={actions.escapeInput}
        >
          <Code2 data-icon="inline-start" />
          Escape
        </Button>

        <Separator orientation="vertical" className="mx-1 hidden h-5 sm:block" />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={actions.loadSample}
        >
          <FileJson data-icon="inline-start" />
          Mẫu
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void actions.pasteFromClipboard()}
        >
          <ClipboardPaste data-icon="inline-start" />
          Dán
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload data-icon="inline-start" />
          Mở tệp
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={!hasInput}
          onClick={actions.clearInput}
        >
          <Trash2 data-icon="inline-start" />
          Xóa
        </Button>
      </div>

      {/* Formatting preferences */}
      <div className="flex flex-wrap items-center gap-4">
        <Field orientation="horizontal" className="w-auto gap-2">
          <FieldLabel
            id="json-indent-label"
            className="text-muted-foreground font-normal"
          >
            Thụt lề
          </FieldLabel>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            spacing={0}
            aria-labelledby="json-indent-label"
            value={state.indent}
            onValueChange={handleIndentChange}
          >
            {INDENT_OPTIONS.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                aria-label={
                  option.value === "tab"
                    ? "Thụt lề bằng Tab"
                    : `Thụt lề ${option.label} khoảng trắng`
                }
              >
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Field>

        <Field orientation="horizontal" className="w-auto gap-2">
          <Switch
            id="json-sort-keys"
            size="sm"
            checked={state.sortKeys}
            onCheckedChange={actions.setSortKeys}
          />
          <FieldLabel
            htmlFor="json-sort-keys"
            className="cursor-pointer font-normal text-muted-foreground"
          >
            Sắp xếp khóa
          </FieldLabel>
        </Field>

        <Field orientation="horizontal" className="w-auto gap-2">
          <Switch
            id="json-word-wrap"
            size="sm"
            checked={state.wordWrap}
            onCheckedChange={actions.setWordWrap}
          />
          <FieldLabel
            htmlFor="json-word-wrap"
            className="cursor-pointer font-normal text-muted-foreground"
          >
            Ngắt dòng
          </FieldLabel>
        </Field>
      </div>
    </div>
  );
}
