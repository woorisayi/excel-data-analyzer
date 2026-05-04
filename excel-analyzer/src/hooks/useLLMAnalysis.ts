import { useState, useCallback } from 'react';
import type { SelectedCell, ChatMessage, AnalysisResult } from '../types';

const OLLAMA_BASE_URL = (import.meta.env.VITE_OLLAMA_BASE_URL ?? 'http://localhost:11434').replace(/\/v1$/, '');
const OLLAMA_MODEL = import.meta.env.VITE_OLLAMA_MODEL ?? 'llama3.2';

interface OllamaMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

// Direct fetch to Ollama — avoids CORS issues caused by OpenAI SDK custom headers
async function ollamaChat(messages: OllamaMessage[]): Promise<string> {
  const res = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      messages,
      stream: false,
      format: 'json',
    }),
  });

  if (!res.ok) throw new Error(`Ollama error: ${res.status}`);
  const data = await res.json() as { message?: { content?: string } };
  return data.message?.content ?? '';
}

function buildSystemPrompt(values: number[]): string {
  return `You are a data analysis assistant. The user has selected the following numeric data from an Excel file:
Data: [${values.join(', ')}]
Count: ${values.length}

When answering, ALWAYS respond with a JSON object in this exact format:
{
  "text": "한국어로 된 분석 설명 텍스트",
  "stats": {
    "mean": number,
    "stddev": number,
    "volatility": number,
    "min": number,
    "max": number,
    "rawData": number[],
    "chartData": [{ "name": string, "value": number }]
  }
}

Rules:
- "text" field: answer the user's question in Korean, concise and clear
- "stats" field: always compute and include all statistics
- volatility = (stddev / mean) * 100
- chartData: one entry per data point, name = index as string ("1","2",...), value = the number
- Return ONLY the JSON object, no markdown code blocks, no extra text`;
}

function computeLocally(values: number[]): AnalysisResult {
  const n = values.length;
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const variance = values.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / n;
  const stddev = Math.sqrt(variance);
  const volatility = mean !== 0 ? (stddev / Math.abs(mean)) * 100 : 0;
  return {
    mean, stddev, volatility,
    min: Math.min(...values),
    max: Math.max(...values),
    rawData: values,
    chartData: values.map((v, i) => ({ name: String(i + 1), value: v })),
  };
}

function localAnswer(question: string, values: number[]): { text: string; stats: AnalysisResult | null } {
  if (values.length === 0) {
    return { text: '분석할 데이터가 없습니다. 셀을 선택하고 저장해주세요.', stats: null };
  }
  const stats = computeLocally(values);
  const q = question.toLowerCase();
  let text = '';
  if (q.includes('평균') || q.includes('mean')) text = `평균은 ${stats.mean.toFixed(4)}입니다.`;
  else if (q.includes('표준편차') || q.includes('stddev')) text = `표준편차는 ${stats.stddev.toFixed(4)}입니다.`;
  else if (q.includes('변동성') || q.includes('volatility')) text = `변동성(CV)은 ${stats.volatility.toFixed(2)}%입니다.`;
  else if (q.includes('최소') || q.includes('min')) text = `최솟값은 ${stats.min}입니다.`;
  else if (q.includes('최대') || q.includes('max')) text = `최댓값은 ${stats.max}입니다.`;
  else text = `기본 통계 (Ollama 미연결 — 로컬 계산)\n• 평균: ${stats.mean.toFixed(4)}\n• 표준편차: ${stats.stddev.toFixed(4)}\n• 변동성: ${stats.volatility.toFixed(2)}%\n• 최솟값: ${stats.min}\n• 최댓값: ${stats.max}`;
  return { text, stats };
}

function stripCodeFences(raw: string): string {
  return raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
}

interface UseLLMChatReturn {
  messages: ChatMessage[];
  analysisResult: AnalysisResult | null;
  isLoading: boolean;
  ollamaError: boolean;
  sendMessage: (userText: string, cells: SelectedCell[]) => Promise<void>;
  clearChat: () => void;
}

export function useLLMAnalysis(): UseLLMChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [ollamaError, setOllamaError] = useState(false);

  const sendMessage = useCallback(async (userText: string, cells: SelectedCell[]) => {
    if (!userText.trim()) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: userText,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);
    setOllamaError(false);

    const values = cells.map((c) => c.value);
    const history: OllamaMessage[] = messages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

    try {
      const raw = stripCodeFences(await ollamaChat([
        { role: 'system', content: buildSystemPrompt(values) },
        ...history,
        { role: 'user', content: userText },
      ]));

      let displayText = '응답을 처리하지 못했습니다.';
      try {
        const parsed = JSON.parse(raw) as { text?: string; stats?: AnalysisResult };
        if (parsed.text) displayText = parsed.text;
        if (parsed.stats) setAnalysisResult(parsed.stats);
      } catch {
        displayText = raw || '응답 파싱 실패. 로컬 계산으로 대체합니다.';
        if (values.length > 0) setAnalysisResult(computeLocally(values));
      }

      setMessages((prev) => [...prev, {
        id: crypto.randomUUID(), role: 'assistant', content: displayText, timestamp: Date.now(),
      }]);
    } catch {
      setOllamaError(true);
      const { text, stats } = localAnswer(userText, values);
      if (stats) setAnalysisResult(stats);
      setMessages((prev) => [...prev, {
        id: crypto.randomUUID(), role: 'assistant', content: text, timestamp: Date.now(),
      }]);
    } finally {
      setIsLoading(false);
    }
  }, [messages]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setAnalysisResult(null);
    setOllamaError(false);
  }, []);

  return { messages, analysisResult, isLoading, ollamaError, sendMessage, clearChat };
}
