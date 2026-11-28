import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Download,
  RotateCcw,
  FileText,
  Table as TableIcon,
  ShieldAlert,
  Users,
  Calendar,
} from "lucide-react";
import type { LichKhttsParams } from "../types";

interface LichKhttsToolbarProps {
  params: LichKhttsParams;
  onChangeParams: (newParams: Partial<LichKhttsParams>) => void;
  onRegenerate: () => void;
  onExport: () => void;
  isExporting: boolean;
  totalDays: number;
  totalShifts: number;
  totalMembers: number;
  viewMode: "preview" | "table";
  onChangeViewMode: (mode: "preview" | "table") => void;
}

export function LichKhttsToolbar({
  params,
  onChangeParams,
  onRegenerate,
  onExport,
  isExporting,
  totalDays,
  totalShifts,
  totalMembers,
  viewMode,
  onChangeViewMode,
}: LichKhttsToolbarProps) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:p-5 shadow-xs">
      {/* Hàng 1: Tiêu đề + Thống kê nhanh + Nút hành động */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">
              Lịch Tuần Tra Kiểm Soát (KHTTS)
            </h2>
            <p className="text-xs text-muted-foreground">
              Bảo vệ mục tiêu Văn phòng Đoàn ĐBQH và HĐND TP. Cần Thơ
            </p>
          </div>
        </div>

        {/* Nút chuyển chế độ xem và nút tải xuống */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border bg-muted/50 p-0.5">
            <Button
              type="button"
              variant={viewMode === "preview" ? "default" : "ghost"}
              size="sm"
              onClick={() => onChangeViewMode("preview")}
              className="gap-1.5 h-7 text-xs"
            >
              <FileText className="h-3.5 w-3.5" />
              Xem bản Word
            </Button>
            <Button
              type="button"
              variant={viewMode === "table" ? "default" : "ghost"}
              size="sm"
              onClick={() => onChangeViewMode("table")}
              className="gap-1.5 h-7 text-xs"
            >
              <TableIcon className="h-3.5 w-3.5" />
              Bảng dữ liệu
            </Button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRegenerate}
            className="gap-1.5 h-8 text-xs"
            title="Tạo lại danh sách phân ca theo danh sách nhân sự"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Làm mới danh sách
          </Button>

          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={onExport}
            disabled={isExporting}
            className="gap-1.5 h-8 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <Download className="h-3.5 w-3.5" />
            {isExporting ? "Đang xuất..." : "Xuất file .docx"}
          </Button>
        </div>
      </div>

      {/* Hàng 2: Bộ lọc tham số Tháng/Năm, Căn cứ & Thông tin kế hoạch */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {/* Chọn Tháng */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-medium text-muted-foreground">
            Tháng
          </Label>
          <Select
            value={String(params.month)}
            onValueChange={(val) => onChangeParams({ month: Number(val) })}
          >
            <SelectTrigger className="w-full h-8">
              <SelectValue placeholder="Chọn tháng" />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <SelectItem key={m} value={String(m)}>
                  Tháng {m < 10 ? `0${m}` : m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Chọn Năm */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-medium text-muted-foreground">
            Năm
          </Label>
          <Input
            type="number"
            value={params.year}
            onChange={(e) =>
              onChangeParams({ year: Number(e.target.value) || params.year })
            }
            className="h-8 text-xs"
            min={2020}
            max={2040}
          />
        </div>

        {/* Tổ trưởng / Chỉ huy */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-medium text-muted-foreground">
            Tổ trưởng
          </Label>
          <Input
            type="text"
            value={params.leaderName || "Vũ Quốc Ca"}
            onChange={(e) => onChangeParams({ leaderName: e.target.value })}
            className="h-8 text-xs"
            placeholder="Họ tên tổ trưởng"
          />
        </div>

        {/* Số ca tuần tra / ngày */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-medium text-muted-foreground">
            Số ca / ngày
          </Label>
          <Select
            value={String(params.shiftsPerDay ?? 4)}
            onValueChange={(val) =>
              onChangeParams({ shiftsPerDay: Number(val) })
            }
          >
            <SelectTrigger className="w-full h-8">
              <SelectValue placeholder="Số ca" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="4">4 ca / ngày (Chuẩn 120 ca/tháng)</SelectItem>
              <SelectItem value="1">1 ca / ngày (30 hàng/tháng)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Kế hoạch số */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-medium text-muted-foreground">
            Kèm theo KH số
          </Label>
          <Input
            type="text"
            value={params.planNumber || "11/KH-PK04-Đ5"}
            onChange={(e) => onChangeParams({ planNumber: e.target.value })}
            className="h-8 text-xs"
          />
        </div>

        {/* Trang bị */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-medium text-muted-foreground">
            Trang bị
          </Label>
          <Input
            type="text"
            value={params.equipmentDefault || "Dùi cui, khóa số 8"}
            onChange={(e) =>
              onChangeParams({ equipmentDefault: e.target.value })
            }
            className="h-8 text-xs"
          />
        </div>
      </div>

      {/* Hàng 3: Tóm tắt thông số tự động */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground bg-muted/40 rounded-lg p-2.5">
        <div className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4 text-primary" />
          <span>Thời gian:</span>
          <span className="font-semibold text-foreground">
            {totalDays} đêm (01/{params.month < 10 ? `0${params.month}` : params.month}/{params.year} đến {totalDays}/{params.month < 10 ? `0${params.month}` : params.month}/{params.year})
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <ShieldAlert className="h-4 w-4 text-emerald-600" />
          <span>Tổng số ca tuần tra:</span>
          <span className="font-semibold text-foreground">
            {totalShifts} ca
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Users className="h-4 w-4 text-blue-600" />
          <span>Lực lượng tham gia:</span>
          <span className="font-semibold text-foreground">
            {totalMembers} đồng chí
          </span>
        </div>
      </div>
    </div>
  );
}
