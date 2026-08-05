import { createRequire } from "module";
import mammoth from "mammoth";
import * as XLSX from "xlsx";

const require = createRequire(import.meta.url);

// Must be required BEFORE "pdf-parse" itself, and worker set before first use
const { getData, CanvasFactory } = require("pdf-parse/worker");
const { PDFParse } = require("pdf-parse");
PDFParse.setWorker(getData());

export const extractTextFromFile = async (buffer, originalName) => {
  const ext = "." + originalName.split(".").pop().toLowerCase();

  switch (ext) {
    case ".pdf": {
      const parser = new PDFParse({ data: buffer });
      try {
        const result = await parser.getText();
        return result.text;
      } finally {
        await parser.destroy();
      }
    }

    case ".doc":
    case ".docx": {
      const { value } = await mammoth.extractRawText({ buffer });
      return value;
    }

    case ".xls":
    case ".xlsx": {
      const workbook = XLSX.read(buffer, { type: "buffer" });
      let text = "";
      workbook.SheetNames.forEach((sheetName) => {
        const sheet = workbook.Sheets[sheetName];
        const csv = XLSX.utils.sheet_to_csv(sheet);
        text += `\n--- Sheet: ${sheetName} ---\n${csv}`;
      });
      return text;
    }

    case ".txt":
    case ".md":
    case ".csv":
    case ".html":
    case ".json":
      return buffer.toString("utf-8");

    default:
      throw new Error(`Unsupported file type: ${ext}`);
  }
};

export const getExtension = (originalName) =>
  originalName.split(".").pop().toLowerCase();