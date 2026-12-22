import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  AlertTriangle,
  FileType2,
  ScanText,
} from "lucide-react";
import {
  OCR_LANGUAGES,
  usePdfToWordMutation,
  type OcrMode,
} from "@/apis/convert.api";
import { Converter } from "./components/converter.compound";
import { useConverter } from "./components/converter.context";

const ALLOWED_EXTENSIONS = [".pdf"] as const;

const OCR_MODE_OPTIONS: ReadonlyArray<{ value: OcrMode; label: string }> = [
  { value: "auto", label: "Tự động" },
  { value: "off", label: "Tắt" },
  { value: "force", label: "Bắt buộc OCR" },
];

function parseOptionalPositiveInt(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const parsed = Number.parseInt(trimmed, 10);
  if (Number.isNaN(parsed) || parsed < 1) return undefined;
  return parsed;
}

function PdfToWordContent() {
  const { state, actions } = useConverter();
  const mutation = usePdfToWordMutation();

  const [ocrMode, setOcrMode] = useState<OcrMode>("auto");
  const [ocrLang, setOcrLang] = useState("vie+eng");
  const [startPageText, setStartPageText] = useState("");
  const [endPageText, setEndPageText] = useState("");

  const startPage = parseOptionalPositiveInt(startPageText);
  const endPage = parseOptionalPositiveInt(endPageText);
  const hasInvalidPageRange =
    startPage !== undefined && endPage !== undefined && endPage < startPage;

  const ocrAvailable = state.health?.converters?.pdf_to_word.ocr_available;
  const forceOcrBlocked =
    !state.isCheckingHealth &&
    !state.isApiOffline &&
    ocrMode === "force" &&
    ocrAvailable === false;

  const handleOcrModeChange = (value: string) => {
    if (value === "auto" || value === "off" || value === "force") {
      setOcrMode(value);
    }
  };

  const handleSubmit = () => {
    if (hasInvalidPageRange) return;
    void actions.runConversion((file) =>
      mutation.mutateAsync({
        file,
        ocrMode,
        ocrLang,
        startPage,
        endPage,
      }),
    );
  };

  return (
    <Converter.Frame>
      <Converter.Header>
        <Badge variant="outline">Engine: pdf2docx</Badge>
        <Badge variant={ocrAvailable ? "secondary" : "outline"}>
          <ScanText data-icon="inline-start" />
          OCR Tesseract: {ocrAvailable ? "Sẵn sàng" : "Chưa cài"}
        </Badge>
        <Badge variant="outline">Đầu ra: .docx</Badge>
      </Converter.Header>

      <Converter.Workspace>
        <Converter.Dropzone />

        <Converter.OptionsCard
          title="Tùy chọn PDF sang Word"
          description="Cấu hình nhận dạng OCR cho PDF scan và phạm vi trang"
        >
          <Converter.OptionsBody>
            <FieldGroup>
              <Field>
                <FieldLabel id="pdf-ocr-mode-label">
                  Chế độ OCR (PDF ảnh scan)
                </FieldLabel>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  size="sm"
                  spacing={0}
                  aria-labelledby="pdf-ocr-mode-label"
                  value={ocrMode}
                  onValueChange={handleOcrModeChange}
                >
                  {OCR_MODE_OPTIONS.map((option) => (
                    <ToggleGroupItem key={option.value} value={option.value}>
                      {option.label}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
                <FieldDescription>
                  {ocrMode === "auto"
                    ? "Tự động dùng pdf2docx cho PDF có chữ và chuyển sang OCR nếu phát hiện PDF scan."
                    : ocrMode === "off"
                      ? "Chỉ dùng pdf2docx để giữ bố cục gốc (nhanh nhất cho PDF văn bản)."
                      : "Luôn nhận dạng chữ bằng Tesseract OCR (dùng khi PDF toàn ảnh chụp/scan)."}
                </FieldDescription>
              </Field>

              {ocrMode !== "off" ? (
                <Field>
                  <FieldLabel htmlFor="pdf-ocr-lang">Ngôn ngữ OCR</FieldLabel>
                  <Select value={ocrLang} onValueChange={setOcrLang}>
                    <SelectTrigger id="pdf-ocr-lang" className="w-full">
                      <SelectValue placeholder="Chọn ngôn ngữ OCR" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      <SelectGroup>
                        {OCR_LANGUAGES.map((lang) => (
                          <SelectItem key={lang.code} value={lang.code}>
                            {lang.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              ) : null}

              <FieldSet>
                <FieldLegend variant="label">
                  Phạm vi trang (tùy chọn)
                </FieldLegend>
                <FieldDescription>
                  Để trống để chuyển đổi toàn bộ các trang trong tệp PDF.
                </FieldDescription>
                <div className="grid grid-cols-2 gap-3">
                  <Field data-invalid={hasInvalidPageRange || undefined}>
                    <FieldLabel htmlFor="p2w-start-page">Từ trang</FieldLabel>
                    <Input
                      id="p2w-start-page"
                      type="number"
                      min={1}
                      placeholder="1"
                      value={startPageText}
                      onChange={(e) => setStartPageText(e.target.value)}
                      aria-invalid={hasInvalidPageRange || undefined}
                    />
                  </Field>
                  <Field data-invalid={hasInvalidPageRange || undefined}>
                    <FieldLabel htmlFor="p2w-end-page">Đến trang</FieldLabel>
                    <Input
                      id="p2w-end-page"
                      type="number"
                      min={1}
                      placeholder="Cuối"
                      value={endPageText}
                      onChange={(e) => setEndPageText(e.target.value)}
                      aria-invalid={hasInvalidPageRange || undefined}
                    />
                  </Field>
                </div>
                {hasInvalidPageRange ? (
                  <FieldError>
                    Trang kết thúc phải lớn hơn hoặc bằng trang bắt đầu.
                  </FieldError>
                ) : null}
              </FieldSet>
            </FieldGroup>

            {forceOcrBlocked ? (
              <Alert variant="destructive">
                <AlertTriangle />
                <AlertTitle>Chưa cài đặt Tesseract OCR trên máy chủ</AlertTitle>
                <AlertDescription>
                  Hãy chuyển sang chế độ &ldquo;Tự động&rdquo; hoặc cài đặt
                  Tesseract OCR (hoặc chạy backend qua Docker).
                </AlertDescription>
              </Alert>
            ) : null}
          </Converter.OptionsBody>

          <Converter.OptionsFooter>
            <Converter.SubmitButton
              label="Chuyển đổi sang Word (.docx)"
              pendingLabel="Đang chuyển PDF sang Word..."
              disabled={hasInvalidPageRange || forceOcrBlocked}
              onClick={handleSubmit}
            />
          </Converter.OptionsFooter>
        </Converter.OptionsCard>
      </Converter.Workspace>

      <Converter.History />
    </Converter.Frame>
  );
}

export default function PdfToWordPage() {
  return (
    <Converter.LocalProvider
      kind="pdf-to-word"
      kindLabel="PDF → Word"
      title="Chuyển đổi PDF sang Word"
      description="Chuyển tệp PDF sang tài liệu Word (.docx) chỉnh sửa được, hỗ trợ tự động nhận dạng OCR cho bản scan."
      acceptAttr=".pdf,application/pdf"
      allowedExtensions={ALLOWED_EXTENSIONS}
      outputExtension=".docx"
      icon={FileType2}
    >
      <PdfToWordContent />
    </Converter.LocalProvider>
  );
}
