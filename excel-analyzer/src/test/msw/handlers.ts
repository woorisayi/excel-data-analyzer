import { http, HttpResponse } from 'msw';

// Direct Ollama API endpoint (no OpenAI SDK)
export const OLLAMA_URL = 'http://localhost:11434/api/chat';

export const ollamaSuccessResponse = {
  model: 'llama3.2',
  message: {
    role: 'assistant',
    content: JSON.stringify({
      text: '평균은 3.0000이고 표준편차는 1.4142입니다.',
      stats: {
        mean: 3,
        stddev: 1.4142135623730951,
        volatility: 47.14,
        min: 1,
        max: 5,
        rawData: [1, 2, 3, 4, 5],
        chartData: [
          { name: '1', value: 1 },
          { name: '2', value: 2 },
          { name: '3', value: 3 },
          { name: '4', value: 4 },
          { name: '5', value: 5 },
        ],
      },
    }),
  },
  done: true,
};

export const handlers = [
  http.post(OLLAMA_URL, () => {
    return HttpResponse.json(ollamaSuccessResponse);
  }),
];
