import type { SheetData, SelectedCell } from '../types';
import styles from './DataTable.module.css';

interface DataTableProps {
  sheet: SheetData;
  selectedCells: SelectedCell[];
  onCellClick: (cell: SelectedCell) => void;
}

function isNumeric(value: string | number | null): value is number {
  return typeof value === 'number' && !isNaN(value);
}

function isCellSelected(selectedCells: SelectedCell[], row: number, col: number): boolean {
  return selectedCells.some((c) => c.row === row && c.col === col);
}

export function DataTable({ sheet, selectedCells, onCellClick }: DataTableProps) {
  if (!sheet.cells.length) {
    return <p className={styles.empty}>데이터가 없습니다.</p>;
  }

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={`${styles.th} ${styles.rowHeader}`}>#</th>
            {sheet.headers.map((header, colIdx) => (
              <th key={colIdx} className={styles.th}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sheet.cells.map((row, rowIdx) => (
            <tr key={rowIdx}>
              <td className={`${styles.td} ${styles.rowHeader}`}>{rowIdx + 1}</td>
              {row.map((cell, colIdx) => {
                const numeric = isNumeric(cell.value);
                const selected = isCellSelected(selectedCells, cell.row, cell.col);
                return (
                  <td
                    key={colIdx}
                    className={`${styles.td} ${numeric ? styles.numeric : ''} ${selected ? styles.selected : ''}`}
                    onClick={() => {
                      if (numeric) {
                        onCellClick({ row: cell.row, col: cell.col, value: cell.value as number });
                      }
                    }}
                    title={numeric ? '클릭하여 선택' : '숫자 셀만 선택 가능'}
                    aria-selected={selected}
                  >
                    {cell.value ?? ''}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
