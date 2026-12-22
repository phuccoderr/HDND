import { memo, useMemo } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Info } from "lucide-react";
import { tokenizeJsonLine, type JsonTokenType } from "../json-format.util";

const MAX_HIGHLIGHTED_LINES = 4000;

const TOKEN_CLASS_MAP: Record<JsonTokenType, string> = {
  key: "text-json-key font-medium",
  string: "text-json-string",
  number: "text-json-number",
  boolean: "text-json-boolean font-medium",
  null: "text-json-null italic",
  punctuation: "text-json-punctuation",
  whitespace: "",
};

interface JsonFormattedCodeViewProps {
  formatted: string;
  wordWrap: boolean;
}

export const JsonFormattedCodeView = memo(function JsonFormattedCodeView({
  formatted,
  wordWrap,
}: JsonFormattedCodeViewProps) {
  const lines = useMemo(() => formatted.split("\n"), [formatted]);
  const isLargeFile = lines.length > MAX_HIGHLIGHTED_LINES;

  const tokenizedLines = useMemo(() => {
    if (isLargeFile) return null;
    return lines.map((line) => tokenizeJsonLine(line));
  }, [lines, isLargeFile]);

  const gutterDigits = Math.max(2, String(lines.length).length);

  if (isLargeFile) {
    return (
      <div className="flex h-full min-h-96 flex-col gap-2">
        <Alert>
          <Info />
          <AlertTitle>Chế độ hiệu năng cao</AlertTitle>
          <AlertDescription>
            Tệp JSON có {lines.length.toLocaleString("vi-VN")} dòng nên hiển thị
            ở chế độ văn bản thuần để giữ thao tác mượt mà.
          </AlertDescription>
        </Alert>
        <ScrollArea className="h-96 flex-1 rounded-md border bg-muted/20">
          <pre
            className={cn(
              "p-3 font-mono text-xs leading-6 text-foreground",
              wordWrap ? "whitespace-pre-wrap break-all" : "whitespace-pre",
            )}
          >
            {formatted}
          </pre>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>
    );
  }

  return (
    <ScrollArea className="h-104 flex-1 rounded-md border bg-muted/20">
      <div
        role="region"
        aria-label="Kết quả JSON đã định dạng"
        className="min-w-full py-2 font-mono text-xs leading-6"
      >
        {tokenizedLines?.map((tokens, lineIndex) => (
          <div
            key={lineIndex}
            className="flex px-2 hover:bg-muted/60 [content-visibility:auto]"
          >
            <span
              aria-hidden="true"
              style={{ minWidth: `${gutterDigits + 1.5}ch` }}
              className="mr-3 shrink-0 text-right text-muted-foreground/70 tabular-nums select-none"
            >
              {lineIndex + 1}
            </span>
            <code
              className={cn(
                "min-w-0 flex-1",
                wordWrap ? "whitespace-pre-wrap break-all" : "whitespace-pre",
              )}
            >
              {tokens.map((token, tokenIndex) =>
                token.type === "whitespace" ? (
                  <span key={tokenIndex}>{token.value}</span>
                ) : (
                  <span
                    key={tokenIndex}
                    className={TOKEN_CLASS_MAP[token.type]}
                  >
                    {token.value}
                  </span>
                ),
              )}
            </code>
          </div>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
});
