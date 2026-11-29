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
  leaderName?: string; // Mặc định: "Vũ Quốc Ca"
  equipmentDefault?: string; // Mặc định: "Dùi cui, khóa số 8"
  shiftsPerDay?: number; // 4 ca / ngày (mặc định theo file mẫu 120 ca) hoặc 1 ca / ngày
  rows?: LichKhttsRow[];
  employees?: Employee[];
}
