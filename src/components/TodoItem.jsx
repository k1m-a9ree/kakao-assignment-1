import { useState, useEffect, useRef } from 'react';

// 개별 Todo의 읽기/수정/삭제/완료 처리를 담당하는 컴포넌트
export function TodoItem({ todo, onToggle, onStartEdit, onSaveEdit, onCancelEdit, onDelete }) {
  const [editText, setEditText] = useState(todo.text);
  const editInputRef = useRef(null);

  // 수정창이 열릴 때 입력 필드에 자동으로 포커스
  useEffect(() => {
    if (todo.isEditing && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [todo.isEditing]);

  const handleSave = () => {
    const trimmed = editText.trim();
    if (trimmed === '') {
      alert('내용을 입력해주세요.');
      return;
    }
    onSaveEdit(todo.id, trimmed);
  };

  return (
    <li className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl shadow-sm">
      {todo.isEditing ? (
        // [수정 모드]
        <div className="flex items-center gap-2 w-full">
          <input
            ref={editInputRef}
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            className="flex-1 px-3 py-1.5 border border-primary rounded-lg text-sm outline-none"
          />
          <button
            onClick={handleSave}
            className="px-3 py-1.5 bg-primary text-white text-xs rounded-lg hover:bg-primary-hover"
          >
            저장
          </button>
          <button
            onClick={() => onCancelEdit(todo.id)}
            className="px-3 py-1.5 bg-gray-200 text-gray-700 text-xs rounded-lg hover:bg-gray-300"
          >
            취소
          </button>
        </div>
      ) : (
        // [일반 읽기 모드]
        <>
          <div className="flex items-center gap-3">
            {/* 완료 여부를 표시하는 체크 박스 */}
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => onToggle(todo.id)}
              className="accent-primary w-4 h-4 cursor-pointer"
            />
            {/* 완료 시 텍스트에 취소선 및 색상 변경으로 시각적 구분 */}
            <span
              className={`text-sm font-medium ${
                todo.completed ? 'line-through text-gray-400' : 'text-gray-800'
              }`}
            >
              {todo.text}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            {/* 수정 버튼 */}
            {!todo.completed && (
              <button
                onClick={() => onStartEdit(todo.id)}
                className="px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg text-gray-600 hover:border-primary hover:text-primary transition-colors"
              >
                수정
              </button>
            )}
            {/* 삭제 버튼 */}
            <button
              onClick={() => onDelete(todo.id)}
              className="px-2.5 py-1.5 text-xs bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 transition-colors"
            >
              삭제
            </button>
          </div>
        </>
      )}
    </li>
  );
}
