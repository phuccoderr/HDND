import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { saveAs } from "file-saver";
import {
  analyzeJson,
  escapeJsonAsString,
  SAMPLE_JSON_STRING,
  tryUnescapeJson,
  type IndentOption,
  type JsonOutputView,
} from "../json-format.util";
import {
  JsonFormatterContext,
  type JsonFormatterActions,
  type JsonFormatterContextValue,
  type JsonFormatterMeta,
  type JsonFormatterState,
} from "./json-formatter.context";

const PREFS_STORAGE_KEY = "hdnd_json_formatter_prefs_v1";
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

interface StoredPreferences {
  indent: IndentOption;
  sortKeys: boolean;
  wordWrap: boolean;
}

const DEFAULT_PREFS: StoredPreferences = {
  indent: "2",
  sortKeys: false,
  wordWrap: true,
};

function readStoredPreferences(): StoredPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<StoredPreferences>;
    const indent: IndentOption =
      parsed.indent === "2" || parsed.indent === "4" || parsed.indent === "tab"
        ? parsed.indent
        : DEFAULT_PREFS.indent;
    return {
      indent,
      sortKeys:
        typeof parsed.sortKeys === "boolean"
          ? parsed.sortKeys
          : DEFAULT_PREFS.sortKeys,
      wordWrap:
        typeof parsed.wordWrap === "boolean"
          ? parsed.wordWrap
          : DEFAULT_PREFS.wordWrap,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function writeStoredPreferences(prefs: StoredPreferences): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or restricted mode errors
  }
}

export function JsonFormatterProvider({
  value,
  children,
}: {
  value: JsonFormatterContextValue;
  children: ReactNode;
}) {
  return <JsonFormatterContext value={value}>{children}</JsonFormatterContext>;
}

