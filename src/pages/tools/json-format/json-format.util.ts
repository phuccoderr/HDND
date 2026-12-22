export type JsonPrimitive = string | number | boolean | null;
export type JsonObject = { [key: string]: JsonValue };
export type JsonArray = JsonValue[];
export type JsonValue = JsonPrimitive | JsonObject | JsonArray;

export type IndentOption = "2" | "4" | "tab";
export type JsonOutputView = "formatted" | "tree";
export type JsonRootType =
  | "object"
  | "array"
  | "string"
  | "number"
  | "boolean"
  | "null";

export interface JsonErrorDetail {
  message: string;
  line: number | null;
  column: number | null;
  position: number | null;
}

export interface JsonStats {
  inputBytes: number;
  outputBytes: number;
  minifiedBytes: number;
  lines: number;
  totalKeys: number;
  totalValues: number;
  maxDepth: number;
  rootType: JsonRootType;
}

export type JsonParseResult =
  | { status: "empty" }
  | {
      status: "valid";
      value: JsonValue;
      formatted: string;
      minified: string;
      stats: JsonStats;
    }
  | {
      status: "error";
      error: JsonErrorDetail;
      inputBytes: number;
      inputLines: number;
    };

export type JsonTokenType =
  | "key"
  | "string"
  | "number"
  | "boolean"
  | "null"
  | "punctuation"
  | "whitespace";

export interface JsonToken {
  type: JsonTokenType;
  value: string;
}

const POSITION_REGEX = /position\s+(\d+)/i;
const LINE_COL_REGEX = /line\s+(\d+)\s+column\s+(\d+)/i;
const IDENTIFIER_KEY_REGEX = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const JSON_TOKEN_REGEX =
  /("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*")(\s*:)?|\b(true|false)\b|\b(null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([{}[\],:])|(\s+)/g;

const utf8Encoder = new TextEncoder();

export const SAMPLE_JSON_STRING = JSON.stringify(
  {
    unit: "PK02 - Hội Đồng Nhân Dân",
    active: true,
    shiftCount: 3,
    updatedAt: "2026-12-19T08:30:00+07:00",
    commander: {
      fullName: "Nguyễn Văn An",
      rank: "Trung tá",
      onDuty: true,
      note: null,
    },
    checkpoints: [
      { id: 1, name: "Cổng chính", personnel: 2, status: "ready" },
      { id: 2, name: "Khu vực sảnh", personnel: 1, status: "patrolling" },
    ],
    tags: ["bảo-vệ", "tuần-tra", "khtts"],
  },
  null,
  2,
);

export function getUtf8ByteLength(text: string): number {
  if (!text) return 0;
  return utf8Encoder.encode(text).length;
}

export function countLines(text: string): number {
  if (!text) return 0;
  let lines = 1;
  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) === 10) {
      lines += 1;
    }
  }
  return lines;
}

export function formatByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / 1024 ** index;
  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
}

export function getIndentValue(indent: IndentOption): number | string {
  if (indent === "4") return 4;
  if (indent === "tab") return "\t";
  return 2;
}

export function isJsonObject(value: JsonValue): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function getJsonValueType(value: JsonValue): JsonRootType {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value as JsonRootType;
}

export function sortJsonKeysDeep(value: JsonValue): JsonValue {
  if (value === null || typeof value !== "object") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(sortJsonKeysDeep);
  }

  const sortedKeys = Object.keys(value).toSorted((a, b) => a.localeCompare(b));
  const result: JsonObject = {};
  for (const key of sortedKeys) {
    result[key] = sortJsonKeysDeep(value[key]);
  }
  return result;
}

