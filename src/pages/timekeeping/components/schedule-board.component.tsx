import { createContext, memo, use } from "react";
import {
  DragDropProvider,
  DragOverlay,
  useDraggable,
  useDroppable,
  type DragDropEventHandlers,
} from "@dnd-kit/react";
import { PointerActivationConstraints, PointerSensor } from "@dnd-kit/dom";
import { RestrictToWindow } from "@dnd-kit/dom/modifiers";
import { FileText } from "lucide-react";

import type { Schedule } from "@/apis/schedules.api";
import { Label } from "@/components/ui/label";
import SearchableSelect from "@/components/searchable-select.component";
import { getColorMap } from "@/constants/colors-soft.const";
import { cn } from "@/lib/utils";
import type { Employee } from "@/pages/users/components/employee-form.schema";
import type { ScheduleWeek, SlotRef } from "../schedule";
import {
  formatVnDate,
  isMarkedForReport,
  isSameMonth,
  weekdayLabel,
} from "../scheduleUtils";

/** Night-shift slot hours that should be visually distinguished. */
const NIGHT_SHIFT_HOURS = new Set([18, 20, 22, 0, 2, 4]);

/** Chỉ cho kéo thả trong cùng 1 tuần: draggable `type` phải khớp droppable `accept`. */
const weekDndType = (weekIndex: number) => `week-${weekIndex}`;

export interface ScheduleBoardActions {
  addEmployee: (slot: SlotRef, employee: Employee) => void;
  removeEmployee: (slot: SlotRef, employeeId: number) => void;
  toggleReportMark: (slot: SlotRef, employeeId: number) => void;
  moveEmployee: (from: SlotRef, to: SlotRef, employeeId: number) => void;
}

interface ScheduleBoardContextValue {
  actions: ScheduleBoardActions;
  employees: Employee[];
  year: number;
  month: number;
}

const ScheduleBoardContext = createContext<ScheduleBoardContextValue | null>(
  null,
);

function useScheduleBoard() {
  const ctx = use(ScheduleBoardContext);
  if (!ctx) throw new Error("useScheduleBoard must be used in ScheduleBoard");
  return ctx;
}

type ChipDragData = {
  employee: Employee;
  marked: boolean;
  slot: SlotRef;
};
type CellDropData = { slot: SlotRef };

// Yêu cầu di chuyển >= 5px mới kích hoạt kéo để click thường bật/tắt đánh dấu không bị chặn.
const SENSORS = [
  PointerSensor.configure({
    activationConstraints: (event) => {
      if (event.pointerType === "touch") {
        return [
          new PointerActivationConstraints.Delay({ value: 200, tolerance: 5 }),
        ];
      }
      return [new PointerActivationConstraints.Distance({ value: 5 })];
    },
  }),
];

const MODIFIERS = [RestrictToWindow];

/** Bảng phân ca theo tuần, hỗ trợ kéo thả chip đồng chí sang ô khác trong cùng tuần. */
export const ScheduleBoard = memo(function ScheduleBoard({
  weeks,
  employees,
  year,
  month,
  actions,
}: ScheduleBoardContextValue & { weeks: ScheduleWeek[] }) {
  const handleDragEnd: DragDropEventHandlers["onDragEnd"] = (event) => {
    if (event.canceled) return;
    const { source, target } = event.operation;
    if (!source || !target) return;

    const { employee, slot: from } = source.data as ChipDragData;
    const { slot: to } = target.data as CellDropData;
    if (from.dateKey === to.dateKey && from.startHour === to.startHour) return;

    actions.moveEmployee(from, to, employee.id);
  };

  return (
    <ScheduleBoardContext value={{ actions, employees, year, month }}>
      <DragDropProvider
        sensors={SENSORS}
        modifiers={MODIFIERS}
        onDragEnd={handleDragEnd}
      >
        <div className="flex flex-col gap-4">
          {weeks.map((week) => (
            <WeekTable key={week.weekIndex} week={week} />
          ))}
        </div>
        <DragOverlay dropAnimation={null}>
          {(source) => {
            const data = source.data as ChipDragData | undefined;
            if (!data) return null;
            return (
              <EmployeeChipPreview
                employee={data.employee}
                marked={data.marked}
              />
            );
          }}
        </DragOverlay>
      </DragDropProvider>
    </ScheduleBoardContext>
  );
});

