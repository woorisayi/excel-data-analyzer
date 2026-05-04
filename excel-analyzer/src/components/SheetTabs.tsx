import type { SheetData } from '../types';
import styles from './SheetTabs.module.css';

interface SheetTabsProps {
  sheets: SheetData[];
  activeSheet: number;
  onSheetChange: (index: number) => void;
}

export function SheetTabs({ sheets, activeSheet, onSheetChange }: SheetTabsProps) {
  return (
    <div className={styles.tabs} role="tablist" aria-label="시트 탭">
      {sheets.map((sheet, index) => (
        <button
          key={sheet.name}
          role="tab"
          aria-selected={activeSheet === index}
          className={`${styles.tab} ${activeSheet === index ? styles.active : ''}`}
          onClick={() => onSheetChange(index)}
        >
          {sheet.name}
        </button>
      ))}
    </div>
  );
}
