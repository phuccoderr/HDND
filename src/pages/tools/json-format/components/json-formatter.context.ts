import { createContext, use } from "react";
import type {
  IndentOption,
  JsonOutputView,
  JsonParseResult,
} from "../json-format.util";

export interface JsonFormatterState {
  rawInput: string;
  deferredInput: string;
  indent: IndentOption;
  sortKeys: boolean;
  wordWrap: boolean;
  outputView: JsonOutputView;
  treeSearch: string;
  treeExpandVersion: number;
  treeExpandDepth: number;
  isDraggingFile: boolean;
  result: JsonParseResult;
  isPending: boolean;
  isStale: boolean;
}

export interface JsonFormatterActions {
  setRawInput: (value: string) => void;
  setIndent: (indent: IndentOption) => void;
  setSortKeys: (sortKeys: boolean) => void;
  setWordWrap: (wordWrap: boolean) => void;
  setOutputView: (view: JsonOutputView) => void;
  setTreeSearch: (query: string) => void;
  formatInputInPlace: () => void;
  minifyInputInPlace: () => void;
  unescapeInput: () => void;
  escapeInput: () => void;
  loadSample: () => void;
  clearInput: () => void;
  pasteFromClipboard: () => Promise<void>;
  copyOutput: (mode: "formatted" | "minified") => Promise<boolean>;
  downloadOutput: (mode: "formatted" | "minified") => void;
  importFile: (file: File) => Promise<void>;
  setIsDraggingFile: (dragging: boolean) => void;
  expandAllTree: () => void;
  collapseAllTree: () => void;
  focusErrorPosition: () => void;
}

export interface JsonFormatterMeta {
  registerInputElement: (node: HTMLTextAreaElement | null) => void;
  maxFileSizeBytes: number;
}

export interface JsonFormatterContextValue {
  state: JsonFormatterState;
  actions: JsonFormatterActions;
  meta: JsonFormatterMeta;
}

export const JsonFormatterContext =
  createContext<JsonFormatterContextValue | null>(null);

export function useJsonFormatter(): JsonFormatterContextValue {
  const ctx = use(JsonFormatterContext);
  if (!ctx) {
    throw new Error(
      "useJsonFormatter must be used inside JsonFormatterProvider or LocalJsonFormatterProvider.",
    );
  }
  return ctx;
}
