import useTodos from './hooks/useTodos';
import TodoInput from './components/TodoInput';
import TodoList from './components/TodoList';
import TodoFilter from './components/TodoFilter';
import './App.css';

function App() {
  const { todos, filter, addTodo, toggleTodo, deleteTodo, setFilter } = useTodos();

  return (
    <div className="app">
      <h1>Todo List</h1>
      <TodoInput onAddTodo={addTodo} />
      <TodoFilter currentFilter={filter} onFilterChange={setFilter} />
      <TodoList todos={todos} onToggleTodo={toggleTodo} onDeleteTodo={deleteTodo} />
    </div>
  );
}

export default App;
