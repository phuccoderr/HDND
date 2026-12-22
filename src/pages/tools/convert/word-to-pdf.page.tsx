import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  FileText,
  Info,
} from "lucide-react";
import { useWordToPdfMutation } from "@/apis/convert.api";
import { Converter } from "./components/converter.compound";
import { useConverter } from "./components/converter.context";

const ALLOWED_EXTENSIONS = [".docx", ".doc"] as const;

function WordToPdfContent() {
  const { state, actions } = useConverter();
  const mutation = useWordToPdfMutation();

  const capability = state.health?.converters?.word_to_pdf;
  const engineMissing =
    !state.isCheckingHealth &&
    !state.isApiOffline &&
    capability?.available === false;

  const engineLabel =
    capability?.engine === "libreoffice"
      ? "LibreOffice Headless"
      : capability?.engine === "word_com"
        ? "Microsoft Word (Windows COM)"
        : "Chưa phát hiện engine";

  const handleSubmit = () => {
    void actions.runConversion((file) => mutation.mutateAsync(file));
  };

  return (
    <Converter.Frame>
      <Converter.Header>
        <Badge variant={engineMissing ? "destructive" : "outline"}>
          <Cpu data-icon="inline-start" />
          Engine: {engineLabel}
        </Badge>
        <Badge variant="outline">Đầu vào: .docx, .doc</Badge>
        <Badge variant="outline">Đầu ra: .pdf</Badge>
      </Converter.Header>

      <Converter.Workspace>
        <Converter.Dropzone />

        <Converter.OptionsCard
          title="Thông tin chuyển đổi"
          description="Giữ nguyên định dạng trang, bảng biểu và font tiếng Việt"
        >
          <Converter.OptionsBody>
            <Alert>
              <Info />
              <AlertTitle>Cơ chế xử lý tự động</AlertTitle>
              <AlertDescription>
                Backend ưu tiên dùng LibreOffice Headless (tích hợp sẵn trong
                Docker) và tự động fallback sang Microsoft Word trên Windows nếu
                chưa cài LibreOffice.
              </AlertDescription>
            </Alert>

            <div className="flex flex-col gap-2 rounded-lg border bg-muted/20 p-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-2 text-foreground">
                <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                <span>Giữ chuẩn lề trang, tiêu đề đầu/cuối trang và số trang</span>
              </div>
              <div className="flex items-center gap-2 text-foreground">
                <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                <span>Bảo toàn bảng biểu, hình ảnh nhúng và chữ ký số tĩnh</span>
              </div>
              <div className="flex items-center gap-2 text-foreground">
                <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                <span>Hỗ trợ đầy đủ bộ dấu tiếng Việt UTF-8</span>
              </div>
            </div>

            {engineMissing ? (
              <Alert variant="destructive">
                <AlertTriangle />
                <AlertTitle>Thiếu LibreOffice hoặc Microsoft Word</AlertTitle>
                <AlertDescription>
                  Máy chủ hiện chưa có LibreOffice trong PATH hoặc Microsoft
                  Word. Vui lòng cài LibreOffice hoặc chạy backend bằng Docker.
                </AlertDescription>
              </Alert>
            ) : null}
          </Converter.OptionsBody>

          <Converter.OptionsFooter>
            <Converter.SubmitButton
              label="Chuyển đổi sang PDF"
              pendingLabel="Đang chuyển Word sang PDF..."
              disabled={engineMissing}
              onClick={handleSubmit}
            />
          </Converter.OptionsFooter>
        </Converter.OptionsCard>
      </Converter.Workspace>

      <Converter.History />
    </Converter.Frame>
  );
}

export default function WordToPdfPage() {
  return (
    <Converter.LocalProvider
      kind="word-to-pdf"
      kindLabel="Word → PDF"
      title="Chuyển đổi Word sang PDF"
      description="Xuất tệp Word (.docx, .doc) sang định dạng PDF chuẩn in ấn, giữ nguyên bố cục và bảng biểu."
      acceptAttr=".docx,.doc,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword"
      allowedExtensions={ALLOWED_EXTENSIONS}
      outputExtension=".pdf"
      icon={FileText}
    >
      <WordToPdfContent />
    </Converter.LocalProvider>
  );
}
