import { useState } from "react";
import type { LichKhttsRow } from "../types";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface LichKhttsTableProps {
  rows: LichKhttsRow[];
  onUpdateRow: (index: number, updatedFields: Partial<LichKhttsRow>) => void;
}

export function LichKhttsTable({ rows, onUpdateRow }: LichKhttsTableProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredRows = rows.filter((r) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      r.date.toLowerCase().includes(term) ||
      r.timeRange.toLowerCase().includes(term) ||
      r.leader.toLowerCase().includes(term) ||
      r.member.toLowerCase().includes(term) ||
      String(r.stt).includes(term)
    );
  });

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      {/* Tìm kiếm nhanh */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Tìm theo ngày, cán bộ, ca trực..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-9 text-xs"
          />
        </div>
        <span className="text-xs text-muted-foreground">
          Hiển thị {filteredRows.length} / {rows.length} ca trực
        </span>
      </div>

      {/* Bảng dữ liệu có scroll */}
      <div className="rounded-lg border overflow-hidden">
        <div className="max-h-[600px] overflow-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-muted text-muted-foreground sticky top-0 z-10 shadow-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-2.5 px-3 w-14 text-center border-b">TT</th>
                <th className="py-2.5 px-3 w-28 text-center border-b">
                  Ngày tháng
                </th>
                <th className="py-2.5 px-3 w-36 text-center border-b">
                  Thời gian
                </th>
                <th className="py-2.5 px-3 border-b">Tổ trưởng</th>
                <th className="py-2.5 px-3 border-b">Tổ viên</th>
                <th className="py-2.5 px-3 w-40 text-center border-b">
                  Trang bị
                </th>
                <th className="py-2.5 px-3 w-28 border-b">Ghi chú</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredRows.map((r) => {
                const realIndex = rows.findIndex((row) => row.stt === r.stt);
                return (
                  <tr
                    key={r.stt}
                    className="hover:bg-muted/40 transition-colors"
                  >
                    <td className="py-2 px-3 text-center font-medium text-muted-foreground">
                      {r.stt}
                    </td>
                    <td className="py-2 px-3 text-center font-medium">
                      {r.date}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <input
                        type="text"
                        value={r.timeRange}
                        onChange={(e) =>
                          onUpdateRow(realIndex, { timeRange: e.target.value })
                        }
                        className="w-full bg-transparent text-center border border-transparent hover:border-input focus:border-primary rounded px-1.5 py-0.5 outline-none transition-colors"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={r.leader}
                        onChange={(e) =>
                          onUpdateRow(realIndex, { leader: e.target.value })
                        }
                        className="w-full bg-transparent border border-transparent hover:border-input focus:border-primary rounded px-1.5 py-0.5 outline-none transition-colors"
                      />
                    </td>
                    <td className="py-2 px-3 font-medium">
                      <input
                        type="text"
                        value={r.member}
                        onChange={(e) =>
                          onUpdateRow(realIndex, { member: e.target.value })
                        }
                        className="w-full bg-transparent border border-transparent hover:border-input focus:border-primary rounded px-1.5 py-0.5 outline-none transition-colors text-primary font-semibold"
                      />
                    </td>
                    <td className="py-2 px-3 text-center text-muted-foreground">
                      <input
                        type="text"
                        value={r.equipment}
                        onChange={(e) =>
                          onUpdateRow(realIndex, { equipment: e.target.value })
                        }
                        className="w-full bg-transparent text-center border border-transparent hover:border-input focus:border-primary rounded px-1.5 py-0.5 outline-none transition-colors"
                      />
                    </td>
                    <td className="py-2 px-3 text-muted-foreground">
                      <input
                        type="text"
                        value={r.note || ""}
                        placeholder="-"
                        onChange={(e) =>
                          onUpdateRow(realIndex, { note: e.target.value })
                        }
                        className="w-full bg-transparent border border-transparent hover:border-input focus:border-primary rounded px-1.5 py-0.5 outline-none transition-colors"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
