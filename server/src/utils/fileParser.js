import pdfParse from "pdf-parse";
import mammoth from "mammoth";
import * as XLSX from "xlsx";

/**
 * Extracts plain text from a file buffer based on its extension.
 * @param {Buffer} buffer
 * @param {string} originalName
 * @returns {Promise<string>}
 */
export const extractTextFromFile = async (buffer, originalName) => {
  const ext = "." + originalName.split(".").pop().toLowerCase();

  switch (ext) {
    case ".pdf": {
      const data = await pdfParse(buffer);
      return data.text;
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

/**
 * Returns the normalized extension (without the dot) for storing on the model,
 * e.g. "pdf", "docx", "xlsx".
 */
export const getExtension = (originalName) =>
  originalName.split(".").pop().toLowerCase();