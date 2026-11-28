import { buildDateTimeValue } from "@/pages/dashboard/components/schedule-form.schema";
import { z } from "zod";

// 1. Nguồn dữ liệu gốc (Single Source of Truth)
export const EMPLOYEE_TYPES = ["EMPLOYEE", "COMMAND", "DUTY"] as const;
export const EMPLOYEE_ROOMS = ["ROOM1", "ROOM3"] as const;
export const EMPLOYEE_RANKS = [
  "BINH_NHI",
  "BINH_NHAT",
  "HA_SI",
  "TRUNG_SI",
  "THUONG_SI",
  "THIEU_UY",
  "TRUNG_UY",
  "THUONG_UY",
  "DAI_UY",
  "THIEU_TA",
  "TRUNG_TA",
  "THUONG_TA",
  "DAI_TA",
] as const;

// 2. Tự động suy ra Type từ mảng gốc
export type EmployeeType = (typeof EMPLOYEE_TYPES)[number];
export type EmployeeRoom = (typeof EMPLOYEE_ROOMS)[number];
export type EmployeeRank = (typeof EMPLOYEE_RANKS)[number];

// 3. Schema dùng trực tiếp mảng gốc -> không bao giờ lệch
export const employeeFormSchema = z.object({
  numerical_order: z.number().min(1, "Thứ tự phải lớn hơn hoặc bằng 1"),
  full_name: z.string().trim().min(1, "Vui lòng nhập họ và tên"),
  type: z.enum(EMPLOYEE_TYPES, {
    message: "Vui lòng chọn loại nhân viên",
  }),
  room: z
    .enum(EMPLOYEE_ROOMS, {
      message: "Vui lòng chọn phòng nhân viên",
    })
    .nullable(),
  order: z.number(),
  color: z.string(),
  rank: z.enum(EMPLOYEE_RANKS),
  position: z.string(),

  // --- 6 trường mới thêm ---
  date_of_birth: z.string().nullable(),
  service_number: z.string().trim().nullable(),
  phone_number: z.string().trim().nullable(),
  citizen_id: z.string().trim().nullable(),
  permanent_address: z.string().trim().nullable(),
  hometown: z.string().trim().nullable(),
});

// 4. Type cho Form / Insert và Type cho Entity (có thêm id)
export type EmployeeFormValues = z.infer<typeof employeeFormSchema>;
export type Employee = EmployeeFormValues & {
  id: number;
};

// 5. Ép chặt key theo EmployeeRank (thiếu hoặc dư rank sẽ báo lỗi ngay lúc code)
export const EMPLOYEE_RANK_LABELS: Record<EmployeeRank, string> = {
  DAI_TA: "Đại tá",
  THUONG_TA: "Thượng tá",
  TRUNG_TA: "Trung tá",
  THIEU_TA: "Thiếu tá",
  DAI_UY: "Đại úy",
  THUONG_UY: "Thượng úy",
  TRUNG_UY: "Trung úy",
  THIEU_UY: "Thiếu úy",
  THUONG_SI: "Thượng sĩ",
  TRUNG_SI: "Trung sĩ",
  HA_SI: "Hạ sĩ",
  BINH_NHAT: "Binh nhất",
  BINH_NHI: "Binh nhì",
};

// 6. Options giữ đúng literal type khi chọn trong Select/Form
export const employeeTypes: { value: EmployeeType; label: string }[] = [
  { value: "EMPLOYEE", label: "Nhân viên" },
  { value: "COMMAND", label: "Chỉ huy" },
  { value: "DUTY", label: "Nhiệm vụ" },
];

export const employeeRooms: { value: EmployeeRoom; label: string }[] = [
  { value: "ROOM1", label: "Phòng 1" },
  { value: "ROOM3", label: "Phòng 3" },
];

export const defaultEmployeeFormValues: EmployeeFormValues = {
  numerical_order: 1, // Sửa từ 0 -> 1 để khớp với .min(1)
  full_name: "",
  type: "EMPLOYEE",
  room: "ROOM1",
  order: 1,
  color: "blue",
  rank: "BINH_NHI",
  position: "CSNV",

  date_of_birth: buildDateTimeValue(new Date(), "00:00"),
  service_number: "",
  phone_number: "",
  citizen_id: "",
  permanent_address: "",
  hometown: "",
};