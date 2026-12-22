import { memo, useCallback, useDeferredValue, useMemo, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  Braces,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Copy,
  Search,
  SearchX,
  X,
} from "lucide-react";
import {
  formatJsonPath,
  isJsonObject,
  jsonNodeMatchesSearch,
  type JsonValue,
} from "../json-format.util";
import { useJsonFormatter } from "./json-formatter.context";

const MAX_RENDERED_CHILDREN = 300;

interface JsonTreeNodeProps {
  label: string | number | null;
  value: JsonValue;
  path: Array<string | number>;
  depth: number;
  expandDepth: number;
  normalizedSearch: string;
}

function renderPrimitiveValue(value: JsonValue) {
  if (typeof value === "string") {
    return (
      <span className="text-json-string break-all">
        {JSON.stringify(value)}
      </span>
    );
  }
  if (typeof value === "number") {
    return <span className="text-json-number tabular-nums">{value}</span>;
  }
  if (typeof value === "boolean") {
    return (
      <span className="font-medium text-json-boolean">{String(value)}</span>
    );
  }
  return <span className="italic text-json-null">null</span>;
}

const JsonTreeNode = memo(function JsonTreeNode({
  label,
  value,
  path,
  depth,
  expandDepth,
  normalizedSearch,
}: JsonTreeNodeProps) {
  const [localExpanded, setLocalExpanded] = useState(
    () => depth < expandDepth,
  );
  const [showAllChildren, setShowAllChildren] = useState(false);

  const isArray = Array.isArray(value);
  const isObject = isJsonObject(value);
  const isContainer = isArray || isObject;

  const isSearching = normalizedSearch.length > 0;
  const isExpanded = isSearching ? true : localExpanded;

  const entries = useMemo<Array<[string | number, JsonValue]>>(() => {
    if (isArray) {
      return value.map((item, idx) => [idx, item]);
    }
    if (isObject) {
      return Object.entries(value);
    }
    return [];
  }, [isArray, isObject, value]);

  const filteredEntries = useMemo(() => {
    if (!isSearching) return entries;
    if (label !== null && String(label).toLowerCase().includes(normalizedSearch)) {
      return entries;
    }
    return entries.filter(([childKey, childVal]) =>
      jsonNodeMatchesSearch(childKey, childVal, normalizedSearch),
    );
  }, [entries, isSearching, label, normalizedSearch]);

  const jsonPath = useMemo(() => formatJsonPath(path), [path]);

  const handleCopyPath = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(jsonPath);
      toast.success("Đã sao chép đường dẫn JSONPath", {
        description: jsonPath,
      });
    } catch {
      toast.error("Không thể sao chép đường dẫn.");
    }
  }, [jsonPath]);

  const handleCopyValue = useCallback(async () => {
    try {
      const serialized =
        typeof value === "string" ? value : JSON.stringify(value, null, 2);
      await navigator.clipboard.writeText(serialized);
      toast.success("Đã sao chép giá trị nút");
    } catch {
      toast.error("Không thể sao chép giá trị.");
    }
  }, [value]);

  const visibleEntries = showAllChildren
    ? filteredEntries
    : filteredEntries.slice(0, MAX_RENDERED_CHILDREN);
  const hiddenCount = filteredEntries.length - visibleEntries.length;

  return (
    <div className="flex flex-col [content-visibility:auto]">
      <div
        className="group/node flex items-center gap-1.5 rounded-md px-1.5 py-0.5 hover:bg-muted/60"
        style={{ paddingLeft: `${depth * 14 + 6}px` }}
      >
        {isContainer ? (
          <button
            type="button"
            onClick={() => setLocalExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            aria-label={isExpanded ? "Thu gọn nút" : "Mở rộng nút"}
            className="flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <ChevronRight
              className={cn(
                "size-3.5 transition-transform",
                isExpanded ? "rotate-90" : null,
              )}
            />
          </button>
        ) : (
          <span className="size-5 shrink-0" aria-hidden="true" />
        )}

        <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-1 font-mono text-xs leading-5">
          {label !== null ? (
            <>
              <span
                className={cn(
                  typeof label === "number"
                    ? "text-muted-foreground tabular-nums"
                    : "font-medium text-json-key",
                )}
              >
                {typeof label === "number" ? `[${label}]` : JSON.stringify(label)}
              </span>
              <span className="text-json-punctuation">:</span>
            </>
          ) : (
            <span className="font-medium text-muted-foreground">$</span>
          )}

          {isContainer ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="text-json-punctuation">
                {isArray ? "[" : "{"}
                {!isExpanded || entries.length === 0
                  ? `${entries.length > 0 ? " … " : ""}${isArray ? "]" : "}"}`
                  : null}
              </span>
              <Badge variant="secondary" className="h-4 px-1.5 text-[10px] tabular-nums">
                {entries.length} {isArray ? "mục" : "khóa"}
              </Badge>
            </span>
          ) : (
            renderPrimitiveValue(value)
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-focus-within/node:opacity-100 group-hover/node:opacity-100">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => void handleCopyPath()}
                aria-label={`Sao chép đường dẫn ${jsonPath}`}
              >
                <Copy />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Sao chép đường dẫn ({jsonPath})</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => void handleCopyValue()}
                aria-label={`Sao chép giá trị tại ${jsonPath}`}
              >
                <Braces />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Sao chép giá trị</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {isContainer && isExpanded && entries.length > 0 ? (
        <div className="flex flex-col">
          {visibleEntries.map(([childKey, childValue]) => (
            <JsonTreeNode
              key={`${String(childKey)}`}
              label={childKey}
              value={childValue}
              path={[...path, childKey]}
              depth={depth + 1}
              expandDepth={expandDepth}
              normalizedSearch={normalizedSearch}
            />
          ))}
          {hiddenCount > 0 ? (
            <div
              className="py-1"
              style={{ paddingLeft: `${(depth + 1) * 14 + 28}px` }}
            >
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setShowAllChildren(true)}
              >
                Hiển thị thêm {hiddenCount} mục
              </Button>
            </div>
          ) : null}
          <div
            className="font-mono text-xs leading-5 text-json-punctuation"
            style={{ paddingLeft: `${depth * 14 + 28}px` }}
          >
            {isArray ? "]" : "}"}
          </div>
        </div>
      ) : null}
    </div>
  );
});

