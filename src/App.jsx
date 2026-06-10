import { useState, useEffect } from 'react';
import { TodoInput } from './components/TodoInput';
import { TodoList } from './components/TodoList';
import { DateHeader } from './components/DateHeader';

// 로컬스토리지 백업 데이터용 키 정의
const LOCAL_STORAGE_KEY = 'taskflow_todos_simple';
const LOCAL_STORAGE_DATE_KEY = 'taskflow_selected_date';
const LOCAL_STORAGE_FILTER_KEY = 'taskflow_current_filter';

function App() {
  // 1. 상태 선언: 최초 실행 시 로컬스토리지에서 복원하고 없으면 빈 배열로 시작
  const [todos, setTodos] = useState(() => {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (stored) {
      try {
        // 새로고침 시 이전에 수정 모드(isEditing) 상태였던 투두들은 안전하게 일반 모드로 리셋
        return JSON.parse(stored).map(todo => ({ ...todo, isEditing: false }));
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  // 1-2. 필터 상태 복원: 저장된 필터가 있으면 복원하고 없으면 'all' 기본값 사용
  const [currentFilter, setCurrentFilter] = useState(() => {
    return localStorage.getItem(LOCAL_STORAGE_FILTER_KEY) || 'all';
  });

  // 1-3. 날짜 상태 복원: 저장된 선택일이 있으면 복원하고 없으면 오늘 날짜 기본값 사용
  const [selectedDate, setSelectedDate] = useState(() => {
    const stored = localStorage.getItem(LOCAL_STORAGE_DATE_KEY);
    return stored ? new Date(stored) : new Date();
  });

  // 할 일 목록(todos)의 상태가 바뀔 때마다 로컬스토리지에 저장
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_FILTER_KEY, currentFilter);
  }, [currentFilter]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_DATE_KEY, selectedDate.toISOString());
  }, [selectedDate]);



  // Date 객체를 YYYY-MM-DD 형식의 문자열 키로 변환하는 헬퍼 함수
  const getFormattedDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // 이전 날짜로 변경
  const handlePrevDay = () => {
    setSelectedDate((prev) => {
      const next = new Date(prev);
      next.setDate(prev.getDate() - 1);
      return next;
    });
  };

  // 다음 날짜로 변경
  const handleNextDay = () => {
    setSelectedDate((prev) => {
      const next = new Date(prev);
      next.setDate(prev.getDate() + 1);
      return next;
    });
  };

  // 2. CRUD 비즈니스 로직

  // 2-1. 추가 (Create)
  const handleAddTodo = (text) => {
    const newTodo = {
      id: Date.now(),
      text,
      completed: false,
      isEditing: false,
      date: getFormattedDateKey(selectedDate), // 선택된 날짜 문자열 키 저장
    };
    setTodos((prev) => [...prev, newTodo]);
  };

  // 2-2. 완료 상태 토글 (Update - Complete Status)
  const handleToggle = (id) => {
    setTodos((prev) =>
      prev.map((todo) => {
        if (todo.id === id) {
          return { ...todo, completed: !todo.completed };
        }
        return todo;
      })
    );
  };

  // 2-3. 수정 모드 활성화 (Update - Edit Mode Start)
  const handleStartEdit = (id) => {
    setTodos((prev) =>
      prev.map((todo) => ({
        ...todo,
        isEditing: todo.id === id,
      }))
    );
  };

  // 2-4. 수정된 내용 저장 (Update - Edit Save)
  const handleSaveEdit = (id, newText) => {
    setTodos((prev) =>
      prev.map((todo) => {
        if (todo.id === id) {
          return { ...todo, text: newText, isEditing: false };
        }
        return todo;
      })
    );
  };

  // 2-5. 수정 모드 취소 (Update - Edit Cancel)
  const handleCancelEdit = (id) => {
    setTodos((prev) =>
      prev.map((todo) => {
        if (todo.id === id) {
          return { ...todo, isEditing: false };
        }
        return todo;
      })
    );
  };

  // 2-6. 삭제 (Delete)
  const handleDelete = (id) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  return (
    <div className="min-h-screen w-full bg-[#f8f7fc] text-[#1c1a22] flex items-center justify-center font-sans antialiased">
      <div className="w-full max-w-[500px] p-6">
        {/* 메인 Todo 카드 레이아웃 */}
        <main className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 flex flex-col gap-6">
          {/* 타이틀 및 날짜 선택 헤더 영역 (우측 정렬 flex 적용) */}
          <header className="border-b border-gray-100 pb-4 flex justify-between items-center gap-4">
            <h1 className="text-2xl font-extrabold text-primary tracking-tight">
              Task Flow
            </h1>
            <DateHeader
              selectedDate={selectedDate}
              onPrevDay={handlePrevDay}
              onNextDay={handleNextDay}
            />
          </header>

          {/* 할 일 입력창 컴포넌트 */}
          <TodoInput onAddTodo={handleAddTodo} />

          {/* 할 일 목록 렌더링 컴포넌트 (날짜 관련 정보 하위 전달) */}
          <TodoList
            todos={todos}
            selectedDate={selectedDate}
            getFormattedDateKey={getFormattedDateKey}
            currentFilter={currentFilter}
            onChangeFilter={setCurrentFilter}
            onToggle={handleToggle}
            onStartEdit={handleStartEdit}
            onSaveEdit={handleSaveEdit}
            onCancelEdit={handleCancelEdit}
            onDelete={handleDelete}
          />
        </main>
      </div>
    </div>
  );
}

export default App;
