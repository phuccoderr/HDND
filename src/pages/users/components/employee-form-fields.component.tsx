import { FieldGroup } from "@/components/ui/field";
import {
  EMPLOYEE_RANK_LABELS,
  employeeRooms,
  employeeTypes,
  type EmployeeFormValues,
} from "./employee-form.schema";
import type { Control } from "react-hook-form";
import { InputField } from "@/components/input-field.component";
import { SelectField } from "@/components/select-field.component";
import { COLOR_SOFT } from "@/constants/colors-soft.const";
import { useMemo } from "react";
import { CalenderField } from "@/components/calender-field.component";

type Props = { control: Control<EmployeeFormValues> };

const EmployeeFormFields = ({ control }: Props) => {
  const colorOptions = useMemo(
    () =>
      COLOR_SOFT.map((color) => ({
        label: color.key,
        value: color.key,
        bgColor: color.bgColor,
        textColor: color.textColor,
      })),
    [],
  );

  const rankOptions = useMemo(
    () =>
      Object.entries(EMPLOYEE_RANK_LABELS).map(([value, label]) => ({
        label,
        value,
      })),
    [],
  );

  return (
    <FieldGroup>
      {/* Hàng 1: Số thứ tự | Họ và tên */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField
          type="number"
          label="Số thứ tự"
          name="numerical_order"
          htmlFor="event-numerical_order"
          control={control}
          placeholder="Nhập đầy đủ số thứ tự"
        />
        <InputField
          label="Họ và tên"
          name="full_name"
          htmlFor="event-full_name"
          control={control}
          placeholder="Nhập đầy đủ họ và tên"
        />
      </div>

      {/* Hàng 2: Thành viên | Phòng */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          control={control}
          label="Thành viên"
          name="type"
          htmlFor="type"
          items={employeeTypes}
          placeholder="Chọn thành viên"
        />
        <SelectField
          control={control}
          label="Phòng"
          name="room"
          htmlFor="room"
          items={employeeRooms}
          placeholder="Chọn phòng"
        />
      </div>

      {/* Hàng 3: Cấp bậc | Chức vụ */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          control={control}
          label="Cấp bậc"
          name="rank"
          htmlFor="rank"
          items={rankOptions}
          placeholder="Cấp bậc thành viên"
        />
        <InputField
          label="Chức vụ"
          name="position"
          htmlFor="position"
          control={control}
          placeholder="Nhập đầy đủ chức vụ"
        />
      </div>

      {/* Hàng 4: Màu sắc | Năm sinh */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          control={control}
          label="Màu sắc"
          name="color"
          htmlFor="color"
          items={colorOptions}
          renderItem={(item) => (
            <div className="flex w-full items-center gap-2.5 py-1">
              {/* Ô hiển thị màu */}
              <div
                style={{
                  backgroundColor: item.bgColor,
                  borderColor: item.textColor,
                }}
                className="h-5 w-5 shrink-0 rounded-md border"
              />
              {/* Tên màu dạng viết hoa chữ đầu */}
              <span
                style={{ color: item.textColor }}
                className="text-sm font-medium capitalize"
              >
                {item.label}
              </span>
            </div>
          )}
          placeholder="Chọn màu đặc trưng"
        />
        <CalenderField
          label="Năm sinh"
          name="date_of_birth"
          control={control}
        />
      </div>

      {/* Hàng 5: Số hiệu cand | Số điện thoại */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField
          label="Số hiệu cand"
          name="service_number"
          htmlFor="service_number"
          control={control}
          placeholder="Nhập đầy đủ số hiệu cand"
        />
        <InputField
          label="Số điện thoại"
          name="phone_number"
          htmlFor="phone_number"
          control={control}
          placeholder="Nhập đầy đủ số điện thoại"
        />
      </div>

      {/* Hàng 6: CCCD (toàn hàng) */}
      <InputField
        label="CCCD"
        name="citizen_id"
        htmlFor="citizen_id"
        control={control}
        placeholder="Nhập đầy đủ số căn cước công dân"
      />

      {/* Hàng 7: Thường trú | Quê quán */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField
          label="Thường trú"
          name="permanent_address"
          htmlFor="permanent_address"
          control={control}
          placeholder="Nhập đầy đủ thường trú"
        />
        <InputField
          label="Quê quán"
          name="hometown"
          htmlFor="hometown"
          control={control}
          placeholder="Nhập đầy đủ quê quán"
        />
      </div>
    </FieldGroup>
  );
};

export default EmployeeFormFields;