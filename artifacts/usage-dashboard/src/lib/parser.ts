import Papa from 'papaparse';
import * as ExcelJS from 'exceljs';

export type ParsedData = {
  columns: string[];
  rows: Record<string, any>[];
  fileName: string;
  detectedTypes: {
    dateField?: string;
    userField?: string;
    eventField?: string;
  };
};

const DATE_REGEX = /(time|date|created|timestamp)/i;
const USER_REGEX = /(user|account|email|id|member)/i;
const EVENT_REGEX = /(event|action|feature|name|type)/i;

function detectColumns(columns: string[]) {
  const result: { dateField?: string; userField?: string; eventField?: string } = {};

  for (const col of columns) {
    if (!result.dateField && DATE_REGEX.test(col)) result.dateField = col;
    else if (!result.userField && USER_REGEX.test(col)) result.userField = col;
    else if (!result.eventField && EVENT_REGEX.test(col)) result.eventField = col;
  }

  // Fallbacks if regex fails but there are obvious columns
  if (!result.dateField && columns.length > 0) result.dateField = columns[0];
  if (!result.userField && columns.length > 1) result.userField = columns[1];
  if (!result.eventField && columns.length > 2) result.eventField = columns[2];

  return result;
}

export async function parseFile(file: File): Promise<ParsedData> {
  const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');

  let columns: string[] = [];
  let rows: Record<string, any>[] = [];

  if (isExcel) {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(arrayBuffer);
    
    const worksheet = workbook.worksheets[0];
    if (!worksheet) throw new Error("No worksheet found in Excel file.");

    const headerRow = worksheet.getRow(1);
    columns = headerRow.values ? (headerRow.values as any[]).slice(1).map(String) : [];

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; // skip header
      const rowData: Record<string, any> = {};
      row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
        const colName = columns[colNumber - 1];
        if (colName) {
          rowData[colName] = cell.value;
        }
      });
      rows.push(rowData);
    });
  } else {
    // CSV
    const text = await file.text();
    const parsed = Papa.parse(text, { header: true, skipEmptyLines: true });
    if (parsed.errors.length > 0 && parsed.data.length === 0) {
      throw new Error(`Failed to parse CSV: ${parsed.errors[0].message}`);
    }
    columns = parsed.meta.fields || [];
    rows = parsed.data as Record<string, any>[];
  }

  if (columns.length === 0 || rows.length === 0) {
    throw new Error("File appears to be empty or improperly formatted.");
  }

  return {
    columns,
    rows,
    fileName: file.name,
    detectedTypes: detectColumns(columns),
  };
}
