import type { FilterType } from '../types';

interface TodoFilterProps {
  currentFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

const filters: { label: string; value: FilterType }[] = [
  { label: '전체', value: 'all' },
  { label: '미완료', value: 'active' },
  { label: '완료', value: 'completed' },
];

function TodoFilter({ currentFilter, onFilterChange }: TodoFilterProps) {
  return (
    <div className="todo-filter" role="group" aria-label="할 일 필터">
      {filters.map(({ label, value }) => (
        <button
          key={value}
          onClick={() => onFilterChange(value)}
          className={currentFilter === value ? 'active' : ''}
          aria-pressed={currentFilter === value}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default TodoFilter;
