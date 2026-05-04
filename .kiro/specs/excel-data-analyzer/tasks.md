# Implementation Plan

- [x] 1. 프로젝트 초기 설정






  - Vite + React + TypeScript 프로젝트 생성
  - `xlsx`, `recharts`, `openai` 의존성 설치
  - `components/`, `hooks/`, `types/` 폴더 구조 생성
  - `.env` 파일에 `VITE_OPENAI_API_KEY`, `VITE_OPENAI_MODEL` 환경변수 설정
  - _Requirements: 전체 시스템 기반_

- [x] 2. TypeScript 타입 및 인터페이스 정의





  - `CellData`, `SheetData`, `SelectedCell` 인터페이스 작성
  - `AnalysisType`, `ChartType` 타입 정의
  - `AnalysisResult`, `AppState` 인터페이스 작성
  - _Requirements: 1.1, 2.1, 3.1, 4.3, 5.1_

- [x] 3. useExcelParser 훅 구현



  - SheetJS로 `.xlsx`/`.xls` 파일 파싱 로직 작성
  - 멀티 시트 지원 (`SheetData[]` 반환)
  - 비지원 형식 및 빈 파일 에러 처리
  - _Requirements: 1.1, 1.2, 1.4_

- [x] 4. FileUploader 컴포넌트 구현



  - 파일 input 및 드래그 앤 드롭 UI 작성
  - `useExcelParser` 훅 연결
  - 파일 형식 검증 및 에러 메시지 표시
  - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [x] 5. DataTable 컴포넌트 구현


  - 행/열 헤더 sticky 포지션으로 테이블 렌더링
  - SheetTabs 컴포넌트로 멀티 시트 탭 전환 구현
  - _Requirements: 2.1, 2.2, 2.3_

- [x] 6. useCellSelection 훅 구현


  - 셀 클릭 시 `selectedCells` 추가/제거 토글 로직
  - 숫자가 아닌 셀 선택 방지 및 안내 메시지
  - 저장 시 `savedCells`로 확정하는 로직
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 7. DataTable 셀 선택 기능 연결 및 SelectionPanel 구현


  - DataTable에 셀 클릭 핸들러 및 선택 하이라이트 CSS 적용
  - SelectionPanel에 선택된 셀 목록, 저장 버튼, 초기화 버튼 구현
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 8. useLLMAnalysis 훅 구현


  - OpenAI API 호출 로직 작성 (시스템/유저 프롬프트 구성)
  - `response_format: json_object`로 `AnalysisResult` 파싱
  - 로딩 상태, 에러 처리, 재시도 로직
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [x] 9. AnalysisPanel 컴포넌트 구현


  - 분석 유형 선택 UI (표준편차, 변동성, 평균 등)
  - 분석 요청 버튼 및 로딩 스피너 표시
  - `useLLMAnalysis` 훅 연결
  - _Requirements: 4.1, 4.2, 4.4, 4.5_

- [x] 10. ResultPanel 컴포넌트 구현


  - StatsSummary: 평균, 표준편차, 변동성, 최솟값, 최댓값 카드 표시
  - AnalysisChart: Recharts로 막대/선/산점도 차트 조건부 렌더링
  - 차트 유형 선택 UI 및 툴팁 설정
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [x] 11. App 컴포넌트 통합 및 전체 레이아웃



  - 모든 컴포넌트를 App에서 조합하고 상태/핸들러 연결
  - CSS Modules로 전체 레이아웃 및 반응형 스타일링 적용
  - _Requirements: 전체 요구사항 통합_

- [x] 12. 단위 테스트 작성





  - `useExcelParser`, `useCellSelection`, `useLLMAnalysis` 훅 테스트
  - MSW로 OpenAI API 모킹
  - _Requirements: 전체 요구사항 검증_
