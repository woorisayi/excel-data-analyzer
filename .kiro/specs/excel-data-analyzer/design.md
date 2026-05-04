# Design Document

## Overview

React TypeScript 기반의 엑셀 데이터 분석 앱입니다. 사용자가 엑셀 파일을 업로드하면 SheetJS로 파싱하여 테이블로 표시하고, 원하는 셀을 선택·저장한 뒤 LLM API(OpenAI)에 통계 분석을 요청하고 Recharts로 결과를 시각화합니다.

## Architecture

```
App
├── FileUploader          # 엑셀 파일 업로드 및 파싱
├── SheetTabs             # 멀티 시트 탭 전환
├── DataTable             # 전체 셀 데이터 테이블 표시 + 셀 선택
├── SelectionPanel        # 선택된 셀 목록 및 저장 버튼
├── AnalysisPanel         # 분석 유형 선택 + 분석 요청 버튼
└── ResultPanel
    ├── StatsSummary      # 통계 수치 표시
    └── AnalysisChart     # Recharts 그래프
```

### Data Flow
```
Excel File → SheetJS 파싱 → Cell_Data 상태
Cell_Data → DataTable 렌더링 → 사용자 셀 선택
Selected_Cells → LLM API 요청 → Analysis_Result
Analysis_Result → StatsSummary + AnalysisChart 렌더링
```

### State Management
- React `useState` / `useReducer`로 로컬 상태 관리
- 커스텀 훅으로 관심사 분리 (파일 파싱, 셀 선택, LLM 호출)
- 상태는 App에서 관리하고 props로 전달

## Components and Interfaces

### Data Models

```typescript
interface CellData {
  row: number;
  col: number;
  value: string | number | null;
}

interface SheetData {
  name: string;
  cells: CellData[][];   // [row][col]
  headers: string[];     // 열 헤더 (A, B, C... 또는 첫 행)
}

interface SelectedCell {
  row: number;
  col: number;
  value: number;         // 숫자 값만 분석 대상
}

type AnalysisType = 'stddev' | 'volatility' | 'mean' | 'all';

type ChartType = 'bar' | 'line' | 'scatter';

interface AnalysisResult {
  mean: number;
  stddev: number;
  volatility: number;
  min: number;
  max: number;
  rawData: number[];
  chartData: { name: string; value: number }[];
}

interface AppState {
  sheets: SheetData[];
  activeSheet: number;
  selectedCells: SelectedCell[];
  savedCells: SelectedCell[];
  analysisType: AnalysisType;
  chartType: ChartType;
  analysisResult: AnalysisResult | null;
  isLoading: boolean;
  error: string | null;
}
```

### FileUploader Component
- Props: `onFileLoaded: (sheets: SheetData[]) => void`
- 드래그 앤 드롭 및 클릭 업로드 지원
- SheetJS(`xlsx` 패키지)로 파일 파싱
- `.xlsx`, `.xls` 확장자 검증

### SheetTabs Component
- Props: `sheets: SheetData[]`, `activeSheet: number`, `onSheetChange: (index: number) => void`
- 시트 이름 탭 렌더링

### DataTable Component
- Props: `sheet: SheetData`, `selectedCells: SelectedCell[]`, `onCellClick: (cell: SelectedCell) => void`
- 가상 스크롤 고려 (행이 많을 경우)
- 선택된 셀 하이라이트 (CSS 클래스 토글)
- 열/행 헤더 sticky 포지션

### SelectionPanel Component
- Props: `selectedCells: SelectedCell[]`, `onSave: () => void`, `onClear: () => void`
- 선택된 셀 값 목록 표시
- 저장 및 초기화 버튼

### AnalysisPanel Component
- Props: `savedCells: SelectedCell[]`, `analysisType: AnalysisType`, `onAnalysisTypeChange`, `onAnalyze: () => void`, `isLoading: boolean`
- 분석 유형 선택 (체크박스 또는 드롭다운)
- 분석 요청 버튼

### ResultPanel Component
- Props: `result: AnalysisResult`, `chartType: ChartType`, `onChartTypeChange`
- StatsSummary: 평균, 표준편차, 변동성, 최솟값, 최댓값 카드 표시
- AnalysisChart: Recharts `BarChart` / `LineChart` / `ScatterChart` 조건부 렌더링

## Data Models

### LLM API Request/Response

```typescript
// OpenAI Chat Completions API 사용
interface LLMRequest {
  model: string;           // 'gpt-4o-mini' 등
  messages: [
    { role: 'system'; content: string },
    { role: 'user'; content: string }   // 데이터 + 분석 유형 포함
  ];
}

// LLM 응답은 JSON 형식으로 파싱
// { mean, stddev, volatility, min, max, chartData }
```

### Prompt Strategy
- 시스템 프롬프트: "You are a statistical analysis assistant. Return results as JSON only."
- 유저 프롬프트: 선택된 숫자 배열 + 요청 분석 유형
- `response_format: { type: 'json_object' }` 사용으로 안정적인 JSON 응답 확보

## Error Handling

### File Upload
- 비지원 확장자: 업로드 차단 + 안내 메시지
- 빈 파일: 파싱 후 빈 배열 감지 → 안내 메시지
- 파싱 오류: try/catch로 잡아 에러 상태 설정

### Cell Selection
- 숫자가 아닌 셀 선택 시: 안내 메시지 표시 (분석은 숫자 값만 가능)
- 빈 선택으로 저장 시도: 인라인 유효성 검사 메시지

### LLM API
- 네트워크 오류 / 타임아웃: 에러 메시지 + 재시도 버튼
- API 키 미설정: 환경변수 누락 안내
- JSON 파싱 실패: 폴백으로 클라이언트 사이드 계산 수행

## Testing Strategy

### Unit Testing
- `useExcelParser` 훅: 파일 파싱 결과 검증
- `useCellSelection` 훅: 선택/해제 로직 검증
- `useLLMAnalysis` 훅: API 호출 및 응답 파싱 검증

### Integration Testing
- 파일 업로드 → 테이블 렌더링 플로우
- 셀 선택 → 저장 → 분석 요청 플로우

### Testing Tools
- Vitest + React Testing Library
- MSW(Mock Service Worker)로 LLM API 모킹

## Technical Stack

### Dependencies
```json
{
  "react": "^18.0.0",
  "typescript": "^5.0.0",
  "xlsx": "^0.18.5",
  "recharts": "^2.10.0",
  "openai": "^4.0.0"
}
```

### Environment Variables
```
VITE_OPENAI_API_KEY=sk-...
VITE_OPENAI_MODEL=gpt-4o-mini
```

### Build Tool
- Vite (TypeScript 템플릿)

### Styling
- CSS Modules (컴포넌트별 스코프)
- 반응형 레이아웃 (모바일 지원)
