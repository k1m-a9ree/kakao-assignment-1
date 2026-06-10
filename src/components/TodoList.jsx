import { TodoItem } from './TodoItem';

// Todo 리스트 목록 및 필터링 처리를 담당하는 컴포넌트
export function TodoList({
  todos,
  selectedDate,
  getFormattedDateKey,
  currentFilter,
  onChangeFilter,
  onToggle,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onDelete,
}) {
  // 선택된 날짜 문자열 키 구하기 (YYYY-MM-DD)
  const dateKey = getFormattedDateKey(selectedDate);

  // 1차 필터링: 선택된 날짜에 매칭되는 할 일 목록
  const dateTodos = todos.filter((todo) => todo.date === dateKey);

  // 2차 필터링: 선택된 필터 탭에 맞추어 목록 필터링
  const filteredTodos = dateTodos.filter((todo) => {
    if (currentFilter === 'active') return !todo.completed;
    if (currentFilter === 'completed') return todo.completed;
    return true; // 'all'
  });



  return (
    <section className="flex flex-col gap-4">
      {/* 필터 탭 영역 (개수 카운터 삭제 및 우측 정렬 적용) */}
      <div className="flex justify-end items-center px-1">
        
        {/* 필터 선택 탭 */}
        <div className="flex bg-gray-100 p-1 rounded-xl gap-1">
          <button
            onClick={() => onChangeFilter('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              currentFilter === 'all'
                ? 'bg-white text-primary shadow-sm'
                : 'text-gray-500 hover:text-primary'
            }`}
          >
            전체
          </button>
          <button
            onClick={() => onChangeFilter('active')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              currentFilter === 'active'
                ? 'bg-white text-primary shadow-sm'
                : 'text-gray-500 hover:text-primary'
            }`}
          >
            진행 중
          </button>
          <button
            onClick={() => onChangeFilter('completed')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              currentFilter === 'completed'
                ? 'bg-white text-primary shadow-sm'
                : 'text-gray-500 hover:text-primary'
            }`}
          >
            완료
          </button>
        </div>
      </div>

      {filteredTodos.length === 0 ? (
        <div className="text-center py-8 text-gray-400 text-sm">
          {currentFilter === 'active'
            ? '진행 중인 할 일이 없습니다.'
            : currentFilter === 'completed'
            ? '완료된 할 일이 없습니다.'
            : '등록된 할 일이 없습니다.'}
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {filteredTodos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={onToggle}
              onStartEdit={onStartEdit}
              onSaveEdit={onSaveEdit}
              onCancelEdit={onCancelEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
