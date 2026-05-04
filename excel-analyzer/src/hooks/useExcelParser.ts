import { useState, useCallback } from 'react';
import * as XLSX from 'xlsx';
import type { SheetData, CellData } from '../types';

const SUPPORTED_EXTENSIONS = ['.xlsx', '.xls'];

interface UseExcelParserReturn {
  sheets: SheetData[];
  isLoading: boolean;
  error: string | null;
  parseFile: (file: File) => Promise<void>;
  reset: () => void;
}

function parseWorksheet(worksheet: XLSX.WorkSheet, sheetName: string): SheetData {
  // 빈 시트는 !ref가 없음
  if (!worksheet['!ref']) {
    return { name: sheetName, cells: [], headers: [] };
  }

  const range = XLSX.utils.decode_range(worksheet['!ref']);
  const cells: CellData[][] = [];
  const headers: string[] = [];

  // Build column headers from first row values or fallback to A, B, C...
  for (let col = range.s.c; col <= range.e.c; col++) {
    const cellAddress = XLSX.utils.encode_cell({ r: range.s.r, c: col });
    const cell = worksheet[cellAddress];
    headers.push(cell ? String(cell.v) : XLSX.utils.encode_col(col));
  }

  // Build cell matrix
  for (let row = range.s.r; row <= range.e.r; row++) {
    const rowData: CellData[] = [];
    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
      const cell = worksheet[cellAddress];
      let value: string | number | null = null;
      if (cell) {
        if (cell.t === 'n') value = cell.v as number;
        else if (cell.t === 's' || cell.t === 'b') value = String(cell.v);
        else value = cell.v != null ? String(cell.v) : null;
      }
      rowData.push({ row, col, value });
    }
    cells.push(rowData);
  }

  return { name: sheetName, cells, headers };
}

export function useExcelParser(): UseExcelParserReturn {
  const [sheets, setSheets] = useState<SheetData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parseFile = useCallback(async (file: File) => {
    setError(null);

    // Validate extension
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!SUPPORTED_EXTENSIONS.includes(ext)) {
      setError(`지원하지 않는 파일 형식입니다. .xlsx 또는 .xls 파일을 업로드해주세요.`);
      return;
    }

    setIsLoading(true);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });

      if (!workbook.SheetNames.length) {
        setError('파일에 시트가 없습니다.');
        return;
      }

      const parsed: SheetData[] = workbook.SheetNames.map((name) =>
        parseWorksheet(workbook.Sheets[name], name)
      );

      // Check all sheets are empty
      const hasData = parsed.some((s) => s.cells.length > 0);
      if (!hasData) {
        setError('파일에 데이터가 없습니다.');
        return;
      }

      setSheets(parsed);
    } catch (err) {
      setError('파일을 파싱하는 중 오류가 발생했습니다. 파일이 손상되었거나 지원하지 않는 형식일 수 있습니다.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setSheets([]);
    setError(null);
  }, []);

  return { sheets, isLoading, error, parseFile, reset };
}