function positionToLineColumn(
  text: string,
  position: number,
): { line: number; column: number } {
  const clamped = Math.max(0, Math.min(position, text.length));
  let line = 1;
  let column = 1;

  for (let i = 0; i < clamped; i += 1) {
    if (text.charCodeAt(i) === 10) {
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
  }

  return { line, column };
}

function findJsonSyntaxErrorPosition(raw: string): number | null {
  const len = raw.length;
  let pos = 0;

  const skipWs = () => {
    while (pos < len) {
      const code = raw.charCodeAt(pos);
      if (code === 32 || code === 9 || code === 10 || code === 13) {
        pos += 1;
      } else {
        break;
      }
    }
  };

  const parseString = (): number | null => {
    if (raw.charCodeAt(pos) !== 34) return pos;
    pos += 1;
    while (pos < len) {
      const code = raw.charCodeAt(pos);
      if (code === 34) {
        pos += 1;
        return null;
      }
      if (code === 92) {
        pos += 1;
        if (pos >= len) return pos;
        const esc = raw.charCodeAt(pos);
        if (
          esc === 34 ||
          esc === 92 ||
          esc === 47 ||
          esc === 98 ||
          esc === 102 ||
          esc === 110 ||
          esc === 114 ||
          esc === 116
        ) {
          pos += 1;
        } else if (esc === 117) {
          pos += 1;
          for (let i = 0; i < 4; i += 1) {
            if (pos >= len) return pos;
            const hex = raw.charCodeAt(pos);
            const isHex =
              (hex >= 48 && hex <= 57) ||
              (hex >= 65 && hex <= 70) ||
              (hex >= 97 && hex <= 102);
            if (!isHex) return pos;
            pos += 1;
          }
        } else {
          return pos;
        }
      } else if (code < 0x20) {
        return pos;
      } else {
        pos += 1;
      }
    }
    return len;
  };

  const parseNumber = (): number | null => {
    if (raw.charCodeAt(pos) === 45) {
      pos += 1;
      if (pos >= len) return pos;
    }
    const first = raw.charCodeAt(pos);
    if (first === 48) {
      pos += 1;
    } else if (first >= 49 && first <= 57) {
      pos += 1;
      while (pos < len && raw.charCodeAt(pos) >= 48 && raw.charCodeAt(pos) <= 57) {
        pos += 1;
      }
    } else {
      return pos;
    }
    if (pos < len && raw.charCodeAt(pos) === 46) {
      pos += 1;
      if (pos >= len || raw.charCodeAt(pos) < 48 || raw.charCodeAt(pos) > 57) {
        return pos;
      }
      while (pos < len && raw.charCodeAt(pos) >= 48 && raw.charCodeAt(pos) <= 57) {
        pos += 1;
      }
    }
    if (pos < len && (raw.charCodeAt(pos) === 101 || raw.charCodeAt(pos) === 69)) {
      pos += 1;
      if (pos < len && (raw.charCodeAt(pos) === 43 || raw.charCodeAt(pos) === 45)) {
        pos += 1;
      }
      if (pos >= len || raw.charCodeAt(pos) < 48 || raw.charCodeAt(pos) > 57) {
        return pos;
      }
      while (pos < len && raw.charCodeAt(pos) >= 48 && raw.charCodeAt(pos) <= 57) {
        pos += 1;
      }
    }
    return null;
  };

  const parseLiteral = (literal: string): number | null => {
    for (let i = 0; i < literal.length; i += 1) {
      if (pos >= len || raw.charCodeAt(pos) !== literal.charCodeAt(i)) {
        return pos;
      }
      pos += 1;
    }
    return null;
  };

  const parseValue = (depth: number): number | null => {
    if (depth > 512) return pos;
    skipWs();
    if (pos >= len) return pos;
    const code = raw.charCodeAt(pos);

    if (code === 123) {
      // '{'
      pos += 1;
      skipWs();
      if (pos < len && raw.charCodeAt(pos) === 125) {
        pos += 1;
        return null;
      }
      while (pos < len) {
        skipWs();
        if (pos >= len || raw.charCodeAt(pos) !== 34) return pos;
        const keyErr = parseString();
        if (keyErr !== null) return keyErr;
        skipWs();
        if (pos >= len || raw.charCodeAt(pos) !== 58) return pos;
        pos += 1;
        const valErr = parseValue(depth + 1);
        if (valErr !== null) return valErr;
        skipWs();
        if (pos >= len) return pos;
        if (raw.charCodeAt(pos) === 44) {
          pos += 1;
          continue;
        }
        if (raw.charCodeAt(pos) === 125) {
          pos += 1;
          return null;
        }
        return pos;
      }
      return len;
    }

    if (code === 91) {
      // '['
      pos += 1;
      skipWs();
      if (pos < len && raw.charCodeAt(pos) === 93) {
        pos += 1;
        return null;
      }
      while (pos < len) {
        const valErr = parseValue(depth + 1);
        if (valErr !== null) return valErr;
        skipWs();
        if (pos >= len) return pos;
        if (raw.charCodeAt(pos) === 44) {
          pos += 1;
          continue;
        }
        if (raw.charCodeAt(pos) === 93) {
          pos += 1;
          return null;
        }
        return pos;
      }
      return len;
    }

    if (code === 34) return parseString();
    if (code === 45 || (code >= 48 && code <= 57)) return parseNumber();
    if (code === 116) return parseLiteral("true");
    if (code === 102) return parseLiteral("false");
    if (code === 110) return parseLiteral("null");
    return pos;
  };

  const errPos = parseValue(0);
  if (errPos !== null) return errPos;
  skipWs();
  return pos < len ? pos : null;
}

export function extractJsonError(raw: string, error: unknown): JsonErrorDetail {
  const rawMessage =
    error instanceof Error ? error.message : "Cú pháp JSON không hợp lệ.";

  const lineColMatch = LINE_COL_REGEX.exec(rawMessage);
  if (lineColMatch) {
    const line = Number.parseInt(lineColMatch[1], 10);
    const column = Number.parseInt(lineColMatch[2], 10);
    const posMatch = POSITION_REGEX.exec(rawMessage);
    const position = posMatch ? Number.parseInt(posMatch[1], 10) : null;
    return {
      message: rawMessage,
      line: Number.isNaN(line) ? null : line,
      column: Number.isNaN(column) ? null : column,
      position: position !== null && !Number.isNaN(position) ? position : null,
    };
  }

  const positionMatch = POSITION_REGEX.exec(rawMessage);
  if (positionMatch) {
    const position = Number.parseInt(positionMatch[1], 10);
    if (!Number.isNaN(position)) {
      const { line, column } = positionToLineColumn(raw, position);
      return {
        message: rawMessage,
        line,
        column,
        position,
      };
    }
  }

  const fallbackPosition = findJsonSyntaxErrorPosition(raw);
  if (fallbackPosition !== null) {
    const { line, column } = positionToLineColumn(raw, fallbackPosition);
    return {
      message: rawMessage,
      line,
      column,
      position: fallbackPosition,
    };
  }

  return {
    message: rawMessage,
    line: null,
    column: null,
    position: null,
  };
}

function measureJsonStructure(root: JsonValue): {
  totalKeys: number;
  totalValues: number;
  maxDepth: number;
} {
  let totalKeys = 0;
  let totalValues = 0;
  let maxDepth = 0;

  const stack: Array<{ node: JsonValue; depth: number }> = [
    { node: root, depth: 1 },
  ];

  while (stack.length > 0) {
    const current = stack.pop();
    if (!current) continue;

    totalValues += 1;
    if (current.depth > maxDepth) {
      maxDepth = current.depth;
    }

    const { node, depth } = current;
    if (Array.isArray(node)) {
      for (let i = node.length - 1; i >= 0; i -= 1) {
        stack.push({ node: node[i], depth: depth + 1 });
      }
    } else if (isJsonObject(node)) {
      const keys = Object.keys(node);
      totalKeys += keys.length;
      for (let i = keys.length - 1; i >= 0; i -= 1) {
        stack.push({ node: node[keys[i]], depth: depth + 1 });
      }
    }
  }

  return { totalKeys, totalValues, maxDepth };
}

export function analyzeJson(
  raw: string,
  options: { indent: IndentOption; sortKeys: boolean },
): JsonParseResult {
  if (!raw.trim()) {
    return { status: "empty" };
  }

  const inputBytes = getUtf8ByteLength(raw);

  let parsed: JsonValue;
  try {
    parsed = JSON.parse(raw) as JsonValue;
  } catch (error) {
    return {
      status: "error",
      error: extractJsonError(raw, error),
      inputBytes,
      inputLines: countLines(raw),
    };
  }

  const normalized = options.sortKeys ? sortJsonKeysDeep(parsed) : parsed;
  const formatted = JSON.stringify(
    normalized,
    null,
    getIndentValue(options.indent),
  );
  const minified = JSON.stringify(normalized);
  const structure = measureJsonStructure(normalized);

  return {
    status: "valid",
    value: normalized,
    formatted,
    minified,
    stats: {
      inputBytes,
      outputBytes: getUtf8ByteLength(formatted),
      minifiedBytes: getUtf8ByteLength(minified),
      lines: countLines(formatted),
      totalKeys: structure.totalKeys,
      totalValues: structure.totalValues,
      maxDepth: structure.maxDepth,
      rootType: getJsonValueType(normalized),
    },
  };
}

export function tokenizeJsonLine(line: string): JsonToken[] {
  if (!line) return [];

  const tokens: JsonToken[] = [];
  JSON_TOKEN_REGEX.lastIndex = 0;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = JSON_TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        type: "punctuation",
        value: line.slice(lastIndex, match.index),
      });
    }

    if (match[1] !== undefined) {
      if (match[2] !== undefined) {
        tokens.push({ type: "key", value: match[1] });
        tokens.push({ type: "punctuation", value: match[2] });
      } else {
        tokens.push({ type: "string", value: match[1] });
      }
    } else if (match[3] !== undefined) {
      tokens.push({ type: "boolean", value: match[3] });
    } else if (match[4] !== undefined) {
      tokens.push({ type: "null", value: match[4] });
    } else if (match[5] !== undefined) {
      tokens.push({ type: "number", value: match[5] });
    } else if (match[6] !== undefined) {
      tokens.push({ type: "punctuation", value: match[6] });
    } else if (match[7] !== undefined) {
      tokens.push({ type: "whitespace", value: match[7] });
    }

    lastIndex = JSON_TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push({
      type: "punctuation",
      value: line.slice(lastIndex),
    });
  }

  return tokens;
}

