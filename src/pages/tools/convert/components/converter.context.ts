import { createContext, use } from "react";
import type { LucideIcon } from "lucide-react";
import type {
  ConversionOutput,
  ConverterHealthResponse,
  ConverterKind,
} from "@/apis/convert.api";
import type { ConverterHistoryItem } from "@/stores/converter-history.store";

export interface ConverterState {
  selectedFile: File | null;
  fileError: string | null;
  isDragging: boolean;
  isConverting: boolean;
  lastResult: ConversionOutput | null;
  health: ConverterHealthResponse | undefined;
  isCheckingHealth: boolean;
  isRefetchingHealth: boolean;
  isApiOffline: boolean;
  history: ConverterHistoryItem[];
}

export interface ConverterActions {
  selectFile: (file: File | null) => void;
  clearFile: () => void;
  setIsDragging: (dragging: boolean) => void;
  refetchHealth: () => void;
  runConversion: (
    execute: (file: File) => Promise<ConversionOutput>,
  ) => Promise<void>;
  redownloadHistoryItem: (item: ConverterHistoryItem) => void;
  removeHistoryItem: (id: string) => void;
  clearHistory: () => void;
}

export interface ConverterMeta {
  kind: ConverterKind;
  kindLabel: string;
  title: string;
  description: string;
  acceptAttr: string;
  allowedExtensions: readonly string[];
  outputExtension: string;
  maxUploadMb: number;
  icon: LucideIcon;
}

export interface ConverterContextValue {
  state: ConverterState;
  actions: ConverterActions;
  meta: ConverterMeta;
}

export const ConverterContext = createContext<ConverterContextValue | null>(
  null,
);

export function useConverter(): ConverterContextValue {
  const ctx = use(ConverterContext);
  if (!ctx) {
    throw new Error(
      "useConverter must be used inside Converter.Provider or Converter.LocalProvider.",
    );
  }
  return ctx;
}
