import { useState } from 'react';

// Todo 생성 입력창과 추가 버튼을 담당하는 컴포넌트
export function TodoInput({ onAddTodo }) {
  const [text, setText] = useState('');
  const [showError, setShowError] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();

    // 입력값이 비어있으면 Todo를 생성하지 않고 안내 메시지를 표시
    if (trimmed === '') {
      setShowError(true);
      return;
    }

    onAddTodo(trimmed);
    setText('');
    setShowError(false);
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6">
      <div className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (e.target.value.trim() !== '') setShowError(false);
          }}
          placeholder="할 일을 입력하세요..."
          className={`flex-1 px-4 py-3 border rounded-xl text-sm outline-none transition-colors ${
            showError ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-primary'
          }`}
        />
        <button
          type="submit"
          className="px-5 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors"
        >
          추가
        </button>
      </div>
      
      {/* 입력값이 비어있을 때 표시되는 안내 메시지 */}
      {showError && (
        <p className="text-xs text-red-500 mt-1.5 font-medium">
          할 일을 입력해주세요.
        </p>
      )}
    </form>
  );
}
