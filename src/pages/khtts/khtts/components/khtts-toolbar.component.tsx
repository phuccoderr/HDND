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
import { Download, RotateCcw, ShieldCheck, Calendar } from "lucide-react";
import type { KhttsParams } from "../types";

interface KhttsToolbarProps {
  params: KhttsParams;
  onChangeParams: (newParams: Partial<KhttsParams>) => void;
  onReset: () => void;
  onExport: () => void;
  isExporting: boolean;
  isGeneratingBlob: boolean;
}

export function KhttsToolbar({
  params,
  onChangeParams,
  onReset,
  onExport,
  isExporting,
  isGeneratingBlob,
}: KhttsToolbarProps) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:p-5 shadow-xs">
      {/* Hàng 1: Tiêu đề + Thao tác xuất file */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <Label variant="title">Kế Hoạch Tuần Tra, Kiểm Soát (KHTTS)</Label>
            <Label className="text-muted-foreground">
              Vũ trang canh gác bảo vệ an toàn mục tiêu Đoàn ĐBQH và HĐND thành
              Labelhố Cần Thơ
            </Label>
          </div>
        </div>

        {/* Nút tác vụ */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onReset}
            title="Đặt lại các thông số mặc định"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Mặc định
          </Button>

          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={onExport}
            disabled={isExporting || isGeneratingBlob}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <Download className="h-3.5 w-3.5" />
            <Label>
              {isExporting ? "Đang xuất..." : "Xuất file Word (.docx)"}
            </Label>
          </Button>
        </div>
      </div>

      {/* Hàng 2: Bộ nhập tham số tháng, năm, căn cứ kế hoạch */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {/* Chọn Tháng */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-muted-foreground flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            Tháng
          </Label>
          <Select
            value={String(params.month)}
            onValueChange={(val) => onChangeParams({ month: Number(val) })}
          >
            <SelectTrigger className="w-full">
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
          <Label className="text-muted-foreground flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            Năm
          </Label>
          <Input
            type="number"
            value={params.year}
            onChange={(e) =>
              onChangeParams({ year: Number(e.target.value) || params.year })
            }
            className="h-8"
            min={2020}
            max={2050}
          />
        </div>
      </div>
    </div>
  );
}
