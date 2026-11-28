import type { Employee } from "@/pages/users/components/employee-form.schema";

export interface LichKhttsRow {
  stt: number;
  date: string;
  timeRange: string;
  leader: string;
  member: string;
  equipment: string;
  note?: string;
}

export interface LichKhttsParams {
  month: number;
  year: number;
  planNumber?: string; // Mặc định: "11/KH-PK04-Đ5"
  decisionNumber?: string; // Mặc định: "11/KH-PK02-Đ5"
  unitName?: string; // Mặc định: "Văn phòng Đoàn ĐBQH và HĐND TP. Cần Thơ"
  leaderName?: string; // Mặc định: "Vũ Quốc Ca"
  equipmentDefault?: string; // Mặc định: "Dùi cui, khóa số 8"
  shiftsPerDay?: number; // 4 ca / ngày (mặc định theo file mẫu 120 ca) hoặc 1 ca / ngày
  rows?: LichKhttsRow[];
  employees?: Employee[];
}
