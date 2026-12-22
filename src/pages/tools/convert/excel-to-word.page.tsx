import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { FileSpreadsheet } from "lucide-react";
import {
  useExcelToWordMutation,
  type PageOrientation,
} from "@/apis/convert.api";
import { Converter } from "./components/converter.compound";
import { useConverter } from "./components/converter.context";

const ALLOWED_EXTENSIONS = [".xlsx", ".xlsm"] as const;

const ORIENTATION_OPTIONS: ReadonlyArray<{
  value: PageOrientation;
  label: string;
}> = [
  { value: "auto", label: "Tự động" },
  { value: "portrait", label: "Khổ dọc" },
  { value: "landscape", label: "Khổ ngang" },
];

function ExcelToWordContent() {
  const { actions } = useConverter();
  const mutation = useExcelToWordMutation();

  const [orientation, setOrientation] = useState<PageOrientation>("auto");
  const [includeSheetTitles, setIncludeSheetTitles] = useState(true);
  const [preserveMergedCells, setPreserveMergedCells] = useState(true);
  const [repeatHeaderRow, setRepeatHeaderRow] = useState(true);

  const handleOrientationChange = (value: string) => {
    if (value === "auto" || value === "portrait" || value === "landscape") {
      setOrientation(value);
    }
  };

  const handleSubmit = () => {
    void actions.runConversion((file) =>
      mutation.mutateAsync({
        file,
        orientation,
        includeSheetTitles,
        preserveMergedCells,
        repeatHeaderRow,
      }),
    );
  };

  return (
    <Converter.Frame>
      <Converter.Header>
        <Badge variant="outline">Engine: openpyxl + python-docx</Badge>
        <Badge variant="outline">Tự xoay khổ ngang bảng rộng</Badge>
        <Badge variant="outline">Giữ ô gộp (Merged cells)</Badge>
      </Converter.Header>

      <Converter.Workspace>
        <Converter.Dropzone />

        <Converter.OptionsCard
          title="Tùy chọn bảng Word"
          description="Tùy chỉnh hướng giấy và định dạng bảng xuất từ từng sheet"
        >
          <Converter.OptionsBody>
            <FieldGroup>
              <Field>
                <FieldLabel id="excel-orientation-label">
                  Hướng giấy A4
                </FieldLabel>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  size="sm"
                  spacing={0}
                  aria-labelledby="excel-orientation-label"
                  value={orientation}
                  onValueChange={handleOrientationChange}
                >
                  {ORIENTATION_OPTIONS.map((option) => (
                    <ToggleGroupItem key={option.value} value={option.value}>
                      {option.label}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
                <FieldDescription>
                  {orientation === "auto"
                    ? "Tự động xoay sang khổ ngang (Landscape) cho sheet từ 7 cột trở lên để tránh vỡ bảng."
                    : orientation === "landscape"
                      ? "Xuất toàn bộ các sheet theo khổ giấy ngang (A4 297×210 mm)."
                      : "Xuất toàn bộ các sheet theo khổ giấy dọc (A4 210×297 mm)."}
                </FieldDescription>
              </Field>

              <FieldSet>
                <FieldLegend variant="label">Định dạng bảng dữ liệu</FieldLegend>
                <FieldGroup className="gap-3">
                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldLabel htmlFor="excel-sheet-titles">
                        Hiển thị tên từng sheet
                      </FieldLabel>
                      <FieldDescription>
                        Chèn tiêu đề tên sheet phía trên mỗi bảng trong file Word.
                      </FieldDescription>
                    </FieldContent>
                    <Switch
                      id="excel-sheet-titles"
                      size="sm"
                      checked={includeSheetTitles}
                      onCheckedChange={setIncludeSheetTitles}
                    />
                  </Field>

                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldLabel htmlFor="excel-merged-cells">
                        Giữ nguyên ô gộp (Merged cells)
                      </FieldLabel>
                      <FieldDescription>
                        Tái tạo lại đúng các vùng gộp ô ngang/dọc từ Excel.
                      </FieldDescription>
                    </FieldContent>
                    <Switch
                      id="excel-merged-cells"
                      size="sm"
                      checked={preserveMergedCells}
                      onCheckedChange={setPreserveMergedCells}
                    />
                  </Field>

                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldLabel htmlFor="excel-repeat-header">
                        Lặp dòng tiêu đề bảng
                      </FieldLabel>
                      <FieldDescription>
                        Tự động lặp lại dòng đầu tiên khi bảng dữ liệu dài sang
                        trang mới.
                      </FieldDescription>
                    </FieldContent>
                    <Switch
                      id="excel-repeat-header"
                      size="sm"
                      checked={repeatHeaderRow}
                      onCheckedChange={setRepeatHeaderRow}
                    />
                  </Field>
                </FieldGroup>
              </FieldSet>
            </FieldGroup>
          </Converter.OptionsBody>

          <Converter.OptionsFooter>
            <Converter.SubmitButton
              label="Chuyển đổi sang Word (.docx)"
              pendingLabel="Đang chuyển Excel sang Word..."
              onClick={handleSubmit}
            />
          </Converter.OptionsFooter>
        </Converter.OptionsCard>
      </Converter.Workspace>

      <Converter.History />
    </Converter.Frame>
  );
}

export default function ExcelToWordPage() {
  return (
    <Converter.LocalProvider
      kind="excel-to-word"
      kindLabel="Excel → Word"
      title="Chuyển đổi Excel sang Word"
      description="Xuất các bảng tính Excel (.xlsx) thành bảng Word (.docx) chỉnh sửa trực tiếp, giữ ô gộp và tự căn độ rộng cột."
      acceptAttr=".xlsx,.xlsm,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      allowedExtensions={ALLOWED_EXTENSIONS}
      outputExtension=".docx"
      icon={FileSpreadsheet}
    >
      <ExcelToWordContent />
    </Converter.LocalProvider>
  );
}
