import { create } from "zustand";
import type { ConverterKind } from "@/apis/convert.api";

export interface ConverterHistoryItem {
  id: string;
  kind: ConverterKind;
  kindLabel: string;
  sourceFilename: string;
  outputFilename: string;
  outputSize: number;
  engineUsed: string | null;
  pageCount: number | null;
  ocrUsed: boolean;
  blob: Blob;
  convertedAt: string;
}

interface ConverterHistoryStore {
  items: ConverterHistoryItem[];
  addItem: (item: ConverterHistoryItem) => void;
  removeItem: (id: string) => void;
  clearAll: () => void;
}

const MAX_HISTORY_ITEMS = 12;

export const useConverterHistoryStore = create<ConverterHistoryStore>((set) => ({
  items: [],
  addItem: (item) =>
    set((state) => ({
      items: [item, ...state.items].slice(0, MAX_HISTORY_ITEMS),
    })),
  removeItem: (id) =>
    set((state) => ({
      items: state.items.filter((entry) => entry.id !== id),
    })),
  clearAll: () => set({ items: [] }),
}));
