import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Spinner } from "@/components/ui/spinner";
import {
  scheduleFormSchema,
  defaultScheduleFormValues,
  type ScheduleFormValues,
} from "./schedule-form.schema";
import { ScheduleFormFields } from "./schedule-form-fields.component";
import { toast } from "sonner";
import { useInsertScheduleToEmployees } from "@/apis/employees_schedules.api";
import { useInsertSchedule } from "@/apis/schedules.api";
import { Label } from "@/components/ui/label";

type Props = {
  refetch: () => void;
};

const CreateSchedule = ({ refetch }: Props) => {
  const { mutateAsync: mutateInsert, isPending: insertIsPending } =
    useInsertSchedule();
  const { mutateAsync: mutateInsertScheduleToEmployees } =
    useInsertScheduleToEmployees();
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleFormSchema),
    defaultValues: defaultScheduleFormValues,
  });

  const onOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) form.reset(defaultScheduleFormValues);
  };

  const handleSubmit = async (values: ScheduleFormValues) => {
    const { employee_ids, ...schedule } = values;
    try {
      const createdSchedule = await mutateInsert(schedule);
      if (!createdSchedule) return;

      const junctionData = employee_ids.map((emp_id) => ({
        schedule_id: createdSchedule.id,
        employee_id: Number(emp_id),
      }));

      await mutateInsertScheduleToEmployees(junctionData);

      refetch();
      form.reset();
      setIsOpen(false);
      toast.success("Tạo sự kiện thành công");
    } catch (error) {
      toast.error("Tạo sự kiện thất bại", {
        description: "Đã có lỗi xảy ra khi lưu vào cơ sở dữ liệu",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Label className="hidden lg:inline">+ Thêm sự kiện</Label>
          <Label className="lg:hidden">+</Label>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Thêm sự kiện</DialogTitle>
        </DialogHeader>
        <form
          id="create-schedule-form"
          onSubmit={form.handleSubmit(handleSubmit)}
        >
          <ScheduleFormFields control={form.control} />
        </form>
        <DialogFooter className="items-center">
          <div className="flex items-center gap-1 ml-auto">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                form.reset(defaultScheduleFormValues);
                setIsOpen(false);
              }}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              form="create-schedule-form"
              disabled={insertIsPending}
            >
              Lưu
              {insertIsPending && <Spinner aria-hidden="true" />}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateSchedule;
