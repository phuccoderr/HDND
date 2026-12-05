import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FaRegFileWord, FaRegFileExcel } from "react-icons/fa";
import { toast } from "sonner";

import type { Schedule } from "@/apis/schedules.api";
import { useEmployeesQuery } from "@/apis/employee.api";
import SearchableSelect from "@/components/searchable-select.component";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import type { Employee } from "@/pages/users/components/employee-form.schema";
import { useTimekeepingStore } from "@/stores/timekeeping.store";
import { EmployeeShiftDialog } from "./components/employee-shift-view.component";
import {
  ScheduleBoard,
  type ScheduleBoardActions,
} from "./components/schedule-board.component";
import {
  addEmployeeToCell,
  buildMonthWeeks,
  getEmployeeMonthlyEvents,
  moveEmployeeBetweenCells,
  removeEmployeeFromCell,
  toggleReportMarkInCell,
} from "./scheduleUtils";

const EMPTY_EMPLOYEES: Employee[] = [];

/**
 * Đọc schedules mới nhất tại thời điểm thao tác (không subscribe) để các action
 * giữ nguyên tham chiếu, tránh re-render toàn bộ bảng. Trả về false nếu bị huỷ.
 */
function updateSchedules(update: (prev: Schedule[]) => Schedule[] | null) {
  const { schedules, setSchedules } = useTimekeepingStore.getState();
  const next = update(schedules);
  if (next) setSchedules(next);
  return next !== null;
}

