import type { Schedule } from "@/apis/schedules.api";
import type { ScheduleRow, ScheduleWeek, SlotRef } from "./schedule";
import type { Employee } from "../users/components/employee-form.schema";


/**
 * Roster row order, top to bottom, exactly as printed in the source sheet:
 * the "day" cycle starts at 6h and wraps back around to 4h-6h of the
 * following calendar date.
 */
export const SLOT_ORDER: number[] = [6, 8, 10, 12, 14, 16, 18, 20, 22, 0, 2, 4];

const VN_WEEKDAY_LABELS = [
  "Thứ 2",
  "Thứ 3",
  "Thứ 4",
  "Thứ 5",
  "Thứ 6",
  "Thứ 7",
  "Chủ Nhật",
];

/** Formats a slot start hour (0/2/4/6/.../22) into a "6h-8h" style label. */
export function slotLabel(startHour: number): string {
  const endHour = startHour === 16 ? 18 : (startHour + 2) % 24;
  const endLabel =
    startHour === 22 ? "0h" : startHour === 4 ? "6h" : `${endHour}h`;
  // 16h-18h is deliberately printed as "18h" even though the underlying
  // event ends at 17:59, matching the source spreadsheet's labels.
  return `${startHour}h-${endLabel}`;
}

/**
 * The feed stores timestamps with a "+00:00" suffix but the hour value is
 * already the roster's wall-clock hour (e.g. "06:00:00+00:00" means 6
 * o'clock on the roster, not 6am UTC). We therefore read the date/hour
 * directly off the ISO string instead of converting time zones.
 */
export function dateKeyOf(isoString: string): string {
  return isoString.slice(0, 10); // yyyy-MM-dd
}

export function hourOf(isoString: string): number {
  return Number(isoString.slice(11, 13));
}

/** Monday=0 ... Sunday=6, independent of locale. */
export function isoWeekdayIndex(dateKey: string): number {
  const d = new Date(`${dateKey}T00:00:00Z`);
  const jsDay = d.getUTCDay(); // Sun=0 ... Sat=6
  return (jsDay + 6) % 7;
}