export function formatJsonPath(segments: Array<string | number>): string {
  let path = "$";
  for (const segment of segments) {
    if (typeof segment === "number") {
      path += `[${segment}]`;
    } else if (IDENTIFIER_KEY_REGEX.test(segment)) {
      path += `.${segment}`;
    } else {
      path += `[${JSON.stringify(segment)}]`;
    }
  }
  return path;
}

export function tryUnescapeJson(
  raw: string,
  indent: IndentOption,
): { ok: true; formatted: string } | { ok: false; message: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, message: "Chưa có nội dung để giải mã." };
  }

  try {
    const firstPass = JSON.parse(trimmed) as unknown;
    if (typeof firstPass === "string") {
      const innerParsed = JSON.parse(firstPass) as JsonValue;
      return {
        ok: true,
        formatted: JSON.stringify(innerParsed, null, getIndentValue(indent)),
      };
    }
  } catch {
    // Fallback below for unquoted escaped payloads like {\"a\":1}
  }

  try {
    const directWrapped = JSON.parse(`"${trimmed}"`) as string;
    const innerParsed = JSON.parse(directWrapped) as JsonValue;
    return {
      ok: true,
      formatted: JSON.stringify(innerParsed, null, getIndentValue(indent)),
    };
  } catch {
    return {
      ok: false,
      message:
        "Nội dung không phải là chuỗi JSON bị escape (ví dụ: \"{\\\"key\\\": 1}\").",
    };
  }
}

