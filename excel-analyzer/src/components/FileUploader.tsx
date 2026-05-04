import { useRef, useState, useEffect, useCallback } from 'react';
import { useExcelParser } from '../hooks/useExcelParser';
import type { SheetData } from '../types';
import styles from './FileUploader.module.css';

interface FileUploaderProps {
  onFileLoaded: (sheets: SheetData[]) => void;
}

export function FileUploader({ onFileLoaded }: FileUploaderProps) {
  const { sheets, isLoading, error, parseFile } = useExcelParser();
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Propagate parsed sheets to parent
  useEffect(() => {
    if (sheets.length > 0) {
      onFileLoaded(sheets);
    }
  }, [sheets, onFileLoaded]);

  const processFile = useCallback((file: File) => {
    parseFile(file);
  }, [parseFile]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  return (
    <div className={styles.wrapper}>
      <div
        className={`${styles.dropzone} ${isDragging ? styles.dragging : ''}`}
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        role="button"
        tabIndex={0}
        aria-label="엑셀 파일 업로드 영역"
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls"
          className={styles.hiddenInput}
          onChange={handleInputChange}
          aria-hidden="true"
        />
        {isLoading ? (
          <p className={styles.status}>파일 파싱 중...</p>
        ) : (
          <>
            <p className={styles.primary}>엑셀 파일을 드래그하거나 클릭하여 업로드</p>
            <p className={styles.secondary}>.xlsx, .xls 형식 지원</p>
          </>
        )}
      </div>
      {error && (
        <p className={styles.error} role="alert">{error}</p>
      )}
    </div>
  );
}
