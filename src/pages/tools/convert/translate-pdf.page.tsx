import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  ArrowLeftRight,
  Languages,
  Sparkles,
} from "lucide-react";
import {
  TRANSLATE_LANGUAGES,
  useTranslatePdfMutation,
  type PdfTranslateLayout,
  type TranslationEngine,
} from "@/apis/convert.api";
import { Converter } from "./components/converter.compound";
import { useConverter } from "./components/converter.context";

const ALLOWED_EXTENSIONS = [".pdf"] as const;

const LAYOUT_OPTIONS: ReadonlyArray<{
  value: PdfTranslateLayout;
  label: string;
}> = [
  { value: "preserve", label: "Giữ bố cục gốc" },
  { value: "clean", label: "Văn bản sạch" },
];

const ENGINE_OPTIONS: ReadonlyArray<{
  value: TranslationEngine;
  label: string;
}> = [
  { value: "auto", label: "Tự động" },
  { value: "google", label: "Google" },
  { value: "gemini", label: "Gemini AI" },
];

function parseOptionalPositiveInt(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const parsed = Number.parseInt(trimmed, 10);
  if (Number.isNaN(parsed) || parsed < 1) return undefined;
  return parsed;
}

function TranslatePdfContent() {
  const { state, actions } = useConverter();
  const mutation = useTranslatePdfMutation();

  const [sourceLang, setSourceLang] = useState("auto");
  const [targetLang, setTargetLang] = useState("vi");
  const [layoutMode, setLayoutMode] = useState<PdfTranslateLayout>("preserve");
  const [engine, setEngine] = useState<TranslationEngine>("auto");
  const [startPageText, setStartPageText] = useState("");
  const [endPageText, setEndPageText] = useState("");

  const startPage = parseOptionalPositiveInt(startPageText);
  const endPage = parseOptionalPositiveInt(endPageText);
  const hasInvalidPageRange =
    startPage !== undefined && endPage !== undefined && endPage < startPage;
  const isSameLanguage = sourceLang !== "auto" && sourceLang === targetLang;

  const translateCap = state.health?.converters?.translate_pdf;
  const geminiConfigured = translateCap?.gemini_configured ?? false;
  const geminiBlocked =
    !state.isCheckingHealth &&
    !state.isApiOffline &&
    engine === "gemini" &&
    !geminiConfigured;

  const handleSwapLanguages = () => {
    if (sourceLang === "auto") return;
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
  };

  const handleLayoutChange = (value: string) => {
    if (value === "preserve" || value === "clean") {
      setLayoutMode(value);
    }
  };

  const handleEngineChange = (value: string) => {
    if (value === "auto" || value === "google" || value === "gemini") {
      setEngine(value);
    }
  };

  const handleSubmit = () => {
    if (hasInvalidPageRange || isSameLanguage || geminiBlocked) return;
    void actions.runConversion((file) =>
      mutation.mutateAsync({
        file,
        sourceLang,
        targetLang,
        engine,
        layoutMode,
        startPage,
        endPage,
      }),
    );
  };

  return (
    <Converter.Frame>
      <Converter.Header>
        <Badge variant="outline">PyMuPDF (fitz)</Badge>
        <Badge variant="secondary">Google Translate (Miễn phí)</Badge>
        <Badge variant={geminiConfigured ? "secondary" : "outline"}>
          <Sparkles data-icon="inline-start" />
          Gemini API: {geminiConfigured ? "Đã cấu hình" : "Chưa đặt key"}
        </Badge>
      </Converter.Header>

      <Converter.Workspace>
        <Converter.Dropzone />

        <Converter.OptionsCard
          title="Tùy chọn dịch PDF"
          description="Chọn cặp ngôn ngữ, kiểu giữ bố cục và engine dịch thuật"
        >
          <Converter.OptionsBody>
            <FieldGroup>
              <FieldSet>
                <FieldLegend variant="label">Ngôn ngữ dịch</FieldLegend>
                <div className="flex items-end gap-2">
                  <Field
                    className="min-w-0 flex-1"
                    data-invalid={isSameLanguage || undefined}
                  >
                    <FieldLabel htmlFor="translate-source-lang">
                      Ngôn ngữ nguồn
                    </FieldLabel>
                    <Select value={sourceLang} onValueChange={setSourceLang}>
                      <SelectTrigger
                        id="translate-source-lang"
                        className="w-full"
                        aria-invalid={isSameLanguage || undefined}
                      >
                        <SelectValue placeholder="Chọn ngôn ngữ nguồn" />
                      </SelectTrigger>
                      <SelectContent position="popper">
                        <SelectGroup>
                          <SelectItem value="auto">
                            Tự động nhận diện
                          </SelectItem>
                          {TRANSLATE_LANGUAGES.map((lang) => (
                            <SelectItem key={lang.code} value={lang.code}>
                              {lang.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>

                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    disabled={sourceLang === "auto"}
                    onClick={handleSwapLanguages}
                    title="Đổi chiều ngôn ngữ"
                    aria-label="Đổi chiều ngôn ngữ"
                  >
                    <ArrowLeftRight />
                  </Button>

                  <Field
                    className="min-w-0 flex-1"
                    data-invalid={isSameLanguage || undefined}
                  >
                    <FieldLabel htmlFor="translate-target-lang">
                      Ngôn ngữ đích
                    </FieldLabel>
                    <Select value={targetLang} onValueChange={setTargetLang}>
                      <SelectTrigger
                        id="translate-target-lang"
                        className="w-full"
                        aria-invalid={isSameLanguage || undefined}
                      >
                        <SelectValue placeholder="Chọn ngôn ngữ đích" />
                      </SelectTrigger>
                      <SelectContent position="popper">
                        <SelectGroup>
                          {TRANSLATE_LANGUAGES.map((lang) => (
                            <SelectItem key={lang.code} value={lang.code}>
                              {lang.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
                {isSameLanguage ? (
                  <FieldError>
                    Ngôn ngữ nguồn và ngôn ngữ đích không được giống nhau.
                  </FieldError>
                ) : null}
              </FieldSet>

              <Field>
                <FieldLabel id="translate-layout-label">
                  Bố cục PDF sau khi dịch
                </FieldLabel>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  size="sm"
                  spacing={0}
                  aria-labelledby="translate-layout-label"
                  value={layoutMode}
                  onValueChange={handleLayoutChange}
                >
                  {LAYOUT_OPTIONS.map((option) => (
                    <ToggleGroupItem key={option.value} value={option.value}>
                      {option.label}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
                <FieldDescription>
                  {layoutMode === "preserve"
                    ? "Giữ nguyên hình ảnh, bảng biểu và tọa độ gốc; tự căn cỡ chữ tiếng Việt vào khung."
                    : "Tạo file PDF A4 mới sạch sẽ theo từng trang, dễ đọc và không bị tràn chữ khi bản dịch dài."}
                </FieldDescription>
              </Field>

              <Field>
                <FieldLabel id="translate-engine-label">Engine dịch</FieldLabel>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  size="sm"
                  spacing={0}
                  aria-labelledby="translate-engine-label"
                  value={engine}
                  onValueChange={handleEngineChange}
                >
                  {ENGINE_OPTIONS.map((option) => (
                    <ToggleGroupItem key={option.value} value={option.value}>
                      {option.label}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
                <FieldDescription>
                  {engine === "auto"
                    ? geminiConfigured
                      ? "Tự động sử dụng Gemini AI (đã phát hiện GEMINI_API_KEY)."
                      : "Tự động sử dụng Google Translate miễn phí (chưa cấu hình GEMINI_API_KEY)."
                    : engine === "google"
                      ? "Dịch trực tiếp qua Google Translate miễn phí, không cần API key."
                      : "Dịch theo ngữ cảnh chất lượng cao bằng Gemini API."}
                </FieldDescription>
              </Field>

              <FieldSet>
                <FieldLegend variant="label">
                  Phạm vi trang (tùy chọn)
                </FieldLegend>
                <div className="grid grid-cols-2 gap-3">
                  <Field data-invalid={hasInvalidPageRange || undefined}>
                    <FieldLabel htmlFor="tpdf-start-page">Từ trang</FieldLabel>
                    <Input
                      id="tpdf-start-page"
                      type="number"
                      min={1}
                      placeholder="1"
                      value={startPageText}
                      onChange={(e) => setStartPageText(e.target.value)}
                      aria-invalid={hasInvalidPageRange || undefined}
                    />
                  </Field>
                  <Field data-invalid={hasInvalidPageRange || undefined}>
                    <FieldLabel htmlFor="tpdf-end-page">Đến trang</FieldLabel>
                    <Input
                      id="tpdf-end-page"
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

            {geminiBlocked ? (
              <Alert variant="destructive">
                <AlertTriangle />
                <AlertTitle>Chưa cấu hình GEMINI_API_KEY</AlertTitle>
                <AlertDescription>
                  Thêm <code className="font-mono">GEMINI_API_KEY</code> vào{" "}
                  <code className="font-mono">backend/.env</code> hoặc chuyển
                  sang chế độ &ldquo;Tự động&rdquo; / &ldquo;Google&rdquo;.
                </AlertDescription>
              </Alert>
            ) : null}
          </Converter.OptionsBody>

          <Converter.OptionsFooter>
            <Converter.SubmitButton
              label="Dịch và tải PDF"
              pendingLabel="Đang dịch nội dung PDF..."
              disabled={hasInvalidPageRange || isSameLanguage || geminiBlocked}
              onClick={handleSubmit}
            />
          </Converter.OptionsFooter>
        </Converter.OptionsCard>
      </Converter.Workspace>

      <Converter.History />
    </Converter.Frame>
  );
}

export default function TranslatePdfPage() {
  return (
    <Converter.LocalProvider
      kind="translate-pdf"
      kindLabel="Dịch PDF"
      title="Dịch tài liệu PDF"
      description="Dịch nội dung PDF sang tiếng Việt hoặc ngôn ngữ khác, hỗ trợ giữ bố cục gốc hoặc xuất bản sạch dễ đọc."
      acceptAttr=".pdf,application/pdf"
      allowedExtensions={ALLOWED_EXTENSIONS}
      outputExtension=".pdf"
      icon={Languages}
    >
      <TranslatePdfContent />
    </Converter.LocalProvider>
  );
}
