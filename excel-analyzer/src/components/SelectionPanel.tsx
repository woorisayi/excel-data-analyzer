import type { SelectedCell } from '../types';
import styles from './SelectionPanel.module.css';

interface SelectionPanelProps {
  selectedCells: SelectedCell[];
  savedCells: SelectedCell[];
  selectionWarning: string | null;
  onSave: () => void;
  onClear: () => void;
}

export function SelectionPanel({
  selectedCells,
  savedCells,
  selectionWarning,
  onSave,
  onClear,
}: SelectionPanelProps) {
  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>선택된 셀</h3>

      {selectedCells.length === 0 ? (
        <p className={styles.empty}>테이블에서 숫자 셀을 클릭하여 선택하세요.</p>
      ) : (
        <ul className={styles.list}>
          {selectedCells.map((cell) => (
            <li key={`${cell.row}-${cell.col}`} className={styles.item}>
              <span className={styles.coord}>
                행 {cell.row + 1}, 열 {cell.col + 1}
              </span>
              <span className={styles.value}>{cell.value}</span>
            </li>
          ))}
        </ul>
      )}

      {selectionWarning && (
        <p className={styles.warning} role="alert">{selectionWarning}</p>
      )}

      <div className={styles.actions}>
        <button
          className={styles.saveBtn}
          onClick={onSave}
          disabled={selectedCells.length === 0}
          aria-label="선택 저장"
        >
          저장 ({selectedCells.length})
        </button>
        <button
          className={styles.clearBtn}
          onClick={onClear}
          disabled={selectedCells.length === 0 && savedCells.length === 0}
          aria-label="선택 초기화"
        >
          초기화
        </button>
      </div>

      {savedCells.length > 0 && (
        <p className={styles.savedInfo}>
          저장된 셀: {savedCells.length}개 (분석 준비 완료)
        </p>
      )}
    </div>
  );
}
