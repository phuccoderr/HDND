import {
  AlignmentType,
  Document,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
} from "docx";
import { DocxHelper } from "@/utils/docx.util";
import type { KhttsParams } from "./types";
import {
  getKhttsDocumentContent,
} from "./content";

/**
 * Tạo đối tượng Document DOCX từ cấu hình và nội dung của kt_ttks.docx chuẩn 100%
 */
export function createKhttsDocument(params: KhttsParams): Document {
  const {
    month,
    year,
  } = params;

  const monthStr = month < 10 ? `0${month}` : `${month}`;
  const dateLocationText = `Cần Thơ, ngày 01 tháng ${monthStr} năm ${year}`

  const content = getKhttsDocumentContent(params);


  // ======================= 1. BẢNG TIÊU ĐỀ ĐẦU TRANG =======================
  const headerTable = new Table({
    layout: TableLayoutType.FIXED,
    alignment: AlignmentType.CENTER,
    borders: DocxHelper.NO_BORDERS,
    rows: [
      // Hàng 1: Cơ quan chủ quản | Quốc hiệu
      new TableRow({
        children: [
          new TableCell({
            width: DocxHelper.dxaToCmRaw(7.75),
            verticalAlign: VerticalAlign.TOP,
            borders: DocxHelper.NO_BORDERS,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: "PHÒNG CẢNH SÁT CƠ ĐỘNG",
                    font: "Times New Roman",
                    size: DocxHelper.getSize(13),
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: DocxHelper.dxaToCmRaw(9.5),
            verticalAlign: VerticalAlign.TOP,
            borders: DocxHelper.NO_BORDERS,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
                    font: "Times New Roman",
                    bold: true,
                    size: DocxHelper.getSize(12),
                  }),
                ],
              }),
            ],
          }),
        ],
      }),

      // Hàng 2: Đơn vị trực thuộc | Tiêu ngữ
      new TableRow({
        children: [
          new TableCell({
            width: DocxHelper.dxaToCmRaw(7.75),
            verticalAlign: VerticalAlign.TOP,
            borders: DocxHelper.NO_BORDERS,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: "ĐỘI CSBV MỤC TIÊU",
                    font: "Times New Roman",
                    bold: true,
                    size: DocxHelper.getSize(13),
                    underline: {},
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: DocxHelper.dxaToCmRaw(9.5),
            verticalAlign: VerticalAlign.TOP,
            borders: DocxHelper.NO_BORDERS,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 60 },
                children: [
                  new TextRun({
                    text: "Độc lập - Tự do - Hạnh phúc",
                    font: "Times New Roman",
                    bold: true,
                    size: DocxHelper.getSize(13),
                    underline: {},
                  }),
                ],
              }),
            ],
          }),
        ],
      }),

      // Hàng 3: Danh sách quân tư trang / Tiêu đề phụ | Địa danh, ngày tháng
      new TableRow({
        children: [
          new TableCell({
            width: DocxHelper.dxaToCmRaw(7.75),
            verticalAlign: VerticalAlign.CENTER,
            borders: DocxHelper.NO_BORDERS,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: `Số: ${month}/KH-PK02-Đ5`,
                    font: "Times New Roman",
                    size: DocxHelper.getSize(14),
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: DocxHelper.dxaToCmRaw(9.5),
            verticalAlign: VerticalAlign.CENTER,
            borders: DocxHelper.NO_BORDERS,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: dateLocationText,
                    font: "Times New Roman",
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
  const titleParagraph = new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [
      new TextRun({
        text: "KẾ HOẠCH",
        font: "Times New Roman",
        bold: true,
        size: DocxHelper.getSize(14),
      }),
      new TextRun({
        text: `Tuần tra, vũ trang canh gác bảo vệ an toàn mục tiêu Đoàn đại biểu Quốc hội và Hội đồng nhân dân thành phố Cần Thơ tháng ${month}/${year}`,
        font: "Times New Roman",
        bold: true,
        size: DocxHelper.getSize(14),
        break: 1,
      }),
    ],
  });

  // ======================= 2. THÂN VĂN BẢN =======================
  const bodyParagraphs: Paragraph[] = [];

  // Đoạn căn cứ 1
  bodyParagraphs.push(
    new Paragraph({
      alignment: AlignmentType.BOTH,
      indent: { firstLine: DocxHelper.INDENT_TAB },
      children: [
        new TextRun({
          text: `Căn cứ Kế hoạch số ${month}/KH-PK02-Đ5 ngày 01 tháng ${month} năm ${year} của Đội Cảnh sát bảo vệ mục tiêu về tuần tra, vũ trang canh gác bảo vệ an toàn các mục tiêu trên địa bàn thành phố Cần Thơ tháng ${month}/${year}.`,
          font: "Times New Roman",
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
  );

  // Đoạn căn cứ 2
  bodyParagraphs.push(
    new Paragraph({
      alignment: AlignmentType.BOTH,
      indent: { firstLine: DocxHelper.INDENT_TAB },
      children: [
        new TextRun({
          text: `Căn cứ chức năng nhiệm vụ được giao, mục tiêu Đoàn đại biểu Quốc hội và Hội đồng nhân dân thành phố (Đoàn ĐBQH và HĐND) xây dựng kế hoạch tuần tra, vũ trang canh gác bảo vệ an toàn mục tiêu tháng ${month} năm ${year} cụ thể như sau:`,
          font: "Times New Roman",
          size: DocxHelper.getSize(14),
        }),
      ],
    }),
  );

  // Duyệt qua từng section nội dung (I, II, III, IV, V, VI)
  content.sections.forEach((section) => {
    // Tiêu đề mục lớn: I, II, III...
    bodyParagraphs.push(
      new Paragraph({
        alignment: AlignmentType.BOTH,
        indent: { firstLine: DocxHelper.INDENT_TAB },
        children: [
          new TextRun({
            text: section.title,
            font: "Times New Roman",
            bold: true,
            size: DocxHelper.getSize(14),
          }),
        ],
      }),
    );

    // Các phần con trong mục
    section.items?.forEach((item) => {
      // Tiêu đề mục con (ví dụ: "1. Nhiệm vụ", "2. Biện pháp...")
      if (item.title) {
        bodyParagraphs.push(
          new Paragraph({
            alignment: AlignmentType.BOTH,
            indent: { firstLine: DocxHelper.INDENT_TAB },
            children: [
              new TextRun({
                text: item.title,
                font: "Times New Roman",
                bold: true,
                size: DocxHelper.getSize(13),
              }),
            ],
          }),
        );
      }



      // Từng đoạn văn chi tiết
      item.paragraphs.forEach((pItem) => {
        const childrenRuns: TextRun[] = [];
        const baseRunStyle = {
          font: "Times New Roman",
          size: DocxHelper.getSize(13),
        };
        if (pItem.boldItalic) {
          childrenRuns.push(
            new TextRun({ ...baseRunStyle, text: pItem.boldItalic, bold: true, italics: true }),
          );
        }
        if (pItem.bold) {
          childrenRuns.push(
            new TextRun({ ...baseRunStyle, text: pItem.bold, bold: true }),
          );
        }
        if (pItem.italic) {
          childrenRuns.push(
            new TextRun({ ...baseRunStyle, text: pItem.italic, italics: true }),
          );
        }
        if (pItem.text) {
          childrenRuns.push(
            new TextRun({ ...baseRunStyle, text: pItem.text }),
          );
        }

        bodyParagraphs.push(
          new Paragraph({
            alignment: AlignmentType.BOTH,
            indent: { firstLine: DocxHelper.INDENT_TAB },
            children: childrenRuns,
          }),
        );
      });
    });
  });

  // ======================= 3. BẢNG CHỮ KÝ CUỐI TRANG =======================
  const signatureTable = new Table({
    layout: TableLayoutType.FIXED,
    alignment: AlignmentType.CENTER,
    borders: DocxHelper.NO_BORDERS,
    rows: [
      // Hàng chức danh ký
      new TableRow({
        children: [
          new TableCell({
            width: DocxHelper.dxaToCmRaw(7.75),
            verticalAlign: VerticalAlign.TOP,
            borders: DocxHelper.NO_BORDERS,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 180, after: 60 },
                children: [
                  new TextRun({
                    text: "CHỈ HUY ĐỘI",
                    font: "Times New Roman",
                    bold: true,
                    size: DocxHelper.getSize(14),
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: DocxHelper.dxaToCmRaw(9.5),
            verticalAlign: VerticalAlign.TOP,
            borders: DocxHelper.NO_BORDERS,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 180, after: 60 },
                children: [
                  new TextRun({
                    text: "CÁN BỘ LẬP KẾ HOẠCH",
                    font: "Times New Roman",
                    bold: true,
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

  // Gom toàn bộ phần tử văn bản
  const documentChildren = [
    headerTable,
    DocxHelper.emptyParagraph(),
    titleParagraph,
    DocxHelper.emptyParagraph(),
    ...bodyParagraphs,
    signatureTable,
  ];

  return DocxHelper.create(documentChildren, "portrait", {
    defaultFontSize: 14,
    spacing: {
      line: 1.15,
    },
  });
}

/**
 * Sinh Blob của tài liệu Word phục vụ xem trước (preview) bằng docx-preview
 */
export async function generateKhttsBlob(params: KhttsParams): Promise<Blob> {
  const doc = createKhttsDocument(params);
  return await DocxHelper.toBlob(doc);
}

/**
 * Xuất file Word và kích hoạt trình duyệt tải xuống
 */
export async function exportKhttsToWord(
  params: KhttsParams,
  customFileName?: string,
): Promise<void> {
  const doc = createKhttsDocument(params);
  const monthStr = params.month < 10 ? `0${params.month}` : `${params.month}`;
  const fileName =
    customFileName || `ke_hoach_tuan_tra_khtts_${monthStr}_${params.year}.docx`;
  await DocxHelper.save(doc, fileName);
}
