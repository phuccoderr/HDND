import {
  AlignmentType,
  BorderStyle,
  Document,
  HeightRule,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from "docx";
import { DocxHelper } from "@/utils/docx.util";
import type { LichKhttsParams, LichKhttsRow } from "./types";

// Chu kỳ khung giờ 6 ngày mẫu từ tài liệu chuẩn
const SHIFT_PATTERNS: string[][] = [
  // Ngày 1, 7, 13, 19, 25...
  ["06h – 08h", "08h – 10h", "12h – 15h", "0h – 02h"],
  // Ngày 2, 8, 14, 20, 26...
  ["6h20 - 8h20", "8h20 - 10h20", "12h20 – 15h20", "15h20 - 17h20"],
  // Ngày 3, 9, 15, 21, 27...
  ["8h – 10h", "12h – 15h", "15h - 17h", "0h20 - 04h20"],
  // Ngày 4, 10, 16, 22, 28...
  ["06h – 08h", "08h – 10h", "12h – 15h", "2h20 – 04h20"],
  // Ngày 5, 11, 17, 23, 29...
  ["6h20 - 8h20", "8h20 - 10h20", "14h – 16h", "04h - 06h"],
  // Ngày 6, 12, 18, 24, 30...
  ["8h – 10h", "12h – 15h", "15h - 17h", "0h20 - 2h20"],
];

const DEFAULT_MEMBERS = [
  "Võ Quý Minh Quang",
  "Quang Tuấn Duy",
  "Nguyễn Tuấn Vũ",
  "Đào Quốc Trung",
  "Bùi Quốc Dũng",
  "Nguyễn Hoàng Phúc",
  "Dương Huỳnh Tấn",
  "Tô Văn Hưởng",
  "Cù Minh Nhựt",
  "Phan Văn Khải",
  "Dương Nhật Huy",
];

/**
 * Sinh danh sách các hàng ca trực theo tháng/năm và danh sách nhân sự
 */
export function generateLichKhttsRows(
  month: number,
  year: number,
  options?: {
    shiftsPerDay?: number;
    employees?: { full_name: string; type?: string }[];
    leaderName?: string;
    equipmentDefault?: string;
  },
): LichKhttsRow[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const shiftsPerDay = options?.shiftsPerDay ?? 4;
  const leaderName = options?.leaderName || "Vũ Quốc Ca";
  const equipmentDefault = options?.equipmentDefault || "Dùi cui, khóa số 8";

  // Lấy danh sách thành viên từ options hoặc fallback
  let memberPool =
    options?.employees
      ?.filter((e) => e.type !== "COMMAND" && e.full_name)
      .map((e) => e.full_name) ?? [];

  if (memberPool.length === 0) {
    memberPool = options?.employees?.map((e) => e.full_name) ?? [];
  }
  if (memberPool.length === 0) {
    memberPool = DEFAULT_MEMBERS;
  }

  const rows: LichKhttsRow[] = [];
  let sttCounter = 1;
  let memberIdx = 0;

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${day}/${month}/${year}`;
    const patternIndex = (day - 1) % SHIFT_PATTERNS.length;
    const currentPattern = SHIFT_PATTERNS[patternIndex];

    const count = Math.min(shiftsPerDay, currentPattern.length);
    for (let s = 0; s < count; s++) {
      const timeRange = currentPattern[s] || "06h – 08h";
      const member = memberPool[memberIdx % memberPool.length];
      memberIdx++;

      rows.push({
        stt: sttCounter++,
        date: dateStr,
        timeRange,
        leader: leaderName,
        member,
        equipment: equipmentDefault,
        note: "",
      });
    }
  }

  return rows;
}

/**
 * Tạo đối tượng Document DOCX từ cấu hình và dữ liệu mẫu chuẩn 100%
 */
export function createLichKhttsDocument(params: LichKhttsParams): Document {
  const {
    month,
    year,
    leaderName = "Vũ Quốc Ca",
    equipmentDefault = "Dùi cui, khóa số 8",
    shiftsPerDay = 4,
    employees,
  } = params;

  const daysInMonth = new Date(year, month, 0).getDate();
  const rows =
    params.rows && params.rows.length > 0
      ? params.rows
      : generateLichKhttsRows(month, year, {
          shiftsPerDay,
          employees,
          leaderName,
          equipmentDefault,
        });

  const totalShifts = rows.length;
  const memberSet = new Set(rows.map((r) => r.member));
  const memberCount = Math.max(memberSet.size, 12);

  // Kích thước chiều rộng bảng và cột: chuẩn trang A4 Portrait (11906 dxa)
  // Lề trái 1417 dxa (~2.5cm), lề phải 850 dxa (~1.5cm) => Printable width = 9639 dxa

  const COL_HEADER_LEFT = 4400;
  const COL_HEADER_RIGHT = 5239;

  const COL_TT = DocxHelper.cmToDxa(1);
  const COL_DATE = DocxHelper.cmToDxa(2.5);
  const COL_TIME = DocxHelper.cmToDxa(3);
  const COL_LEADER = DocxHelper.cmToDxa(4.17);
  const COL_MEMBER = DocxHelper.cmToDxa(4.2);
  const COL_EQUIP = DocxHelper.cmToDxa(3.5);
  const COL_NOTE = DocxHelper.cmToDxa(1.15);

  // ======================= BẢNG 1: QUỐC HIỆU / TIÊU NGỮ =======================
  const headerTable = new Table({
    alignment: AlignmentType.CENTER,
    borders: DocxHelper.NO_BORDERS,
    margins: { left: 80, right: 80 },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: COL_HEADER_LEFT, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: "PHÒNG CẢNH SÁT CƠ ĐỘNG",
                    size: DocxHelper.getSize(13),
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: "ĐỘI ",
                    bold: true,
                    size: DocxHelper.getSize(13),
                  }),
                  new TextRun({
                    text: "CSBV MỤC",
                    bold: true,
                    size: DocxHelper.getSize(13),
                    underline: {},
                  }),
                  new TextRun({
                    text: " TIÊU",
                    bold: true,
                    size: DocxHelper.getSize(13),
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: COL_HEADER_RIGHT, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
                    bold: true,
                    size: DocxHelper.getSize(12),
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: "Độc lập – Tự do – Hạnh phúc",
                    bold: true,
                    size: DocxHelper.getSize(13),
                    underline: {},
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                spacing: {
                  after: 120,
                  before: 120,
                },
                children: [
                  new TextRun({
                    text: `Cần Thơ, ngày 01 tháng ${month < 10 ? `0${month}` : month} năm ${year}`,
                    italics: true,
                    size: DocxHelper.getSize(14),
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  // ======================= TIÊU ĐỀ LỊCH TUẦN TRA =======================
  const titleParagraphs = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: "LỊCH TUẦN TRA",
          bold: true,
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: "Kiểm soát đảm bảo ANTT bảo vệ các mục tiêu",
          bold: true,
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: `Kèm theo kế hoạch số ${month}/KH-PK02-Đ5`,
          bold: true,
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
  ];

  // ======================= CĂN CỨ PHÁP LÝ =======================
  const canCuParagraphs = [
    new Paragraph({
      alignment: AlignmentType.BOTH,
      indent: {
        left: DocxHelper.INDENT_TAB,
      },
      children: [
        new TextRun({
          text: "Căn cứ luật Cảnh sát cơ động ngày 14 tháng 6 năm 2022;",
          size: DocxHelper.getSize(14),
          break: 1,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.BOTH,
      indent: {
        firstLine: DocxHelper.INDENT_TAB,
      },
      children: [
        new TextRun({
          text: "Căn cứ Thông tư số 62/2025/TT-BCA ngày 11/7/2025 của Bộ trưởng Bộ Công an quy định về hoạt động vũ trang canh gác bảo vệ mục tiêu của Cảnh sát cơ động;",
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.BOTH,
      indent: {
        firstLine: DocxHelper.INDENT_TAB,
      },
      children: [
        new TextRun({
          text: "Thực hiện Thông tư số 54/2022/TT-BCA ngày 14/11/2022 của Bộ Công an quy định quy trình hoạt động tuần tra, kiểm soát của Cảnh sát cơ động;",
          bold: true,
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.BOTH,
      indent: {
        firstLine: DocxHelper.INDENT_TAB,
      },
      children: [
        new TextRun({
          text: `Căn cứ Kế hoạch số: ${month}/KH-PK02-Đ5, ngày 01 tháng ${month < 10 ? `0${month}` : month} năm ${year} của Đội CSBV mục tiêu Kế hoạch Tuần tra, vũ trang canh gác bảo vệ mục tiêu trên địa bàn TP.Cần Thơ tháng ${month}/${year}`,
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.BOTH,
      indent: {
        firstLine: DocxHelper.INDENT_TAB,
      },
      children: [
        new TextRun({
          text: `Mục tiêu Văn phòng Đoàn ĐBQH và HĐND TP. Cần Thơ xây dựng Lịch tổ chức Tuần tra, vũ trang canh gác bảo vệ mục tiêu Văn phòng Đoàn ĐBQH và HĐND TP. Cần Thơ tháng ${month}/${year} cụ thể như sau:`,
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
  ];

  // ======================= NỘI DUNG I VÀ II =======================
  const sectionContentParagraphs = [
    new Paragraph({
      alignment: AlignmentType.LEFT,
      indent: {
        firstLine: DocxHelper.INDENT_TAB,
      },
      children: [
        new TextRun({
          text: "I. Xác định địa bàn tuần tra",
          bold: true,
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.BOTH,
      indent: {
        firstLine: DocxHelper.INDENT_TAB,
      },
      children: [
        new TextRun({
          text: `- Mục tiêu Văn phòng Đoàn ĐBQH và HĐND TP. Cần Thơ: `,
          size: DocxHelper.getSize(14),
          bold: true,
        }),
        new TextRun({
          text: `Tuần tra trên các tuyến đường nội bộ trong cơ quan; trên vỉa hè cơ quan theo tuyến `,
          size: DocxHelper.getSize(14),
        }),
        new TextRun({
          text: `đường Quang Trung và một phần đoạn đường hẻm 50, đường Quang Trung.`,
          italics: true,
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.LEFT,
      indent: {
        firstLine: DocxHelper.INDENT_TAB,
      },
      children: [
        new TextRun({
          text: "II. Thời gian, phương tiện và lực lượng tham gia:",
          bold: true,
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.LEFT,
      indent: {
        firstLine: DocxHelper.INDENT_TAB,
      },
      children: [
        new TextRun({
          text: `- Thời gian: ${daysInMonth} đêm. Từ 01/${month < 10 ? `0${month}` : month}/${year} đến ${daysInMonth}/${month < 10 ? `0${month}` : month}/${year}`,
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.LEFT,
      indent: {
        firstLine: DocxHelper.INDENT_TAB,
      },
      children: [
        new TextRun({
          text: `- Tổng số ca tuần tra: ${totalShifts} ca.`,
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.LEFT,
      indent: {
        firstLine: DocxHelper.INDENT_TAB,
      },
      children: [
        new TextRun({
          text: "- Thời gian tổ chức tuần tra từ 6h ngày hôm trước đến 6h ngày hôm sau",
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.LEFT,
      indent: {
        firstLine: DocxHelper.INDENT_TAB,
      },
      children: [
        new TextRun({
          text: "- Phương tiện: Tuần tra đi bộ và xe mô tô.",
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.LEFT,
      indent: {
        firstLine: DocxHelper.INDENT_TAB,
      },
      children: [
        new TextRun({
          text: `- Lực lượng tham gia: CBCS CSBV mục tiêu Văn phòng Đoàn ĐBQH và HĐND TP. Cần Thơ : ${memberCount} đồng chí.`,
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.LEFT,
      indent: {
        firstLine: DocxHelper.INDENT_TAB,
      },
      children: [
        new TextRun({
          text: "- Lịch Tuần tra cụ thể:",
          size: DocxHelper.getSize(14),
          bold: true,
          italics: true,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.LEFT,
      indent: {
        firstLine: DocxHelper.INDENT_TAB,
      },
      children: [
        new TextRun({
          text: `+ Mục tiêu Văn phòng Đoàn ĐBQH và HĐND TP. Cần Thơ:`,
          size: DocxHelper.getSize(14),
          bold: true,
        }),
      ],
    }),
  ];

  // ======================= BẢNG CHI TIẾT CA TUẦN TRA =======================
  const cellBorder = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
  const tableBorders = {
    top: cellBorder,
    bottom: cellBorder,
    left: cellBorder,
    right: cellBorder,
    insideHorizontal: cellBorder,
    insideVertical: cellBorder,
  };

  const createCell = (
    width: number,
    text: string,
    opts: {
      bold?: boolean;
      center?: boolean;
      fontSize?: number;
    } = {},
  ) =>
    new TableCell({
      width: { size: width, type: WidthType.DXA },
      verticalAlign: VerticalAlign.CENTER,
      margins: { top: 60, bottom: 60, left: 60, right: 60 },
      children: [
        new Paragraph({
          alignment: opts.center ? AlignmentType.CENTER : AlignmentType.LEFT,
          children: [
            new TextRun({
              text,
              bold: opts.bold,
              size: DocxHelper.getSize(opts.fontSize ?? 11),
              font: "Times New Roman",
            }),
          ],
        }),
      ],
    });

  const headerRow = new TableRow({
    tableHeader: true,
    height: { value: DocxHelper.cmToDxa(0.8), rule: HeightRule.ATLEAST },
    children: [
      createCell(COL_TT, "TT", { bold: true, center: true, fontSize: 12 }),
      createCell(COL_DATE, "Ngày tháng", {
        bold: true,
        center: true,
        fontSize: 12,
      }),
      createCell(COL_TIME, "Thời gian", {
        bold: true,
        center: true,
        fontSize: 12,
      }),
      createCell(COL_LEADER, "Tổ trưởng", {
        bold: true,
        center: true,
        fontSize: 12,
      }),
      createCell(COL_MEMBER, "Tổ viên", {
        bold: true,
        center: true,
        fontSize: 12,
      }),
      createCell(COL_EQUIP, "Trang bị", {
        bold: true,
        center: true,
        fontSize: 12,
      }),
      createCell(COL_NOTE, "Ghi chú", {
        bold: true,
        center: true,
        fontSize: 12,
      }),
    ],
  });

  const dataRows: TableRow[] = rows.map((r) => {
    return new TableRow({
      height: { value: DocxHelper.cmToDxa(0.8), rule: HeightRule.ATLEAST },
      children: [
        createCell(COL_TT, String(r.stt), { center: true, fontSize: 12 }),
        createCell(COL_DATE, r.date, { center: true, fontSize: 12 }),
        createCell(COL_TIME, r.timeRange, { center: true, fontSize: 12 }),
        createCell(COL_LEADER, r.leader, { center: false, fontSize: 12 }),
        createCell(COL_MEMBER, r.member, { center: false, fontSize: 12 }),
        createCell(COL_EQUIP, r.equipment, { center: true, fontSize: 12 }),
        createCell(COL_NOTE, r.note || "", { center: true, fontSize: 12 }),
      ],
    });
  });

  const patrolTable = new Table({
    alignment: AlignmentType.CENTER,
    layout: TableLayoutType.FIXED,
    columnWidths: [
      COL_TT,
      COL_DATE,
      COL_TIME,
      COL_LEADER,
      COL_MEMBER,
      COL_EQUIP,
      COL_NOTE,
    ],
    borders: tableBorders,
    rows: [headerRow, ...dataRows],
  });

  // ======================= BẢNG CHỮ KÝ =======================
  const signTable = new Table({
    alignment: AlignmentType.CENTER,
    layout: TableLayoutType.FIXED,
    columnWidths: [4800, 4839],
    borders: DocxHelper.NO_BORDERS,
    margins: { left: 80, right: 80 },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 4800, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 240, after: 1200 },
                children: [
                  new TextRun({
                    text: "ĐỘI TRƯỞNG",
                    bold: true,
                    size: DocxHelper.getSize(13),
                    font: "Times New Roman",
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 4839, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 240, after: 1200 },
                children: [
                  new TextRun({
                    text: "CÁN BỘ LẬP",
                    bold: true,
                    size: DocxHelper.getSize(13),
                    font: "Times New Roman",
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const doc = DocxHelper.create(
    [
      headerTable,
      ...titleParagraphs,
      ...canCuParagraphs,
      ...sectionContentParagraphs,
      patrolTable,
      signTable,
    ],
    "portrait",
  );

  return doc;
}

/**
 * Xuất file Word (.docx) và tự động kích hoạt tải xuống trình duyệt
 */
export async function exportLichKhttsToWord(
  params: LichKhttsParams,
  customFileName?: string,
): Promise<Blob> {
  const doc = createLichKhttsDocument(params);
  const fileName =
    customFileName || `lich_kt_ttks_thang_${params.month}_${params.year}.docx`;
  const blob = await DocxHelper.toBlob(doc);
  await DocxHelper.save(doc, fileName);
  return blob;
}

/**
 * Sinh Blob của tài liệu mà không tải xuống (phục vụ render xem thử preview)
 */
export async function generateLichKhttsBlob(
  params: LichKhttsParams,
): Promise<Blob> {
  const doc = createLichKhttsDocument(params);
  return await DocxHelper.toBlob(doc);
}
