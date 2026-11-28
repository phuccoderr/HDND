import {
  BorderStyle,
  Document,
  Packer,
  PageOrientation,
  Paragraph,
  Table,
  WidthType,
} from "docx";
import { saveAs } from "file-saver";

export class DocxHelper {
  static NO_BORDER = { style: BorderStyle.NONE, size: 0, color: "auto" };
  static NO_BORDERS = {
    top: this.NO_BORDER,
    bottom: this.NO_BORDER,
    left: this.NO_BORDER,
    right: this.NO_BORDER,
    insideHorizontal: this.NO_BORDER,
    insideVertical: this.NO_BORDER,
  };

  static GRID_BORDER = { style: BorderStyle.SINGLE, size: 4, color: "auto" };
  static GRID_BORDERS = {
    top: this.GRID_BORDER,
    bottom: this.GRID_BORDER,
    left: this.GRID_BORDER,
    right: this.GRID_BORDER,
    insideHorizontal: this.GRID_BORDER,
    insideVertical: this.GRID_BORDER,
  };

  static CELL_BORDER = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
  static CELL_BORDERS = {
    top: this.CELL_BORDER,
    bottom: this.CELL_BORDER,
    left: this.CELL_BORDER,
    right: this.CELL_BORDER,
  };
  static DXA_PER_INCH = 1440;
  static CM_PER_INCH = 2.54;

  static INDENT_TAB = 720;


  static cmToDxa(cm: number) {
    return (cm * this.DXA_PER_INCH) / this.CM_PER_INCH;
  }

  static dxaToCmRaw(size: number) {
    return {
      size: size * (this.DXA_PER_INCH / this.CM_PER_INCH),
      type: WidthType.DXA,
    };
  }

  static getLineSpacing(multiplier: number = 1.15) {
    return Math.round(multiplier * 240);
  }

  static getSize(size: number) {
    return size * 2;
  }

  static create(
    children: (Paragraph | Table)[],
    orientation: "portrait" | "landscape" = "portrait",
    options?: {
      margins?: {
        top?: number;
        right?: number;
        bottom?: number;
        left?: number;
        header?: number;
        footer?: number;
        gutter?: number;
      };
      defaultFontSize?: number;
      spacing?: {
        line: number
      }
    },
  ) {
    const isLandscape = orientation === "landscape";
    return new Document({
      styles: {
        default: {
          document: {
            run: {
              font: "Times New Roman",
              size: DocxHelper.getSize(options?.defaultFontSize ?? 13),
            },
            paragraph: {
              spacing: {
                line: DocxHelper.getLineSpacing(options?.spacing?.line ?? 1.15)
              }
            }
          },
        },
      },
      sections: [
        {
          properties: {
            page: {
              size: {
                width: 11906,
                height: 16838,
                orientation: isLandscape
                  ? PageOrientation.LANDSCAPE
                  : PageOrientation.PORTRAIT,
              },
              margin: {
                top: options?.margins?.top ?? 1440,
                right: options?.margins?.right ?? 1440,
                bottom: options?.margins?.bottom ?? 1440,
                left: options?.margins?.left ?? 1440,
                header: options?.margins?.header ?? 708,
                footer: options?.margins?.footer ?? 708,
                gutter: options?.margins?.gutter ?? 0,
              },
            },
          },
          children,
        },
      ],
    });
  }

  static emptyParagraph() {
    return new Paragraph({ spacing: { before: 120 }, children: [] })
  }

  static async toBlob(doc: Document): Promise<Blob> {
    return await Packer.toBlob(doc);
  }

  static async toArrayBuffer(doc: Document): Promise<ArrayBuffer> {
    return await Packer.toArrayBuffer(doc);
  }

  static async save(doc: Document, fileName: string) {
    const blob = await this.toBlob(doc);
    saveAs(blob, fileName);
  }
}