export function LocalJsonFormatterProvider({
  initialValue = "",
  children,
}: {
  initialValue?: string;
  children: ReactNode;
}) {
  const [prefs, setPrefs] = useState<StoredPreferences>(readStoredPreferences);
  const [rawInput, setRawInputState] = useState(initialValue);
  const [outputView, setOutputViewState] =
    useState<JsonOutputView>("formatted");
  const [treeSearch, setTreeSearch] = useState("");
  const [treeExpandState, setTreeExpandState] = useState({
    version: 0,
    expandDepth: 3,
  });
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isPending, startTransition] = useTransition();

  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const registerInputElement = useCallback(
    (node: HTMLTextAreaElement | null) => {
      inputRef.current = node;
    },
    [],
  );

  const deferredInput = useDeferredValue(rawInput);
  const isStale = deferredInput !== rawInput;

  const result = useMemo(
    () =>
      analyzeJson(deferredInput, {
        indent: prefs.indent,
        sortKeys: prefs.sortKeys,
      }),
    [deferredInput, prefs.indent, prefs.sortKeys],
  );

  useEffect(() => {
    writeStoredPreferences(prefs);
  }, [prefs]);

  const setRawInput = useCallback((value: string) => {
    setRawInputState(value);
  }, []);

  const setIndent = useCallback((indent: IndentOption) => {
    startTransition(() => {
      setPrefs((prev) => (prev.indent === indent ? prev : { ...prev, indent }));
    });
  }, []);

  const setSortKeys = useCallback((sortKeys: boolean) => {
    startTransition(() => {
      setPrefs((prev) =>
        prev.sortKeys === sortKeys ? prev : { ...prev, sortKeys },
      );
    });
  }, []);

  const setWordWrap = useCallback((wordWrap: boolean) => {
    setPrefs((prev) =>
      prev.wordWrap === wordWrap ? prev : { ...prev, wordWrap },
    );
  }, []);

  const setOutputView = useCallback((view: JsonOutputView) => {
    startTransition(() => {
      setOutputViewState(view);
    });
  }, []);

  const formatInputInPlace = useCallback(() => {
    if (!rawInput.trim()) {
      toast.info("Chưa có dữ liệu JSON để định dạng.");
      return;
    }

    const analyzed = analyzeJson(rawInput, {
      indent: prefs.indent,
      sortKeys: prefs.sortKeys,
    });

    if (analyzed.status !== "valid") {
      toast.error("JSON không hợp lệ", {
        description:
          analyzed.status === "error" ? analyzed.error.message : undefined,
      });
      return;
    }

    startTransition(() => {
      setRawInputState(analyzed.formatted);
    });
    toast.success("Đã định dạng JSON");
  }, [rawInput, prefs.indent, prefs.sortKeys]);

  const minifyInputInPlace = useCallback(() => {
    if (!rawInput.trim()) {
      toast.info("Chưa có dữ liệu JSON để thu gọn.");
      return;
    }

    const analyzed = analyzeJson(rawInput, {
      indent: prefs.indent,
      sortKeys: prefs.sortKeys,
    });

    if (analyzed.status !== "valid") {
      toast.error("JSON không hợp lệ", {
        description:
          analyzed.status === "error" ? analyzed.error.message : undefined,
      });
      return;
    }

    startTransition(() => {
      setRawInputState(analyzed.minified);
    });
    toast.success("Đã thu gọn JSON thành 1 dòng");
  }, [rawInput, prefs.indent, prefs.sortKeys]);

  const unescapeInput = useCallback(() => {
    const outcome = tryUnescapeJson(rawInput, prefs.indent);
    if (!outcome.ok) {
      toast.error("Không thể giải mã chuỗi JSON", {
        description: outcome.message,
      });
      return;
    }

    startTransition(() => {
      setRawInputState(outcome.formatted);
    });
    toast.success("Đã giải mã chuỗi JSON");
  }, [rawInput, prefs.indent]);

  const escapeInput = useCallback(() => {
    if (!rawInput.trim()) {
      toast.info("Chưa có nội dung để escape.");
      return;
    }

    const escaped = escapeJsonAsString(rawInput);
    startTransition(() => {
      setRawInputState(escaped);
    });
    toast.success("Đã chuyển JSON thành chuỗi escape");
  }, [rawInput]);

  const loadSample = useCallback(() => {
    startTransition(() => {
      setRawInputState(SAMPLE_JSON_STRING);
    });
  }, []);

  const clearInput = useCallback(() => {
    setRawInputState("");
    setTreeSearch("");
    inputRef.current?.focus();
  }, []);

  const pasteFromClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        toast.info("Bộ nhớ tạm đang trống.");
        return;
      }
      startTransition(() => {
        setRawInputState(text);
      });
      toast.success("Đã dán dữ liệu từ bộ nhớ tạm");
    } catch {
      toast.error("Không thể đọc bộ nhớ tạm", {
        description: "Vui lòng nhấn Ctrl+V trực tiếp vào ô nhập JSON.",
      });
    }
  }, []);

  const copyOutput = useCallback(
    async (mode: "formatted" | "minified") => {
      const analyzed =
        result.status === "valid" && rawInput === deferredInput
          ? result
          : analyzeJson(rawInput, {
              indent: prefs.indent,
              sortKeys: prefs.sortKeys,
            });

      if (analyzed.status !== "valid") {
        toast.error("Chưa có JSON hợp lệ để sao chép.");
        return false;
      }

      const content =
        mode === "minified" ? analyzed.minified : analyzed.formatted;

      try {
        await navigator.clipboard.writeText(content);
        toast.success(
          mode === "minified"
            ? "Đã sao chép JSON thu gọn"
            : "Đã sao chép JSON đã định dạng",
        );
        return true;
      } catch {
        toast.error("Không thể sao chép vào bộ nhớ tạm.");
        return false;
      }
    },
    [rawInput, deferredInput, result, prefs.indent, prefs.sortKeys],
  );

  const downloadOutput = useCallback(
    (mode: "formatted" | "minified") => {
      const analyzed = analyzeJson(rawInput, {
        indent: prefs.indent,
        sortKeys: prefs.sortKeys,
      });

      if (analyzed.status !== "valid") {
        toast.error("Chưa có JSON hợp lệ để tải xuống.");
        return;
      }

      const content =
        mode === "minified" ? analyzed.minified : analyzed.formatted;
      const blob = new Blob([content], {
        type: "application/json;charset=utf-8",
      });
      const timestamp = new Date()
        .toISOString()
        .slice(0, 19)
        .replace(/[:T]/g, "-");
      const suffix = mode === "minified" ? ".min.json" : ".formatted.json";
      saveAs(blob, `data-${timestamp}${suffix}`);
      toast.success("Đã tải xuống tệp JSON");
    },
    [rawInput, prefs.indent, prefs.sortKeys],
  );

  const importFile = useCallback(async (file: File) => {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error("Tệp quá lớn", {
        description: "Vui lòng chọn tệp JSON có dung lượng tối đa 10 MB.",
      });
      return;
    }

    try {
      const content = await file.text();
      startTransition(() => {
        setRawInputState(content);
      });
      toast.success(`Đã mở tệp ${file.name}`);
    } catch {
      toast.error("Không thể đọc nội dung tệp.");
    }
  }, []);

  const expandAllTree = useCallback(() => {
    startTransition(() => {
      setTreeExpandState((prev) => ({
        version: prev.version + 1,
        expandDepth: Number.POSITIVE_INFINITY,
      }));
    });
  }, []);

  const collapseAllTree = useCallback(() => {
    startTransition(() => {
      setTreeExpandState((prev) => ({
        version: prev.version + 1,
        expandDepth: 1,
      }));
    });
  }, []);

  const focusErrorPosition = useCallback(() => {
    const textarea = inputRef.current;
    if (!textarea || result.status !== "error") return;

    textarea.focus();
    const { position } = result.error;
    if (position !== null) {
      const clamped = Math.max(0, Math.min(position, textarea.value.length));
      textarea.setSelectionRange(
        clamped,
        Math.min(clamped + 1, textarea.value.length),
      );
    }
  }, [result]);

  const state = useMemo<JsonFormatterState>(
    () => ({
      rawInput,
      deferredInput,
      indent: prefs.indent,
      sortKeys: prefs.sortKeys,
      wordWrap: prefs.wordWrap,
      outputView,
      treeSearch,
      treeExpandVersion: treeExpandState.version,
      treeExpandDepth: treeExpandState.expandDepth,
      isDraggingFile,
      result,
      isPending,
      isStale,
    }),
    [
      rawInput,
      deferredInput,
      prefs.indent,
      prefs.sortKeys,
      prefs.wordWrap,
      outputView,
      treeSearch,
      treeExpandState.version,
      treeExpandState.expandDepth,
      isDraggingFile,
      result,
      isPending,
      isStale,
    ],
  );

  const actions = useMemo<JsonFormatterActions>(
    () => ({
      setRawInput,
      setIndent,
      setSortKeys,
      setWordWrap,
      setOutputView,
      setTreeSearch,
      formatInputInPlace,
      minifyInputInPlace,
      unescapeInput,
      escapeInput,
      loadSample,
      clearInput,
      pasteFromClipboard,
      copyOutput,
      downloadOutput,
      importFile,
      setIsDraggingFile,
      expandAllTree,
      collapseAllTree,
      focusErrorPosition,
    }),
    [
      setRawInput,
      setIndent,
      setSortKeys,
      setWordWrap,
      setOutputView,
      setTreeSearch,
      formatInputInPlace,
      minifyInputInPlace,
      unescapeInput,
      escapeInput,
      loadSample,
      clearInput,
      pasteFromClipboard,
      copyOutput,
      downloadOutput,
      importFile,
      expandAllTree,
      collapseAllTree,
      focusErrorPosition,
    ],
  );

  const meta = useMemo<JsonFormatterMeta>(
    () => ({
      registerInputElement,
      maxFileSizeBytes: MAX_FILE_SIZE_BYTES,
    }),
    [registerInputElement],
  );

  const contextValue = useMemo<JsonFormatterContextValue>(
    () => ({ state, actions, meta }),
    [state, actions, meta],
  );

  return (
    <JsonFormatterContext value={contextValue}>{children}</JsonFormatterContext>
  );
}
