import { useCallback, useEffect, useState } from "react";
import type { KhttsParams } from "./types";
import {
  exportKhttsToWord,
  generateKhttsBlob,
} from "./export-khtts.util";
import { KhttsToolbar } from "./components/khtts-toolbar.component";
import { KhttsPreview } from "./components/khtts-preview.component";
import { toast } from "sonner";

const DEFAULT_PARAMS: KhttsParams = {
  month: 7, // Mặc định tháng 07 theo mẫu tài liệu gốc kt_ttks.docx
  year: 2026, // Mặc định năm 2026 theo mẫu tài liệu gốc kt_ttks.docx
};

export default function KhttsPage() {
  const getDefaultParams = (): KhttsParams => {
    const now = new Date();
    return {
      month: now.getMonth() + 1, // getMonth() trả về 0–11 nên cần +1
      year: now.getFullYear(),
    };
  };
  const [params, setParams] = useState<KhttsParams>(getDefaultParams);
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
  const [isGeneratingBlob, setIsGeneratingBlob] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  // Sinh blob xem trước mỗi khi params thay đổi (có debounce)
  useEffect(() => {
    let active = true;

    async function updateBlob() {
      setIsGeneratingBlob(true);
      try {
        const blob = await generateKhttsBlob(params);
        if (active) {
          setPreviewBlob(blob);
        }
      } catch (err) {
        console.error("Lỗi sinh Blob preview:", err);
      } finally {
        if (active) {
          setIsGeneratingBlob(false);
        }
      }
    }

    const timer = setTimeout(updateBlob, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [params]);

  // Đặt lại các thông số về mặc định
  const handleReset = useCallback(() => {
    setParams(DEFAULT_PARAMS);
    toast.info("Đã khôi phục các thông số mẫu mặc định.");
  }, []);

  // Thay đổi từng tham số
  const handleChangeParams = useCallback((newParams: Partial<KhttsParams>) => {
    setParams((prev) => ({ ...prev, ...newParams }));
  }, []);

  // Xuất file Word (.docx)
  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportKhttsToWord(params);
      const monthStr = params.month < 10 ? `0${params.month}` : `${params.month}`;
      toast.success(
        `Đã xuất thành công Kế hoạch tuần tra kiểm soát tháng ${monthStr}/${params.year}!`,
      );
    } catch (err) {
      console.error("Lỗi xuất file docx:", err);
      toast.error("Xuất file Word thất bại. Vui lòng thử lại!");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6 max-w-7xl mx-auto w-full">
      {/* Thanh công cụ điều khiển & tham số */}
      <KhttsToolbar
        params={params}
        onChangeParams={handleChangeParams}
        onReset={handleReset}
        onExport={handleExport}
        isExporting={isExporting}
        isGeneratingBlob={isGeneratingBlob}
      />

      {/* Vùng xem trước tài liệu Word dùng docx-preview */}
      <KhttsPreview blob={previewBlob} isLoading={isGeneratingBlob} />
    </div>
  );
}
