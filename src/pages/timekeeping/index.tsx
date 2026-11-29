import { useMemo, useState } from "react";
import {
  buildMonthWeeks,
  formatVnDate,
  weekdayLabel,
  addEmployeeToCell,
  removeEmployeeFromCell,
  isSameMonth,
} from "./scheduleUtils";
import { Label } from "@/components/ui/label";
import { getColorMap } from "@/constants/colors-soft.const";
import { useEmployeesQuery } from "@/apis/employee.api";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { EmployeeShiftView } from "./components/employee-shift-view.component";
import SearchableSelect from "@/components/searchable-select.component";
import { FaRegFileWord, FaRegFileExcel } from "react-icons/fa";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTimekeepingStore } from "@/stores/timekeeping.store";
import type { Employee } from "@/pages/users/components/employee-form.schema";

/** Night-shift slot hours that should be visually distinguished. */
const NIGHT_SHIFT_HOURS = new Set([18, 20, 22, 0, 2, 4]);

const TimekeepingPage = () => {
  const { data: employeesData } = useEmployeesQuery();
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth() + 1);
  const { schedules, setSchedules } = useTimekeepingStore();

  const weeks = useMemo(
    () => buildMonthWeeks(schedules, currentYear, currentMonth),
    [schedules, currentYear, currentMonth],
  );

  const allEmployees: Employee[] = employeesData ?? [];

  const handleAddEmployee = (
    dateKey: string,
    startHour: number,
    employee: Employee,
  ) => {
    const newSchedules = addEmployeeToCell(
      schedules,
      dateKey,
      startHour,
      employee,
    );
    setSchedules(newSchedules);
  };

  const handleRemoveEmployee = (
    dateKey: string,
    startHour: number,
    employeeId: number,
  ) => {
    const newSchedules = removeEmployeeFromCell(
      schedules,
      dateKey,
      startHour,
      employeeId,
    );
    setSchedules(newSchedules);
  };

  const handleExportExcel = async () => {
    const { exportScheduleToExcel } =
      await import("./components/export-schedule-excel");
    await exportScheduleToExcel(weeks, currentMonth, currentYear);
  };

  const handleExportTimekeepingExcel = async () => {
    const { exportTimeKeepingExcel } =
      await import("./components/export-timekeeping-excel.component");
    await exportTimeKeepingExcel(
      employeesData ?? [],
      schedules,
      currentMonth,
      currentYear,
    );
  };

  const handleExportMoneyExcel = async () => {
    const { exportMoneyExcel } =
      await import("./components/export-money-excel");
    await exportMoneyExcel(
      employeesData ?? [],
      schedules,
      currentMonth,
      currentYear,
    );
  };

  const handleExportEmployeeWord = async (employee: Employee) => {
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
      <header className="mb-6 flex items-center justify-between">
        <div>
          <Label variant="title" className="font-bold uppercase">
            Chấm công định lượng — Tháng {currentMonth}/{2026}
          </Label>
          <Label className="mt-1 text-xs text-muted-foreground">
            Tổng hợp chấm công định lượng, bao gồm xuất file báo cáo, danh sách
            ca trực, danh sách chấm công...
          </Label>
        </div>
        <div className="flex items-center gap-2">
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
          <Button
            variant="outline"
            className="flex gap-2 items-center"
            onClick={handleExportMoneyExcel}
          >
            <FaRegFileExcel />
            <Label>Tiền ĐL</Label>
          </Button>
          <Button
            variant="outline"
            className="flex gap-2 items-center"
            onClick={handleExportTimekeepingExcel}
          >
            <FaRegFileExcel />
            <Label>Chấm công</Label>
          </Button>
          <Button
            variant="outline"
            className="flex gap-2 items-center"
            onClick={handleExportExcel}
          >
            <FaRegFileExcel />
            <Label>Định lượng</Label>
          </Button>

          <SearchableSelect
            options={allEmployees}
            onChange={handleExportEmployeeWord}
            getOptionLabel={(emp) => emp.full_name}
            renderTrigger={(_selected, _isOpen) => (
              <Button variant="outline" className="flex gap-2 items-center">
                <FaRegFileWord />
                <Label>Báo cáo</Label>
              </Button>
            )}
          />
        </div>
      </header>
      <ResizablePanelGroup
        orientation="horizontal"
        className="border border-border rounded-lg gap-2"
      >
        <ResizablePanel defaultSize="70%">
          <Card className="border-none rounded-none">
            <CardHeader>
              <CardTitle>Danh sách ca trực</CardTitle>
              <CardDescription>
                Bảng phân ca theo tuần, mỗi ô hiển thị nhân sự trực trong khung
                giờ 2 tiếng.
              </CardDescription>
              <ScrollArea className="h-screen whitespace-nowrap">
                <CardContent className="p-0">
                  {weeks.map((week) => {
                    // const hasAnyNotice = week.dates.some(
                    //   (d) => week.allDayNotices[d]?.length,
                    // );
                    return (
                      <div key={week.weekIndex}>
                        {/* {hasAnyNotice && (
              <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 rounded-md bg-rose-50 px-3 py-2 text-xs text-rose-700 ring-1 ring-inset ring-rose-200">
                {week.dates.map((dateKey) =>
                  (week.allDayNotices[dateKey] ?? []).map((notice) => (
                    <span key={notice.id}>
                      <strong className="font-semibold">
                        {formatVnDate(dateKey)}:
                      </strong>{" "}
                      {notice.title} —{" "}
                      {notice.employees.map((e) => e.full_name).join(", ")}
                    </span>
                  )),
                )}
              </div>
            )} */}
                        <div className="mb-2 flex items-baseline justify-between">
                          <Label className="text-sm font-bold uppercase tracking-wide text-teal-700">
                            Tuần {week.weekIndex}
                          </Label>
                          <span className="text-xs text-slate-400">
                            {formatVnDate(week.dates[0])} —{" "}
                            {formatVnDate(week.dates[6])}
                          </span>
                        </div>

                        <div className="overflow-x-auto rounded border border-border">
                          <table className="w-full min-w-220 border-collapse text-sm">
                            <thead>
                              <tr>
                                <th className="sticky left-0 z-10 w-16 border border-border p-1 text-left text-xs font-semibold uppercase tracking-wide">
                                  Ca trực
                                </th>
                                {week.dates.map((dateKey) => {
                                  const inMonth = isSameMonth(
                                    dateKey,
                                    currentYear,
                                    currentMonth,
                                  );
                                  return (
                                    <th
                                      key={dateKey}
                                      className={[
                                        "border border-border p-1 text-center text-xs font-semibold",
                                        inMonth ? "" : "bg-accent",
                                      ].join(" ")}
                                    >
                                      <div className="uppercase tracking-wide">
                                        {weekdayLabel(dateKey)}
                                      </div>
                                      <div className="mt-0.5 font-normal">
                                        Ngày {formatVnDate(dateKey)}
                                      </div>
                                    </th>
                                  );
                                })}
                              </tr>
                            </thead>
                            <tbody>
                              {week.rows.map((row) => {
                                const isNight = NIGHT_SHIFT_HOURS.has(
                                  row.slotStartHour,
                                );
                                return (
                                  <tr key={row.slotStartHour}>
                                    <td
                                      className={[
                                        "sticky left-0 z-10 border border-border p-1 text-xs font-semibold tabular-nums",
                                        isNight
                                          ? "bg-night-shift-bg text-night-shift-fg"
                                          : "",
                                      ].join(" ")}
                                    >
                                      {row.label}
                                    </td>
                                    {week.dates.map((dateKey) => {
                                      const inMonth = isSameMonth(
                                        dateKey,
                                        currentYear,
                                        currentMonth,
                                      );

                                      if (!inMonth) {
                                        return (
                                          <td
                                            key={dateKey}
                                            className={[
                                              "border border-border p-1 align-top",
                                              isNight
                                                ? "bg-night-shift-bg"
                                                : "bg-accent",
                                            ].join(" ")}
                                          />
                                        );
                                      }

                                      const events =
                                        row.cellsByDate[dateKey] ?? [];
                                      const employees = events.flatMap(
                                        (e) => e.employees,
                                      );
                                      const employeeIdsInCell = new Set(
                                        employees.map((emp) => emp.id),
                                      );
                                      const candidates = allEmployees.filter(
                                        (emp) => !employeeIdsInCell.has(emp.id),
                                      );

                                      return (
                                        <td
                                          key={dateKey}
                                          className={[
                                            "border border-border p-1 align-top",
                                            isNight
                                              ? "bg-night-shift-bg text-night-shift-fg"
                                              : "",
                                          ].join(" ")}
                                        >
                                          {employees.length === 0 ? (
                                            <Label className="block p-1 text-center lg:text-xs">
                                              —
                                            </Label>
                                          ) : (
                                            <div className="flex flex-col gap-1">
                                              {employees.map((emp) => {
                                                const style =
                                                  getColorMap[emp.color] ??
                                                  getColorMap.blue;
                                                return (
                                                  <div
                                                    key={`${emp.id}-${dateKey}-${row.slotStartHour}`}
                                                    className="group flex items-center justify-between gap-1.5 rounded-md px-2 py-1 ring-1 ring-inset text-[13px] leading-tight"
                                                    title={`${emp.room} · ${emp.type === "DUTY" ? "Trực chốt" : "Nhân viên"}`}
                                                    style={{
                                                      backgroundColor:
                                                        style.bgColor,
                                                      color: style.textColor,
                                                    }}
                                                  >
                                                    <span className="truncate">
                                                      {emp.full_name
                                                        .split(" ")
                                                        .findLast((emp) => emp)}
                                                    </span>
                                                    <button
                                                      type="button"
                                                      onClick={() =>
                                                        handleRemoveEmployee(
                                                          dateKey,
                                                          row.slotStartHour,
                                                          emp.id,
                                                        )
                                                      }
                                                      className="ml-1 shrink-0 rounded-full px-1 text-xs opacity-0 hover:bg-black/10 group-hover:opacity-100"
                                                      aria-label={`Xoá ${emp.full_name}`}
                                                    >
                                                      ×
                                                    </button>
                                                  </div>
                                                );
                                              })}
                                            </div>
                                          )}
                                          <SearchableSelect
                                            options={candidates}
                                            onChange={(emp) =>
                                              handleAddEmployee(
                                                dateKey,
                                                row.slotStartHour,
                                                emp,
                                              )
                                            }
                                            getOptionLabel={(emp) =>
                                              emp.full_name
                                            }
                                            searchKeys={["full_name"]}
                                            placeholder="+ Thêm"
                                            searchPlaceholder="Tìm đồng chí..."
                                            triggerClassName="mt-1 border border-border border-dashed"
                                          />
                                        </td>
                                      );
                                    })}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </ScrollArea>
            </CardHeader>
          </Card>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel>
          <EmployeeShiftView
            schedules={schedules}
            employees={allEmployees}
            month={currentMonth}
            year={currentYear}
          />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
};

export default TimekeepingPage;