function WeekTable({ week }: { week: ScheduleWeek }) {
  const { year, month } = useScheduleBoard();

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <Label className="text-sm font-bold uppercase tracking-wide text-primary">
          Tuần {week.weekIndex}
        </Label>
        <span className="text-xs text-muted-foreground">
          {formatVnDate(week.dates[0])} — {formatVnDate(week.dates[6])}
        </span>
      </div>

      <div className="overflow-x-auto rounded border border-border">
        <table className="w-full min-w-220 border-collapse text-sm">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 w-16 border border-border p-1 text-left text-xs font-semibold uppercase tracking-wide">
                Ca trực
              </th>
              {week.dates.map((dateKey) => (
                <th
                  key={dateKey}
                  className={cn(
                    "border border-border p-1 text-center text-xs font-semibold",
                    !isSameMonth(dateKey, year, month) && "bg-accent",
                  )}
                >
                  <div className="uppercase tracking-wide">
                    {weekdayLabel(dateKey)}
                  </div>
                  <div className="mt-0.5 font-normal">
                    Ngày {formatVnDate(dateKey)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {week.rows.map((row) => {
              const isNight = NIGHT_SHIFT_HOURS.has(row.slotStartHour);
              return (
                <tr key={row.slotStartHour}>
                  <td
                    className={cn(
                      "sticky left-0 z-10 border border-border p-1 text-xs font-semibold tabular-nums",
                      isNight && "bg-night-shift-bg text-night-shift-fg",
                    )}
                  >
                    {row.label}
                  </td>
                  {week.dates.map((dateKey) =>
                    isSameMonth(dateKey, year, month) ? (
                      <ScheduleCell
                        key={dateKey}
                        dndType={weekDndType(week.weekIndex)}
                        dateKey={dateKey}
                        startHour={row.slotStartHour}
                        isNight={isNight}
                        events={row.cellsByDate[dateKey] ?? []}
                      />
                    ) : (
                      <td
                        key={dateKey}
                        className={cn(
                          "border border-border p-1 align-top",
                          isNight ? "bg-night-shift-bg" : "bg-accent",
                        )}
                      />
                    ),
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ScheduleCell({
  dndType,
  dateKey,
  startHour,
  isNight,
  events,
}: {
  dndType: string;
  dateKey: string;
  startHour: number;
  isNight: boolean;
  events: Schedule[];
}) {
  const { actions, employees: allEmployees } = useScheduleBoard();
  const slot: SlotRef = { dateKey, startHour };

  const { ref, isDropTarget } = useDroppable({
    id: `${dateKey}|${startHour}`,
    accept: dndType,
    data: { slot } satisfies CellDropData,
  });

  const chips = events.flatMap((event) =>
    event.employees.map((employee) => ({
      employee,
      marked: isMarkedForReport(event, employee.id),
    })),
  );
  const idsInCell = new Set(chips.map((c) => c.employee.id));
  const candidates = allEmployees.filter((emp) => !idsInCell.has(emp.id));

  return (
    <td
      ref={ref}
      className={cn(
        "border border-border p-1 align-top transition-colors",
        isNight && "bg-night-shift-bg text-night-shift-fg",
        isDropTarget && "bg-primary/10 ring-2 ring-inset ring-primary",
      )}
    >
      {chips.length === 0 ? (
        <Label className="block p-1 text-center lg:text-xs">—</Label>
      ) : (
        <div className="flex flex-col gap-1">
          {chips.map(({ employee, marked }) => (
            <EmployeeChip
              key={employee.id}
              dndType={dndType}
              employee={employee}
              slot={slot}
              marked={marked}
            />
          ))}
        </div>
      )}
      <SearchableSelect
        options={candidates}
        onChange={(emp) => actions.addEmployee(slot, emp)}
        getOptionLabel={(emp) => emp.full_name}
        searchKeys={["full_name"]}
        placeholder="+ Thêm"
        searchPlaceholder="Tìm đồng chí..."
        triggerClassName="mt-1 border border-border border-dashed"
      />
    </td>
  );
}

function shortEmployeeName(fullName: string): string {
  return fullName.split(" ").findLast(Boolean) ?? fullName;
}

function EmployeeChipPreview({
  employee,
  marked,
}: {
  employee: Employee;
  marked: boolean;
}) {
  const color = getColorMap[employee.color] ?? getColorMap.blue;

  return (
    <div
      className={cn(
        "flex items-center gap-1 rounded-md px-2 py-1 text-[13px] leading-tight shadow-md ring-1 ring-inset cursor-grabbing select-none",
        marked && "outline-2 outline-offset-1 outline-dashed outline-primary",
      )}
      style={{ backgroundColor: color.bgColor, color: color.textColor }}
    >
      {marked ? <FileText className="size-3 shrink-0" aria-hidden /> : null}
      <span className="truncate">{shortEmployeeName(employee.full_name)}</span>
    </div>
  );
}

function EmployeeChip({
  dndType,
  employee,
  slot,
  marked,
}: {
  dndType: string;
  employee: Employee;
  slot: SlotRef;
  marked: boolean;
}) {
  const { actions } = useScheduleBoard();
  const { ref, handleRef, isDragSource } = useDraggable({
    id: `${employee.id}|${slot.dateKey}|${slot.startHour}`,
    type: dndType,
    data: { employee, marked, slot } satisfies ChipDragData,
  });

  const color = getColorMap[employee.color] ?? getColorMap.blue;
  const roleLabel = employee.type === "DUTY" ? "Trực chốt" : "Nhân viên";

  return (
    <div
      ref={ref}
      className={cn(
        "group flex items-center justify-between gap-1 rounded-md px-2 py-1 text-[13px] leading-tight ring-1 ring-inset select-none",
        marked && "outline-2 outline-offset-1 outline-dashed outline-primary",
        isDragSource && "opacity-40",
      )}
      style={{ backgroundColor: color.bgColor, color: color.textColor }}
    >
      {/* Handle kéo thả (>= 5px) + click thường để bật/tắt đánh dấu xuất Word. */}
      <button
        ref={handleRef}
        type="button"
        onClick={() => actions.toggleReportMark(slot, employee.id)}
        aria-pressed={marked}
        aria-label={`Đánh dấu xuất Word: ${employee.full_name}`}
        title={`${employee.room} · ${roleLabel}\nNhấn: ${marked ? "bỏ" : "bật"} đánh dấu xuất Word · Kéo: đổi ca`}
        className="flex min-w-0 flex-1 cursor-grab touch-none items-center gap-1 text-left active:cursor-grabbing"
      >
        {marked ? <FileText className="size-3 shrink-0" aria-hidden /> : null}
        <span className="truncate">
          {shortEmployeeName(employee.full_name)}
        </span>
      </button>
      <button
        type="button"
        onClick={() => actions.removeEmployee(slot, employee.id)}
        className="ml-1 shrink-0 rounded-full px-1 text-xs opacity-0 hover:bg-black/10 group-hover:opacity-100 focus-visible:opacity-100"
        aria-label={`Xoá ${employee.full_name}`}
      >
        ×
      </button>
    </div>
  );
}
