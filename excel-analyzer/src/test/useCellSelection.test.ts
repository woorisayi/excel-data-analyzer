import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCellSelection } from '../hooks/useCellSelection';
import type { SelectedCell } from '../types';

const cell1: SelectedCell = { row: 0, col: 0, value: 10 };
const cell2: SelectedCell = { row: 0, col: 1, value: 20 };

describe('useCellSelection', () => {
  it('adds a cell to selectedCells on toggleCell', () => {
    const { result } = renderHook(() => useCellSelection());

    act(() => {
      result.current.toggleCell(cell1);
    });

    expect(result.current.selectedCells).toHaveLength(1);
    expect(result.current.selectedCells[0]).toEqual(cell1);
  });

  it('removes a cell when toggled again', () => {
    const { result } = renderHook(() => useCellSelection());

    act(() => {
      result.current.toggleCell(cell1);
    });
    act(() => {
      result.current.toggleCell(cell1);
    });

    expect(result.current.selectedCells).toHaveLength(0);
  });

  it('shows warning when non-numeric cell is toggled', () => {
    const { result } = renderHook(() => useCellSelection());
    const nonNumeric = { row: 0, col: 0, value: NaN };

    act(() => {
      result.current.toggleCell(nonNumeric);
    });

    expect(result.current.selectionWarning).toMatch(/숫자 셀만/);
    expect(result.current.selectedCells).toHaveLength(0);
  });

  it('saveSelection commits selectedCells to savedCells', () => {
    const { result } = renderHook(() => useCellSelection());

    act(() => {
      result.current.toggleCell(cell1);
      result.current.toggleCell(cell2);
    });
    act(() => {
      result.current.saveSelection();
    });

    expect(result.current.savedCells).toHaveLength(2);
    expect(result.current.selectionWarning).toBeNull();
  });

  it('shows warning when saving with empty selection', () => {
    const { result } = renderHook(() => useCellSelection());

    act(() => {
      result.current.saveSelection();
    });

    expect(result.current.selectionWarning).toMatch(/먼저 선택/);
    expect(result.current.savedCells).toHaveLength(0);
  });

  it('clearSelection resets all state', () => {
    const { result } = renderHook(() => useCellSelection());

    act(() => {
      result.current.toggleCell(cell1);
      result.current.saveSelection();
    });
    act(() => {
      result.current.clearSelection();
    });

    expect(result.current.selectedCells).toHaveLength(0);
    expect(result.current.savedCells).toHaveLength(0);
    expect(result.current.selectionWarning).toBeNull();
  });
});
