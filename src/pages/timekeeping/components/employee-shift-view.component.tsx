import { memo, useMemo, useState } from "react";
import { ClipboardCheck, FileText } from "lucide-react";

import type { Schedule } from "@/apis/schedules.api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import SearchableSelect from "@/components/searchable-select.component";
import type { Employee } from "@/pages/users/components/employee-form.schema";
import {
  formatHourRangeVn,
  formatVnDate,
  getEmployeeMonthlyBreakdown,
  isMarkedForReport,
  weekdayLabel,
} from "../scheduleUtils";

interface EmployeeShiftDialogProps {
  schedules: Schedule[];
  employees: Employee[];
  month: number;
  year: number;
}

/** Nút "Kiểm tra" mở modal xem số ca trực / khung giờ của từng đồng chí trong tháng. */
export const EmployeeShiftDialog = memo(function EmployeeShiftDialog({
  schedules,
  employees,
  month,
  year,
}: EmployeeShiftDialogProps) {
  // Giữ lựa chọn giữa các lần mở modal; fallback về đồng chí đầu tiên nếu danh sách thay đổi.
  const [selected, setSelected] = useState<Employee | null>(null);
  const current =
    (selected && employees.find((e) => e.id === selected.id)) ??
    employees[0] ??
    null;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">
          <ClipboardCheck data-icon="inline-start" />
          Kiểm tra
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-3xl lg:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Kiểm tra theo đồng chí</DialogTitle>
          <DialogDescription>
            Số ca trực và khung giờ trực của từng đồng chí theo ngày trong tháng{" "}
            {month}/{year}.
          </DialogDescription>
        </DialogHeader>

        <SearchableSelect
          options={employees}
          value={current}
          onChange={setSelected}
          getOptionLabel={(emp) => emp?.full_name}
          placeholder="Chọn đồng chí..."
          searchPlaceholder="Tìm đồng chí..."
        />

        {current ? (
          <EmployeeShiftBreakdown
            schedules={schedules}
            employeeId={current.id}
            month={month}
            year={year}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
});

/** Chỉ mount khi modal mở nên phần tính toán không chạy lúc đóng. */
function EmployeeShiftBreakdown({
  schedules,
  employeeId,
  month,
  year,
}: {
  schedules: Schedule[];
  employeeId: number;
  month: number;
  year: number;
}) {
  const breakdown = useMemo(
    () => getEmployeeMonthlyBreakdown(schedules, employeeId, year, month),
    [schedules, employeeId, year, month],
  );

  let totalShifts = 0;
  let daysOnDuty = 0;
  let reportShifts = 0;
  for (const { events } of breakdown) {
    totalShifts += events.length;
    if (events.length > 0) daysOnDuty += 1;
    for (const e of events) {
      if (isMarkedForReport(e, employeeId)) reportShifts += 1;
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-2 text-xs">
        <Badge variant="secondary">
          Tổng số ca trực: <strong className="ml-1">{totalShifts}</strong>
        </Badge>
        <Badge variant="secondary">
          Số ngày có trực: <strong className="ml-1">{daysOnDuty}</strong>
        </Badge>
        <Badge variant="outline">
          <FileText data-icon="inline-start" />
          Ca xuất Word: <strong className="ml-1">{reportShifts}</strong>
        </Badge>
      </div>

      <ScrollArea className="h-105 rounded">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="border border-border px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide">
                Ngày
              </th>
              <th className="w-24 border border-border px-3 py-2 text-center text-xs font-semibold uppercase tracking-wide">
                Số ca
              </th>
              <th className="border border-border px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide">
                Chi tiết khung giờ
              </th>
            </tr>
          </thead>
          <tbody>
            {breakdown.map(({ dateKey, events }) => {
              const hasShift = events.length > 0;
              return (
                <tr key={dateKey} className={hasShift ? "" : "bg-accent"}>
                  <td className="border border-border p-2">
                    <Label className="font-medium lg:text-xs">
                      {weekdayLabel(dateKey)}
                    </Label>{" "}
                    <Label className="text-muted-foreground lg:text-xs">
                      {formatVnDate(dateKey)}
                    </Label>
                  </td>
                  <td className="border border-border px-3 py-2 text-center">
                    {hasShift ? (
                      <Badge className="bg-green-bg text-green-fg">
                        {events.length}
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">0</span>
                    )}
                  </td>
                  <td className="border border-border px-3 py-2">
                    {hasShift ? (
                      <div className="flex flex-wrap gap-1.5">
                        {events.map((e) => {
                          const marked = isMarkedForReport(e, employeeId);
                          return (
                            <Badge
                              key={e.id}
                              variant={marked ? "outline" : "secondary"}
                              title={marked ? "Ca được xuất Word" : undefined}
                            >
                              {marked ? (
                                <FileText data-icon="inline-start" />
                              ) : null}
                              {formatHourRangeVn(
                                e.start_datetime,
                                e.end_datetime,
                              )}
                            </Badge>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </ScrollArea>
    </>
  );
}
