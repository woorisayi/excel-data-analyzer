import { useState, useRef, useEffect } from 'react';
import type { SelectedCell, ChatMessage } from '../types';
import styles from './AnalysisPanel.module.css';

interface AnalysisPanelProps {
  savedCells: SelectedCell[];
  messages: ChatMessage[];
  isLoading: boolean;
  ollamaError?: boolean;
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
}

export function AnalysisPanel({
  savedCells,
  messages,
  isLoading,
  ollamaError = false,
  onSendMessage,
  onClearChat,
}: AnalysisPanelProps) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || savedCells.length === 0) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h3 className={styles.title}>데이터 분석 채팅</h3>
        <div className={styles.headerRight}>
          <span className={`${styles.status} ${ollamaError ? styles.statusOff : styles.statusOn}`}>
            {ollamaError ? '로컬 계산' : 'Ollama'}
          </span>
          {messages.length > 0 && (
            <button className={styles.clearBtn} onClick={onClearChat} aria-label="채팅 초기화">
              초기화
            </button>
          )}
        </div>
      </div>

      <div className={styles.chatArea}>
        {messages.length === 0 && (
          <div className={styles.placeholder}>
            {savedCells.length === 0
              ? '셀을 선택하고 저장한 뒤 질문해보세요.'
              : `${savedCells.length}개 셀이 준비됐어요. 자유롭게 질문해보세요.\n예) "평균이 얼마야?", "이상치가 있어?", "데이터 추세를 분석해줘"`}
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`${styles.message} ${msg.role === 'user' ? styles.userMsg : styles.assistantMsg}`}
          >
            <span className={styles.msgRole}>{msg.role === 'user' ? '나' : 'AI'}</span>
            <p className={styles.msgContent}>{msg.content}</p>
          </div>
        ))}

        {isLoading && (
          <div className={`${styles.message} ${styles.assistantMsg}`}>
            <span className={styles.msgRole}>AI</span>
            <p className={styles.typing}>
              <span />
              <span />
              <span />
            </p>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <form className={styles.inputArea} onSubmit={handleSubmit}>
        <textarea
          className={styles.textarea}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={savedCells.length === 0 ? '셀을 먼저 저장해주세요' : '질문을 입력하세요 (Enter로 전송)'}
          disabled={isLoading || savedCells.length === 0}
          rows={2}
          aria-label="질문 입력"
        />
        <button
          type="submit"
          className={styles.sendBtn}
          disabled={!input.trim() || isLoading || savedCells.length === 0}
          aria-label="전송"
        >
          전송
        </button>
      </form>
    </div>
  );
}