export function JsonTreeView({ value }: { value: JsonValue }) {
  const { state, actions } = useJsonFormatter();
  const deferredSearch = useDeferredValue(state.treeSearch);
  const normalizedSearch = deferredSearch.trim().toLowerCase();

  const hasMatch = useMemo(
    () => jsonNodeMatchesSearch(null, value, normalizedSearch),
    [value, normalizedSearch],
  );

  return (
    <div className="flex flex-1 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <InputGroup className="min-w-44 flex-1">
          <InputGroupAddon align="inline-start">
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            value={state.treeSearch}
            onChange={(event) => actions.setTreeSearch(event.target.value)}
            placeholder="Tìm khóa hoặc giá trị trong cây JSON..."
            aria-label="Tìm khóa hoặc giá trị trong cây JSON"
          />
          {state.treeSearch ? (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                onClick={() => actions.setTreeSearch("")}
                aria-label="Xóa từ khóa tìm kiếm"
              >
                <X />
              </InputGroupButton>
            </InputGroupAddon>
          ) : null}
        </InputGroup>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={actions.expandAllTree}
          >
            <ChevronsUpDown data-icon="inline-start" />
            Mở hết
          </Button>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={actions.collapseAllTree}
          >
            <ChevronsDownUp data-icon="inline-start" />
            Thu gọn
          </Button>
        </div>
      </div>

      <ScrollArea className="h-96 flex-1 rounded-md border bg-muted/20">
        {hasMatch ? (
          <div className="min-w-max py-2 pr-2">
            <JsonTreeNode
              key={state.treeExpandVersion}
              label={null}
              value={value}
              path={[]}
              depth={0}
              expandDepth={state.treeExpandDepth}
              normalizedSearch={normalizedSearch}
            />
          </div>
        ) : (
          <Empty className="min-h-80">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchX />
              </EmptyMedia>
              <EmptyTitle>Không tìm thấy nút phù hợp</EmptyTitle>
              <EmptyDescription>
                Không có khóa hoặc giá trị nào khớp với &ldquo;{state.treeSearch}&rdquo;.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
