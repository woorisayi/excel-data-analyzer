import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import * as XLSX from 'xlsx';
import { useExcelParser } from '../hooks/useExcelParser';

/** Build a real .xlsx File object from a 2-D array of values */
function makeXlsxFile(rows: (string | number)[][], fileName = 'test.xlsx'): File {
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  return new File([buf], fileName, {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

describe('useExcelParser', () => {
  it('parses a valid xlsx file and returns sheet data', async () => {
    const file = makeXlsxFile([
      ['Name', 'Value'],
      ['A', 10],
      ['B', 20],
    ]);

    const { result } = renderHook(() => useExcelParser());

    await act(async () => {
      await result.current.parseFile(file);
    });

    expect(result.current.error).toBeNull();
    expect(result.current.sheets).toHaveLength(1);
    expect(result.current.sheets[0].name).toBe('Sheet1');
    expect(result.current.sheets[0].cells).toHaveLength(3); // 3 rows
    expect(result.current.sheets[0].headers).toEqual(['Name', 'Value']);
  });

  it('sets error for unsupported file extension', async () => {
    const file = new File(['data'], 'test.csv', { type: 'text/csv' });

    const { result } = renderHook(() => useExcelParser());

    await act(async () => {
      await result.current.parseFile(file);
    });

    expect(result.current.error).toMatch(/지원하지 않는 파일 형식/);
    expect(result.current.sheets).toHaveLength(0);
  });

  it('sets error for empty xlsx file', async () => {
    // Create a workbook with an empty sheet (no data rows)
    const ws = XLSX.utils.aoa_to_sheet([]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Empty');
    const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
    const file = new File([buf], 'empty.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    const { result } = renderHook(() => useExcelParser());

    await act(async () => {
      await result.current.parseFile(file);
    });

    expect(result.current.error).toBeTruthy();
  });

  it('reset clears sheets and error', async () => {
    const file = new File(['bad'], 'test.csv', { type: 'text/csv' });
    const { result } = renderHook(() => useExcelParser());

    await act(async () => {
      await result.current.parseFile(file);
    });
    expect(result.current.error).not.toBeNull();

    act(() => {
      result.current.reset();
    });

    expect(result.current.sheets).toHaveLength(0);
    expect(result.current.error).toBeNull();
  });
});