export function escapeJsonAsString(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  try {
    const parsed = JSON.parse(trimmed) as JsonValue;
    return JSON.stringify(JSON.stringify(parsed));
  } catch {
    return JSON.stringify(raw);
  }
}

export function jsonNodeMatchesSearch(
  key: string | number | null,
  value: JsonValue,
  normalizedQuery: string,
): boolean {
  if (!normalizedQuery) return true;

  if (key !== null && String(key).toLowerCase().includes(normalizedQuery)) {
    return true;
  }

  if (value === null) {
    return "null".includes(normalizedQuery);
  }

  if (typeof value !== "object") {
    return String(value).toLowerCase().includes(normalizedQuery);
  }

  const stack: JsonValue[] = [value];
  while (stack.length > 0) {
    const current = stack.pop();
    if (current === undefined) continue;

    if (current === null) {
      if ("null".includes(normalizedQuery)) return true;
      continue;
    }

    if (typeof current !== "object") {
      if (String(current).toLowerCase().includes(normalizedQuery)) return true;
      continue;
    }

    if (Array.isArray(current)) {
      for (let i = 0; i < current.length; i += 1) {
        stack.push(current[i]);
      }
    } else {
      for (const [childKey, childValue] of Object.entries(current)) {
        if (childKey.toLowerCase().includes(normalizedQuery)) return true;
        stack.push(childValue);
      }
    }
  }

  return false;
}
