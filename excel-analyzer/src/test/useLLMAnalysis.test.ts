import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from './msw/server';
import { OLLAMA_URL, ollamaSuccessResponse } from './msw/handlers';
import { useLLMAnalysis } from '../hooks/useLLMAnalysis';
import type { SelectedCell } from '../types';

const cells: SelectedCell[] = [
  { row: 0, col: 0, value: 1 },
  { row: 0, col: 1, value: 2 },
  { row: 0, col: 2, value: 3 },
  { row: 0, col: 3, value: 4 },
  { row: 0, col: 4, value: 5 },
];

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('useLLMAnalysis', () => {
  it('sends message and returns analysis result from Ollama', async () => {
    const { result } = renderHook(() => useLLMAnalysis());

    await act(async () => {
      await result.current.sendMessage('데이터 분석해줘', cells);
    });

    expect(result.current.ollamaError).toBe(false);
    expect(result.current.analysisResult).not.toBeNull();
    expect(result.current.analysisResult?.mean).toBe(3);
    expect(result.current.analysisResult?.rawData).toEqual([1, 2, 3, 4, 5]);
    expect(result.current.messages).toHaveLength(2);
    expect(result.current.messages[0].role).toBe('user');
    expect(result.current.messages[1].role).toBe('assistant');
  });

  it('falls back to local computation when Ollama returns invalid JSON', async () => {
    server.use(
      http.post(OLLAMA_URL, () => {
        return HttpResponse.json({
          ...ollamaSuccessResponse,
          message: { role: 'assistant', content: 'not-json' },
        });
      })
    );

    const { result } = renderHook(() => useLLMAnalysis());

    await act(async () => {
      await result.current.sendMessage('분석해줘', cells);
    });

    expect(result.current.analysisResult).not.toBeNull();
    expect(result.current.analysisResult?.rawData).toEqual([1, 2, 3, 4, 5]);
  });

  it('falls back to local computation when Ollama is unreachable', async () => {
    server.use(
      http.post(OLLAMA_URL, () => HttpResponse.error())
    );

    const { result } = renderHook(() => useLLMAnalysis());

    await act(async () => {
      await result.current.sendMessage('평균 알려줘', cells);
    });

    expect(result.current.analysisResult).not.toBeNull();
    expect(result.current.messages[1].role).toBe('assistant');
  });

  it('still sends message and gets response when no cells provided', async () => {
    const { result } = renderHook(() => useLLMAnalysis());

    await act(async () => {
      await result.current.sendMessage('분석해줘', []);
    });

    expect(result.current.messages).toHaveLength(2);
    expect(result.current.messages[0].role).toBe('user');
    expect(result.current.messages[1].role).toBe('assistant');
  });

  it('clearChat resets messages and analysisResult', async () => {
    const { result } = renderHook(() => useLLMAnalysis());

    await act(async () => {
      await result.current.sendMessage('분석해줘', cells);
    });

    act(() => {
      result.current.clearChat();
    });

    expect(result.current.messages).toHaveLength(0);
    expect(result.current.analysisResult).toBeNull();
    expect(result.current.ollamaError).toBe(false);
  });
});
