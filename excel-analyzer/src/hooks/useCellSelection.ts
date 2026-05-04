import { useState, useCallback } from 'react';
import type { SelectedCell } from '../types';

interface UseCellSelectionReturn {
  selectedCells: SelectedCell[];
  savedCells: SelectedCell[];
  selectionWarning: string | null;
  toggleCell: (cell: SelectedCell) => void;
  saveSelection: () => void;
  clearSelection: () => void;
}

export function useCellSelection(): UseCellSelectionReturn {
  const [selectedCells, setSelectedCells] = useState<SelectedCell[]>([]);
  const [savedCells, setSavedCells] = useState<SelectedCell[]>([]);
  const [selectionWarning, setSelectionWarning] = useState<string | null>(null);

  const toggleCell = useCallback((cell: SelectedCell) => {
    setSelectionWarning(null);

    if (typeof cell.value !== 'number' || isNaN(cell.value)) {
      setSelectionWarning('숫자 셀만 선택할 수 있습니다.');
      return;
    }

    setSelectedCells((prev) => {
      const exists = prev.some((c) => c.row === cell.row && c.col === cell.col);
      if (exists) {
        return prev.filter((c) => !(c.row === cell.row && c.col === cell.col));
      }
      return [...prev, cell];
    });
  }, []);

  const saveSelection = useCallback(() => {
    if (selectedCells.length === 0) {
      setSelectionWarning('저장할 셀을 먼저 선택해주세요.');
      return;
    }
    setSavedCells(selectedCells);
    setSelectionWarning(null);
  }, [selectedCells]);

  const clearSelection = useCallback(() => {
    setSelectedCells([]);
    setSavedCells([]);
    setSelectionWarning(null);
  }, []);

  return {
    selectedCells,
    savedCells,
    selectionWarning,
    toggleCell,
    saveSelection,
    clearSelection,
  };
}
