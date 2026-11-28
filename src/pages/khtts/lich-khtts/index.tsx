import { useCallback, useEffect, useMemo, useState } from "react";
import { useEmployeesQuery } from "@/apis/employee.api";
import type { LichKhttsParams, LichKhttsRow } from "./types";
import {
  exportLichKhttsToWord,
  generateLichKhttsBlob,
  generateLichKhttsRows,
} from "./export-lich-khtts.util";
import { LichKhttsToolbar } from "./components/lich-khtts-toolbar.component";
import { LichKhttsPreview } from "./components/lich-khtts-preview.component";
import { LichKhttsTable } from "./components/lich-khtts-table.component";
import { toast } from "sonner";

export default function LichKhttsPage() {
  const { data: employees = [], isLoading: isLoadingEmployees } =
    useEmployeesQuery();

  const initialMonth = 11; // Mặc định tháng 11 theo mẫu tài liệu gốc
  const initialYear = 2026; // Mặc định năm 2026 theo mẫu tài liệu gốc

  const [params, setParams] = useState<LichKhttsParams>({
    month: initialMonth,
    year: initialYear,
    planNumber: "11/KH-PK04-Đ5",
    decisionNumber: "11/KH-PK02-Đ5",
    unitName: "Văn phòng Đoàn ĐBQH và HĐND TP. Cần Thơ",
    leaderName: "Vũ Quốc Ca",
    equipmentDefault: "Dùi cui, khóa số 8",
    shiftsPerDay: 4,
  });

  const [rows, setRows] = useState<LichKhttsRow[]>([]);
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
  const [isGeneratingBlob, setIsGeneratingBlob] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"preview" | "table">("preview");

  // Hàm sinh lại toàn bộ danh sách hàng dữ liệu
  const handleRegenerateRows = useCallback(() => {
    const newRows = generateLichKhttsRows(params.month, params.year, {
      shiftsPerDay: params.shiftsPerDay,
      employees,
      leaderName: params.leaderName,
      equipmentDefault: params.equipmentDefault,
    });
    setRows(newRows);
  }, [
    params.month,
    params.year,
    params.shiftsPerDay,
    params.leaderName,
    params.equipmentDefault,
    employees,
  ]);

  // Sinh dữ liệu ban đầu hoặc khi month/year/shiftsPerDay/employees thay đổi
  useEffect(() => {
    const newRows = generateLichKhttsRows(params.month, params.year, {
      shiftsPerDay: params.shiftsPerDay,
      employees,
      leaderName: params.leaderName,
      equipmentDefault: params.equipmentDefault,
    });
    setRows(newRows);
  }, [params.month, params.year, params.shiftsPerDay, employees]);

  // Cập nhật preview Blob mỗi khi rows hoặc params thay đổi
  useEffect(() => {
    let active = true;

    async function updateBlob() {
      if (rows.length === 0) return;
      setIsGeneratingBlob(true);
      try {
        const blob = await generateLichKhttsBlob({
          ...params,
          rows,
          employees,
        });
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

    const timer = setTimeout(updateBlob, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [params, rows, employees]);

  // Cập nhật từng hàng trong bảng
  const handleUpdateRow = useCallback(
    (index: number, updatedFields: Partial<LichKhttsRow>) => {
      setRows((prev) => {
        const next = [...prev];
        if (next[index]) {
          next[index] = { ...next[index], ...updatedFields };
        }
        return next;
      });
    },
    [],
  );

  // Xuất file Word
  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportLichKhttsToWord({
        ...params,
        rows,
        employees,
      });
      toast.success(
        `Đã xuất thành công Lịch tuần tra tháng ${params.month}/${params.year}!`,
      );
    } catch (err) {
      console.error("Lỗi xuất file docx:", err);
      toast.error("Xuất file Word thất bại. Vui lòng thử lại!");
    } finally {
      setIsExporting(false);
    }
  };

  const daysInMonth = useMemo(
    () => new Date(params.year, params.month, 0).getDate(),
    [params.year, params.month],
  );

  const memberCount = useMemo(() => {
    const set = new Set(rows.map((r) => r.member));
    return Math.max(set.size, 12);
  }, [rows]);

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6 max-w-7xl mx-auto w-full">
      {/* Bảng điều khiển tham số */}
      <LichKhttsToolbar
        params={params}
        onChangeParams={(newVals) =>
          setParams((prev) => ({ ...prev, ...newVals }))
        }
        onRegenerate={handleRegenerateRows}
        onExport={handleExport}
        isExporting={isExporting}
        totalDays={daysInMonth}
        totalShifts={rows.length}
        totalMembers={memberCount}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
      />

      {/* Nội dung xem thử: Xem Word hoặc Xem Table */}
      {viewMode === "preview" ? (
        <LichKhttsPreview
          blob={previewBlob}
          isLoading={isGeneratingBlob || isLoadingEmployees}
        />
      ) : (
        <LichKhttsTable rows={rows} onUpdateRow={handleUpdateRow} />
      )}
    </div>
  );
}
