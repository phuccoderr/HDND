import { useEffect, useRef, useState } from "react";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle,
  Braces,
  Check,
  ChevronDown,
  ClipboardPaste,
  Code2,
  Copy,
  Crosshair,
  Download,
  FileJson,
  ListTree,
  Minimize2,
} from "lucide-react";
import {
  formatByteSize,
  type JsonOutputView,
  type JsonRootType,
} from "../json-format.util";
import { JsonFormattedCodeView } from "./json-code-view.component";
import { useJsonFormatter } from "./json-formatter.context";
import { JsonTreeView } from "./json-tree-view.component";

const ROOT_TYPE_LABELS: Record<JsonRootType, string> = {
  object: "Object",
  array: "Array",
  string: "String",
  number: "Number",
  boolean: "Boolean",
  null: "Null",
};

function JsonOutputEmptyState() {
  const { actions } = useJsonFormatter();

  return (
    <Empty className="min-h-96 border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Braces />
        </EmptyMedia>
        <EmptyTitle>Chưa có dữ liệu JSON</EmptyTitle>
        <EmptyDescription>
          Nhập hoặc dán JSON ở khung bên trái để tự động định dạng, kiểm tra cú
          pháp và khám phá theo cấu trúc cây.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={actions.loadSample}
          >
            <FileJson data-icon="inline-start" />
            Nạp dữ liệu mẫu
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void actions.pasteFromClipboard()}
          >
            <ClipboardPaste data-icon="inline-start" />
            Dán từ bộ nhớ tạm
          </Button>
        </div>
      </EmptyContent>
    </Empty>
  );
}

function JsonOutputErrorState() {
  const { state, actions } = useJsonFormatter();

  if (state.result.status !== "error") return null;

  const { error } = state.result;

  return (
    <Empty className="min-h-96 border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <AlertTriangle />
        </EmptyMedia>
        <EmptyTitle>Không thể phân tích cú pháp JSON</EmptyTitle>
        <EmptyDescription>
          <code className="font-mono text-xs">{error.message}</code>
        </EmptyDescription>
      </EmptyHeader>
      {error.position !== null ? (
        <EmptyContent>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={actions.focusErrorPosition}
          >
            <Crosshair data-icon="inline-start" />
            Đi tới vị trí lỗi
            {error.line !== null && error.column !== null
              ? ` (${error.line}:${error.column})`
              : ""}
          </Button>
        </EmptyContent>
      ) : null}
    </Empty>
  );
}

export function JsonStatsBar() {
  const { state } = useJsonFormatter();

  if (state.result.status !== "valid") {
    return (
      <CardFooter className="justify-between gap-2 py-2 text-xs text-muted-foreground">
        <span>
          {state.result.status === "error"
            ? "Sửa lỗi cú pháp ở khung nhập để xem thống kê."
            : "Sẵn sàng xử lý JSON (hỗ trợ tối đa 10 MB)."}
        </span>
      </CardFooter>
    );
  }

  const { stats } = state.result;
  const savedPercent =
    stats.outputBytes > 0
      ? Math.max(
          0,
          Math.round(
            ((stats.outputBytes - stats.minifiedBytes) / stats.outputBytes) *
              100,
          ),
        )
      : 0;

  return (
    <CardFooter className="flex-wrap justify-between gap-2 py-2 text-xs text-muted-foreground">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">{ROOT_TYPE_LABELS[stats.rootType]}</Badge>
        <span className="tabular-nums">{stats.totalKeys} khóa</span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">Độ sâu {stats.maxDepth}</span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">{stats.lines} dòng</span>
      </div>

      <div className="flex flex-wrap items-center gap-2 tabular-nums">
        <span>Định dạng: {formatByteSize(stats.outputBytes)}</span>
        <span aria-hidden="true">·</span>
        <span>
          Thu gọn: {formatByteSize(stats.minifiedBytes)}
          {savedPercent > 0 ? ` (-${savedPercent}%)` : ""}
        </span>
      </div>
    </CardFooter>
  );
}

export function JsonOutputPane() {
  const { state, actions } = useJsonFormatter();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const isValid = state.result.status === "valid";

  const handleQuickCopy = async () => {
    const ok = await actions.copyOutput("formatted");
    if (!ok) return;
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1500);
  };

  const handleViewChange = (value: string) => {
    if (value === "formatted" || value === "tree") {
      actions.setOutputView(value as JsonOutputView);
    }
  };

  return (
    <Card className="flex h-full min-h-120 flex-col">
      <Tabs
        value={state.outputView}
        onValueChange={handleViewChange}
        className="flex flex-1 flex-col gap-0"
      >
        <CardHeader className="items-center">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-col gap-0.5">
              <CardTitle>Kết quả JSON</CardTitle>
              <CardDescription>
                Xem định dạng tô màu cú pháp hoặc duyệt cây thuộc tính
              </CardDescription>
            </div>
          </div>

          <CardAction>
            <div className="flex flex-wrap items-center gap-1.5">
              <TabsList>
                <TabsTrigger value="formatted">
                  <Code2 data-icon="inline-start" />
                  Định dạng
                </TabsTrigger>
                <TabsTrigger value="tree">
                  <ListTree data-icon="inline-start" />
                  Cây JSON
                </TabsTrigger>
              </TabsList>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!isValid}
                onClick={() => void handleQuickCopy()}
              >
                {copied ? (
                  <Check data-icon="inline-start" />
                ) : (
                  <Copy data-icon="inline-start" />
                )}
                {copied ? "Đã chép" : "Sao chép"}
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!isValid}
                    aria-label="Tùy chọn sao chép và tải xuống"
                  >
                    <Download data-icon="inline-start" />
                    Xuất
                    <ChevronDown data-icon="inline-end" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      onClick={() => void actions.copyOutput("formatted")}
                    >
                      <Copy />
                      Sao chép bản định dạng
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => void actions.copyOutput("minified")}
                    >
                      <Minimize2 />
                      Sao chép bản thu gọn (1 dòng)
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      onClick={() => actions.downloadOutput("formatted")}
                    >
                      <Download />
                      Tải tệp .formatted.json
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => actions.downloadOutput("minified")}
                    >
                      <Download />
                      Tải tệp .min.json
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardAction>
        </CardHeader>

        <Separator />

        <CardContent className="flex flex-1 flex-col">
          {state.result.status === "empty" ? (
            <JsonOutputEmptyState />
          ) : state.result.status === "error" ? (
            <JsonOutputErrorState />
          ) : (
            <>
              <TabsContent
                value="formatted"
                className="flex flex-1 flex-col"
              >
                <JsonFormattedCodeView
                  formatted={state.result.formatted}
                  wordWrap={state.wordWrap}
                />
              </TabsContent>
              <TabsContent value="tree" className="flex flex-1 flex-col">
                <JsonTreeView value={state.result.value} />
              </TabsContent>
            </>
          )}
        </CardContent>
      </Tabs>

      <JsonStatsBar />
    </Card>
  );
}