export function addDays(dateKey: string, days: number): string {
  const d = new Date(`${dateKey}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function formatVnDate(dateKey: string): string {
  const [y, m, d] = dateKey.split("-");
  return `${d}/${m}/${y}`;
}

export function weekdayLabel(dateKey: string): string {
  return VN_WEEKDAY_LABELS[isoWeekdayIndex(dateKey)];
}

/** The Monday that starts the calendar week containing `dateKey`. */
function mondayOf(dateKey: string): string {
  return addDays(dateKey, -isoWeekdayIndex(dateKey));
}

/**
 * Builds every Monday-Sunday week that overlaps the given month, numbered
 * sequentially as "Tuần 1", "Tuần 2", ... the same way the source
 * spreadsheet does.
 */
export function buildMonthWeeks(
  schedules: Schedule[],
  year: number,
  month1to12: number,
): ScheduleWeek[] {
  const firstOfMonth = `${year}-${pad2(month1to12)}-01`;
  const daysInMonth = new Date(Date.UTC(year, month1to12, 0)).getUTCDate();
  const lastOfMonth = `${year}-${pad2(month1to12)}-${pad2(daysInMonth)}`;

  const timedEventsBySlot = new Map<string, Schedule[]>();
  const allDayEventsByDate = new Map<string, Schedule[]>();

  for (const event of schedules ?? []) {
    const dateKey = dateKeyOf(event.start_datetime);
    if (event.is_all_day) {
      const events = allDayEventsByDate.get(dateKey) ?? [];
      events.push(event);
      allDayEventsByDate.set(dateKey, events);
      continue;
    }

    const key = `${dateKey}|${hourOf(event.start_datetime)}`;
    const events = timedEventsBySlot.get(key) ?? [];
    events.push(event);
    timedEventsBySlot.set(key, events);
  }

  const weeks: ScheduleWeek[] = [];
  let cursor = mondayOf(firstOfMonth);
  let weekIndex = 1;

  while (cursor <= lastOfMonth) {
    const dates = Array.from({ length: 7 }, (_, i) => addDays(cursor, i));

    const rows: ScheduleRow[] = SLOT_ORDER.map((startHour) => {
      const cellsByDate: Record<string, Schedule[]> = {};
      for (const dateKey of dates) {
        cellsByDate[dateKey] =
          timedEventsBySlot.get(`${dateKey}|${startHour}`) ?? [];
      }
      return {
        slotStartHour: startHour,
        label: slotLabel(startHour),
        cellsByDate,
      };
    });

    const allDayNotices: Record<string, Schedule[]> = {};
    for (const dateKey of dates) {
      allDayNotices[dateKey] = allDayEventsByDate.get(dateKey) ?? [];
    }

    weeks.push({ weekIndex, dates, rows, allDayNotices });

    cursor = addDays(cursor, 7);
    weekIndex += 1;
  }

  return weeks;
}

// export pad2 (trước đây chỉ dùng nội bộ)
export function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/** Tính start/end ISO cho 1 slot 2 tiếng, tự cộng ngày khi slot wrap qua nửa đêm. */
export function buildSlotRange(
  dateKey: string,
  startHour: number,
): { start: string; end: string } {
  const endHour = (startHour + 2) % 24;
  const endDateKey = endHour === 0 ? addDays(dateKey, 1) : dateKey;
  return {
    start: `${dateKey}T${pad2(startHour)}:00:00+00:00`,
    end: `${endDateKey}T${pad2(endHour)}:00:00+00:00`,
  };
}

export function isSameMonth(
  dateKey: string,
  year: number,
  month1to12: number,
): boolean {
  const [y, m] = dateKey.split("-").map(Number);
  return y === year && m === month1to12;
}

function isSameSlot(e: Schedule, dateKey: string, startHour: number): boolean {
  return (
    !e.is_all_day &&
    dateKeyOf(e.start_datetime) === dateKey &&
    hourOf(e.start_datetime) === startHour
  );
}

/** Đồng chí có được đánh dấu "chỉ xuất Word" trong event này không. */
export function isMarkedForReport(event: Schedule, employeeId: number): boolean {
  return event.report_employee_ids?.includes(employeeId) ?? false;
}

/** Ô (dateKey, startHour) đã có đồng chí này chưa (xét mọi event trong ô). */
export function cellHasEmployee(
  schedules: Schedule[],
  dateKey: string,
  startHour: number,
  employeeId: number,
): boolean {
  return schedules.some(
    (e) =>
      isSameSlot(e, dateKey, startHour) &&
      e.employees.some((emp) => emp.id === employeeId),
  );
}

let tempIdCounter = 0;

function createTempScheduleId(): number {
  tempIdCounter += 1;
  return -(Date.now() * 1000 + (tempIdCounter % 1000));
}

/**
 * Thêm 1 nhân sự vào ô (dateKey, startHour).
 * - Nếu ô đã có event ở slot đó -> gộp employee vào event đầu tiên tìm thấy.
 * - Nếu ô chưa có event nào -> tạo event mới (id tạm, cần đồng bộ lại khi lưu server).
 * - `markForReport`: đánh dấu đồng chí này chỉ để xuất Word báo cáo.
 */
export function addEmployeeToCell(
  schedules: Schedule[],
  dateKey: string,
  startHour: number,
  employee: Employee,
  markForReport = false,
): Schedule[] {
  const idx = schedules.findIndex((e) => isSameSlot(e, dateKey, startHour));

  if (idx === -1) {
    const { start, end } = buildSlotRange(dateKey, startHour);
    const newEvent: Schedule = {
      id: createTempScheduleId(), // id tạm cho record chưa lưu server
      title: "",
      color: employee.color ?? "blue",
      start_datetime: start,
      end_datetime: end,
      note: "",
      is_all_day: false,
      employees: [employee],
      is_updated: true,
      employee_ids: [employee.id],
      report_employee_ids: markForReport ? [employee.id] : [],
    };
    return [...schedules, newEvent];
  }

  return schedules.map((e, i) => {
    if (i !== idx) return e;
    if (e.employees.some((emp) => emp.id === employee.id)) return e; // đã có, bỏ qua
    return {
      ...e,
      employees: [...e.employees, employee],
      employee_ids: [
        ...(e.employee_ids ?? e.employees.map((x) => x.id)),
        employee.id,
      ],
      report_employee_ids: markForReport
        ? Array.from(new Set([...(e.report_employee_ids ?? []), employee.id]))
        : e.report_employee_ids,
      is_updated: true,
    };
  });
}

/** Xoá 1 nhân sự khỏi ô (dateKey, startHour). Event rỗng sau khi xoá sẽ bị loại khỏi mảng. */
export function removeEmployeeFromCell(
  schedules: Schedule[],
  dateKey: string,
  startHour: number,
  employeeId: number,
): Schedule[] {
  return schedules
    .map((e) => {
      if (!isSameSlot(e, dateKey, startHour)) return e;
      if (!e.employees.some((emp) => emp.id === employeeId)) return e;
      return {
        ...e,
        employees: e.employees.filter((emp) => emp.id !== employeeId),
        employee_ids: (e.employee_ids ?? e.employees.map((x) => x.id)).filter(
          (id) => id !== employeeId,
        ),
        report_employee_ids: e.report_employee_ids?.filter(
          (id) => id !== employeeId,
        ),
        is_updated: true,
      };
    })
    .filter((e) => e.is_all_day || e.employees.length > 0);
}

/** Bật/tắt đánh dấu "chỉ xuất Word" của 1 đồng chí trong ô (dateKey, startHour). */
export function toggleReportMarkInCell(
  schedules: Schedule[],
  dateKey: string,
  startHour: number,
  employeeId: number,
): Schedule[] {
  return schedules.map((e) => {
    if (!isSameSlot(e, dateKey, startHour)) return e;
    if (!e.employees.some((emp) => emp.id === employeeId)) return e;
    const ids = e.report_employee_ids ?? [];
    return {
      ...e,
      report_employee_ids: ids.includes(employeeId)
        ? ids.filter((id) => id !== employeeId)
        : [...ids, employeeId],
      is_updated: true,
    };
  });
}

/**
 * Chuyển 1 đồng chí từ ô nguồn sang ô đích, giữ nguyên trạng thái đánh dấu.
 * Trả về `null` nếu không chuyển được (không tìm thấy ở ô nguồn, hoặc ô đích đã có đồng chí đó).
 */
export function moveEmployeeBetweenCells(
  schedules: Schedule[],
  from: SlotRef,
  to: SlotRef,
  employeeId: number,
): Schedule[] | null {
  if (cellHasEmployee(schedules, to.dateKey, to.startHour, employeeId)) {
    return null;
  }
  const source = schedules.find(
    (e) =>
      isSameSlot(e, from.dateKey, from.startHour) &&
      e.employees.some((emp) => emp.id === employeeId),
  );
  const employee = source?.employees.find((emp) => emp.id === employeeId);
  if (!source || !employee) return null;

  const removed = removeEmployeeFromCell(
    schedules,
    from.dateKey,
    from.startHour,
    employeeId,
  );
  return addEmployeeToCell(
    removed,
    to.dateKey,
    to.startHour,
    employee,
    isMarkedForReport(source, employeeId),
  );
}

const HOUR_ORDER = [6, 8, 10, 12, 14, 16, 18, 20, 22, 0, 2, 4];

function hourRank(isoString: string): number {
  const h = hourOf(isoString);
  const idx = HOUR_ORDER.indexOf(h);
  // phòng trường hợp giờ lẻ không nằm trong slot chuẩn -> đẩy xuống cuối theo giá trị giờ
  return idx === -1 ? HOUR_ORDER.length + h : idx;
}

export function getEmployeeMonthlyEvents(
  schedules: Schedule[],
  employeeId: number,
  year: number,
  month1to12: number,
  options: { reportOnly?: boolean } = {},
): { dateKey: string; events: Schedule[] }[] {
  const filtered = schedules.filter(
    (e) =>
      !e.is_all_day &&
      e.employees.some((emp) => emp.id === employeeId) &&
      (!options.reportOnly || isMarkedForReport(e, employeeId)) &&
      isSameMonth(dateKeyOf(e.start_datetime), year, month1to12),
  );

  const grouped = new Map<string, Schedule[]>();
  for (const e of filtered) {
    const key = dateKeyOf(e.start_datetime);
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(e);
  }

  return Array.from(grouped.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateKey, events]) => ({
      dateKey,
      events: [...events].sort(
        (a, b) => hourRank(a.start_datetime) - hourRank(b.start_datetime),
      ),
    }));
}

export function getEmployeeMonthlyBreakdown(
  schedules: Schedule[],
  employeeId: number,
  year: number,
  month1to12: number,
): { dateKey: string; events: Schedule[] }[] {
  const grouped = getEmployeeMonthlyEvents(
    schedules,
    employeeId,
    year,
    month1to12,
  );
  const byDate = new Map(grouped.map((g) => [g.dateKey, g.events]));

  const daysInMonth = new Date(Date.UTC(year, month1to12, 0)).getUTCDate();
  return Array.from({ length: daysInMonth }, (_, i) => {
    const dateKey = `${year}-${pad2(month1to12)}-${pad2(i + 1)}`;
    return { dateKey, events: byDate.get(dateKey) ?? [] };
  });
}

export function formatHourRangeVn(startIso: string, endIso: string): string {
  const startHour = hourOf(startIso);
  const endHour = hourOf(endIso);
  return `Từ ${pad2(startHour)} giờ đến ${pad2(endHour)} giờ`;
}
