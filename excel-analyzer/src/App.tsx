import { useState, useCallback } from 'react';
import { FileUploader } from './components/FileUploader.tsx';
import { SheetTabs } from './components/SheetTabs.tsx';
import { DataTable } from './components/DataTable.tsx';
import { SelectionPanel } from './components/SelectionPanel.tsx';
import { AnalysisPanel } from './components/AnalysisPanel.tsx';
import { ResultPanel } from './components/ResultPanel.tsx';
import { useCellSelection } from './hooks/useCellSelection.ts';
import { useLLMAnalysis } from './hooks/useLLMAnalysis.ts';
import type { SheetData, ChartType } from './types';
import styles from './App.module.css';

function App() {
  const [sheets, setSheets] = useState<SheetData[]>([]);
  const [activeSheet, setActiveSheet] = useState(0);
  const [chartType, setChartType] = useState<ChartType>('bar');

  const {
    selectedCells,
    savedCells,
    selectionWarning,
    toggleCell,
    saveSelection,
    clearSelection,
  } = useCellSelection();

  const { messages, analysisResult, isLoading, ollamaError, sendMessage, clearChat } = useLLMAnalysis();

  const handleFileLoaded = useCallback((loaded: SheetData[]) => {
    setSheets(loaded);
    setActiveSheet(0);
    clearSelection();
  }, [clearSelection]);

  const handleSendMessage = useCallback((text: string) => {
    sendMessage(text, savedCells);
  }, [sendMessage, savedCells]);

  const currentSheet = sheets[activeSheet];

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.heading}>Excel Data Analyzer</h1>
      </header>

      <main className={styles.main}>
        <section className={styles.uploadSection}>
          <FileUploader onFileLoaded={handleFileLoaded} />
        </section>

        {sheets.length > 0 && (
          <>
            <SheetTabs
              sheets={sheets}
              activeSheet={activeSheet}
              onSheetChange={setActiveSheet}
            />

            <div className={styles.workspace}>
              <div className={styles.tableArea}>
                {currentSheet && (
                  <DataTable
                    sheet={currentSheet}
                    selectedCells={selectedCells}
                    onCellClick={toggleCell}
                  />
                )}
              </div>

              <aside className={styles.sidebar}>
                <SelectionPanel
                  selectedCells={selectedCells}
                  savedCells={savedCells}
                  selectionWarning={selectionWarning}
                  onSave={saveSelection}
                  onClear={clearSelection}
                />

                <AnalysisPanel
                  savedCells={savedCells}
                  messages={messages}
                  isLoading={isLoading}
                  ollamaError={ollamaError}
                  onSendMessage={handleSendMessage}
                  onClearChat={clearChat}
                />
              </aside>
            </div>

            {analysisResult && (
              <section className={styles.resultSection}>
                <ResultPanel
                  result={analysisResult}
                  chartType={chartType}
                  onChartTypeChange={setChartType}
                />
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
