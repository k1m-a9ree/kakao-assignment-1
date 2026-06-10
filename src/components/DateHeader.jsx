// 오른쪽 상단용 컴팩트 날짜 조작 컴포넌트
export function DateHeader({ selectedDate, onPrevDay, onNextDay }) {
  // 선택된 날짜를 "MM.DD(요일)" 형태의 짧은 포맷으로 변환하여 공간 차지 최소화
  const formattedDate = selectedDate.toLocaleDateString('ko-KR', {
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
  }).replace(/\s/g, ''); // 공백 제거 (예: 6.10.(수))

  return (
    <div className="flex items-center gap-1 bg-gray-50 border border-gray-100 px-2 py-1.5 rounded-lg shrink-0 select-none">
      {/* 이전 날 버튼 */}
      <button
        onClick={onPrevDay}
        className="p-0.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-md transition-colors"
        aria-label="이전 날짜"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          className="w-3.5 h-3.5 stroke-[2.5]"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
      </button>

      {/* 짧은 날짜 텍스트 */}
      <span className="text-[11px] font-bold text-gray-600 px-1 min-w-[55px] text-center">
        {formattedDate}
      </span>

      {/* 다음 날 버튼 */}
      <button
        onClick={onNextDay}
        className="p-0.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-md transition-colors"
        aria-label="다음 날짜"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          className="w-3.5 h-3.5 stroke-[2.5]"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
      </button>
    </div>
  );
}