const TimekeepingPage = () => {
  const { data: employeesData } = useEmployeesQuery();
  const allEmployees = employeesData ?? EMPTY_EMPLOYEES;
  const [currentYear, setCurrentYear] = useState(() => new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(
    () => new Date().getMonth() + 1,
  );
  const schedules = useTimekeepingStore((s) => s.schedules);

  // Switch "đánh dấu xuất Word": state để render, ref để action đọc giá trị
  // mới nhất mà không phải tạo lại action (bảng phân ca không re-render khi bật/tắt).
  const [markForReport, setMarkForReport] = useState(false);
  const markForReportRef = useRef(false);
  const handleMarkForReportChange = (checked: boolean) => {
    markForReportRef.current = checked;
    setMarkForReport(checked);
  };

  const weeks = useMemo(
    () => buildMonthWeeks(schedules, currentYear, currentMonth),
    [schedules, currentYear, currentMonth],
  );

  const actions = useMemo<ScheduleBoardActions>(
    () => ({
      addEmployee: (slot, employee) =>
        updateSchedules((prev) =>
          addEmployeeToCell(
            prev,
            slot.dateKey,
            slot.startHour,
            employee,
            markForReportRef.current,
          ),
        ),
      removeEmployee: (slot, employeeId) =>
        updateSchedules((prev) =>
          removeEmployeeFromCell(prev, slot.dateKey, slot.startHour, employeeId),
        ),
      toggleReportMark: (slot, employeeId) =>
        updateSchedules((prev) =>
          toggleReportMarkInCell(prev, slot.dateKey, slot.startHour, employeeId),
        ),
      moveEmployee: (from, to, employeeId) => {
        const moved = updateSchedules((prev) =>
          moveEmployeeBetweenCells(prev, from, to, employeeId),
        );
        if (!moved) toast.warning("Đồng chí này đã có trong ca được chọn.");
      },
    }),
    [],
  );

  const handleExportExcel = async () => {
    const { exportScheduleToExcel } =
      await import("./components/export-schedule-excel");
    await exportScheduleToExcel(weeks, currentMonth, currentYear);
  };

  const handleExportTimekeepingExcel = async () => {
    const { exportTimeKeepingExcel } =
      await import("./components/export-timekeeping-excel.component");
    await exportTimeKeepingExcel(
      allEmployees,
      schedules,
      currentMonth,
      currentYear,
    );
  };

  const handleExportMoneyExcel = async () => {
    const { exportMoneyExcel } =
      await import("./components/export-money-excel");
    await exportMoneyExcel(allEmployees, schedules, currentMonth, currentYear);
  };

  const handleExportEmployeeWord = async (employee: Employee) => {
    const reportEvents = getEmployeeMonthlyEvents(
      schedules,
      employee.id,
      currentYear,
      currentMonth,
      { reportOnly: true },
    );
    if (reportEvents.length === 0) {
      toast.warning(
        `Đồng chí ${employee.full_name} chưa có ca nào được đánh dấu xuất Word trong tháng ${currentMonth}/${currentYear}.`,
      );
      return;
    }

    const { exportEmployeeScheduleToWord } =
      await import("./components/export-emp-schedule-word.component");
    await exportEmployeeScheduleToWord(
      schedules,
      employee,
      currentMonth,
      currentYear,
    );
  };

  const goToPrevMonth = () => {
    setCurrentMonth((m) => {
      if (m === 1) {
        setCurrentYear((y) => y - 1);
        return 12;
      }
      return m - 1;
    });
  };

  const goToNextMonth = () => {
    setCurrentMonth((m) => {
      if (m === 12) {
        setCurrentYear((y) => y + 1);
        return 1;
      }
      return m + 1;
    });
  };

  return (
    <div className="m-4">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Label variant="title" className="font-bold uppercase">
            Chấm công định lượng — Tháng {currentMonth}/{currentYear}
          </Label>
          <Label className="mt-1 text-xs text-muted-foreground">
            Tổng hợp chấm công định lượng, bao gồm xuất file báo cáo, danh sách
            ca trực, danh sách chấm công...
          </Label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Field orientation="horizontal" className="w-auto">
            <Switch
              id="mark-for-report"
              checked={markForReport}
              onCheckedChange={handleMarkForReportChange}
            />
            <FieldLabel htmlFor="mark-for-report" className="whitespace-nowrap">
              Đánh dấu xuất Word
            </FieldLabel>
          </Field>
          <Button
            size="icon-sm"
            variant="outline"
            onClick={goToPrevMonth}
            aria-label="Tháng trước"
          >
            <ChevronLeft />
          </Button>
          <span className="min-w-20 text-center text-xs font-semibold tabular-nums">
            Tháng {currentMonth}/{currentYear}
          </span>

          <Button
            size="icon-sm"
            variant="outline"
            onClick={goToNextMonth}
            aria-label="Tháng sau"
          >
            <ChevronRight />
          </Button>
          <EmployeeShiftDialog
            schedules={schedules}
            employees={allEmployees}
            month={currentMonth}
            year={currentYear}
          />
          <Button variant="outline" onClick={handleExportMoneyExcel}>
            <FaRegFileExcel data-icon="inline-start" />
            Tiền ĐL
          </Button>
          <Button variant="outline" onClick={handleExportTimekeepingExcel}>
            <FaRegFileExcel data-icon="inline-start" />
            Chấm công
          </Button>
          <Button variant="outline" onClick={handleExportExcel}>
            <FaRegFileExcel data-icon="inline-start" />
            Định lượng
          </Button>

          <SearchableSelect
            options={allEmployees}
            onChange={handleExportEmployeeWord}
            getOptionLabel={(emp) => emp.full_name}
            renderTrigger={() => (
              <Button variant="outline">
                <FaRegFileWord data-icon="inline-start" />
                Báo cáo
              </Button>
            )}
          />
        </div>
      </header>
      <Card className="rounded-lg border border-border">
        <CardHeader>
          <CardTitle>Danh sách ca trực</CardTitle>
          <CardDescription>
            Bảng phân ca theo tuần, mỗi ô hiển thị nhân sự trực trong khung giờ
            2 tiếng. Kéo thả tên để đổi ca trong cùng tuần; nhấn vào tên để
            bật/tắt đánh dấu xuất Word.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-screen whitespace-nowrap">
            <ScheduleBoard
              weeks={weeks}
              employees={allEmployees}
              year={currentYear}
              month={currentMonth}
              actions={actions}
            />
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};

export default TimekeepingPage;
