import {
  BarChart, Bar,
  LineChart, Line,
  ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import type { AnalysisResult, ChartType } from '../types';
import styles from './ResultPanel.module.css';

interface ResultPanelProps {
  result: AnalysisResult;
  chartType: ChartType;
  onChartTypeChange: (type: ChartType) => void;
}

const CHART_OPTIONS: { value: ChartType; label: string }[] = [
  { value: 'bar', label: '막대 차트' },
  { value: 'line', label: '선 차트' },
  { value: 'scatter', label: '산점도' },
];

function fmt(n: number): string {
  return isNaN(n) ? '-' : n.toFixed(4);
}

export function ResultPanel({ result, chartType, onChartTypeChange }: ResultPanelProps) {
  const stats = [
    { label: '평균 (Mean)', value: fmt(result.mean) },
    { label: '표준편차 (Std Dev)', value: fmt(result.stddev) },
    { label: '변동성 (Volatility)', value: `${fmt(result.volatility)}%` },
    { label: '최솟값 (Min)', value: fmt(result.min) },
    { label: '최댓값 (Max)', value: fmt(result.max) },
  ];

  // Scatter needs {x, y} format
  const scatterData = result.chartData.map((d, i) => ({ x: i + 1, y: d.value }));

  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>분석 결과</h3>

      <div className={styles.statsGrid}>
        {stats.map((s) => (
          <div key={s.label} className={styles.statCard}>
            <span className={styles.statLabel}>{s.label}</span>
            <span className={styles.statValue}>{s.value}</span>
          </div>
        ))}
      </div>

      <div className={styles.chartControls}>
        {CHART_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className={`${styles.chartBtn} ${chartType === opt.value ? styles.active : ''}`}
            onClick={() => onChartTypeChange(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className={styles.chartWrapper}>
        <ResponsiveContainer width="100%" height={280}>
          {chartType === 'bar' ? (
            <BarChart data={result.chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#4263eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : chartType === 'line' ? (
            <LineChart data={result.chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#4263eb" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          ) : (
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" name="인덱스" />
              <YAxis dataKey="y" name="값" />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Scatter data={scatterData} fill="#4263eb" />
            </ScatterChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
