/**
 * Task Flow - Todo Application
 * Vanilla JS를 사용하여 상태(State) 기반으로 렌더링하고, CRUD를 제어하는 비즈니스 로직입니다.
 */

// 1. 애플리케이션 상태 관리 (State)
const LOCAL_STORAGE_KEY = 'taskflow_todos';
const LOCAL_STORAGE_DATE_KEY = 'taskflow_selected_date';

const storedTodos = localStorage.getItem(LOCAL_STORAGE_KEY);
const storedDate = localStorage.getItem(LOCAL_STORAGE_DATE_KEY);

let todos = storedTodos ? JSON.parse(storedTodos).map(todo => ({ ...todo, isEditing: false })) : [];
let currentFilter = 'all'; // 전체('all'), 진행 중('active'), 완료('completed')
// 저장된 날짜가 있으면 복원하고, 없으면 오늘 날짜로 시작
let selectedDate = storedDate ? new Date(storedDate) : new Date();

// 로컬스토리지 동기화 유틸리티
function saveToLocalStorage() {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(todos));
}

// 2. DOM 요소 선택자 선언
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const todoCounter = document.getElementById('todo-counter');
const validationMsg = document.getElementById('validation-msg');
const emptyState = document.getElementById('empty-state');
const headerMonthEl = document.getElementById('header-month');
const toastContainer = document.getElementById('toast-container');
const filterTabs = document.getElementById('filter-tabs');
const weeklyDaysEl = document.getElementById('weekly-days');
const prevWeekBtn = document.getElementById('prev-week-btn');
const nextWeekBtn = document.getElementById('next-week-btn');

// 3. 애플리케이션 초기화 함수
function init() {
  updateHeaderMonth();
  setupEventListeners();
  render();
}

// 4. 이벤트 리스너 등록 함수
function setupEventListeners() {
  // 할 일 추가 폼 제출 이벤트
  todoForm.addEventListener('submit', handleTodoSubmit);
  
  // 입력 필드 키보드 타이핑 시 에러 메시지 실시간 초기화
  todoInput.addEventListener('input', handleInputClearError);
  
  // 이벤트 위임(Event Delegation)을 통한 리스트 내 요소 클릭 핸들링
  todoList.addEventListener('click', handleListClick);

  // 전역 키보드 엔터키 감지하여 메인 입력창 포커싱
  document.addEventListener('keydown', handleGlobalKeydown);

  // 필터 탭 클릭 이벤트
  filterTabs.addEventListener('click', handleFilterChange);

  // 주간 뷰 이전/다음 주 이동 버튼 및 요일 카드 클릭 이벤트
  prevWeekBtn.addEventListener('click', handlePrevWeek);
  nextWeekBtn.addEventListener('click', handleNextWeek);
  weeklyDaysEl.addEventListener('click', handleWeeklyDayClick);
}

// 5. 헤더 년/월 표시 업데이트 함수
function updateHeaderMonth() {
  const options = { 
    year: 'numeric',
    month: 'long'
  };
  
  // 한국어 포맷(ko-KR)으로 년/월 변환하여 적용 (예: 2026년 6월)
  headerMonthEl.textContent = selectedDate.toLocaleDateString('ko-KR', options);
}

// 6. 상태 변경에 따른 화면 렌더링 함수
function render() {
  // 리스트 초기화
  todoList.innerHTML = '';
  
  const dateKey = getFormattedDateKey(selectedDate);
  
  // 현재 선택된 날짜 및 탭 필터에 맞춰 2단계 필터링된 목록 생성
  const filteredTodos = todos.filter(todo => {
    const matchesDate = todo.date === dateKey;
    if (!matchesDate) return false;
    
    if (currentFilter === 'active') return !todo.completed;
    if (currentFilter === 'completed') return todo.completed;
    return true; // 'all'
  });
  
  // 할 일이 없는 경우 empty state 활성화 및 메시지 다형성 처리
  if (filteredTodos.length === 0) {
    emptyState.style.display = 'flex';
    const emptyTextEl = emptyState.querySelector('.empty-text');
    if (currentFilter === 'active') {
      emptyTextEl.innerHTML = '진행 중인 할 일이 없습니다.<br>오늘의 목표를 새로 추가해보세요!';
    } else if (currentFilter === 'completed') {
      emptyTextEl.innerHTML = '완료된 할 일이 아직 없습니다.<br>오늘의 할 일을 마쳐보세요!';
    } else {
      emptyTextEl.innerHTML = '진행할 할 일이 없습니다.<br>오늘의 목표를 추가해보세요!';
    }
  } else {
    emptyState.style.display = 'none';
  }
  
  // 각 필터링된 Todo 아이템만 동적으로 렌더링
  filteredTodos.forEach(todo => {
    const todoItem = createTodoItemElement(todo);
    todoList.appendChild(todoItem);
  });
  
  // 현재 날짜 기준 전체 Todo 목록 추출
  const dateTodos = todos.filter(todo => todo.date === dateKey);
  
  // 상단 개수 카운터 업데이트
  let counterText = `전체 ${dateTodos.length}개`;
  if (currentFilter === 'active') {
    const activeCount = dateTodos.filter(todo => !todo.completed).length;
    counterText = `진행 중 ${activeCount}개`;
  } else if (currentFilter === 'completed') {
    const completedCount = dateTodos.filter(todo => todo.completed).length;
    counterText = `완료 ${completedCount}개`;
  }
  todoCounter.textContent = counterText;

  // 상태나 할 일 개수가 바뀔 때마다 주간 뷰 정보(특히 개수 배지) 동시 갱신
  renderWeeklyView();
}

// 7. 개별 Todo DOM 엘리먼트 생성 함수
function createTodoItemElement(todo) {
  const li = document.createElement('li');
  li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
  li.dataset.id = todo.id;
  
  // 수정 중인 상태의 마크업
  if (todo.isEditing) {
    li.innerHTML = `
      <div class="todo-item-left">
        <input 
          type="text" 
          class="todo-edit-input" 
          value="${escapeHtml(todo.text)}"
          maxlength="80"
        >
      </div>
      <div class="todo-item-right">
        <button class="btn-icon btn-save" aria-label="저장">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
          </svg>
        </button>
        <button class="btn-icon btn-cancel" aria-label="취소">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    `;
    
    // 렌더링 직후 수정창 포커스 및 커서를 마지막으로 이동
    const editInput = li.querySelector('.todo-edit-input');
    setTimeout(() => {
      editInput.focus();
      const length = editInput.value.length;
      editInput.setSelectionRange(length, length);
    }, 0);
    
    // 엔터키 및 ESC키 이벤트 처리
    editInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        saveTodoEdit(todo.id, editInput.value);
      } else if (e.key === 'Escape') {
        cancelTodoEdit(todo.id);
      }
    });
    
  } else {
    // 일반 상태의 마크업
    li.innerHTML = `
      <div class="todo-item-left">
        <button class="todo-checkbox" aria-label="${todo.completed ? '미완료로 변경' : '완료로 변경'}">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3.5" d="M5 13l4 4L19 7" />
          </svg>
        </button>
        <div class="todo-text-wrapper">
          <span class="todo-text">${escapeHtml(todo.text)}</span>
        </div>
      </div>
      <div class="todo-item-right">
        <button class="btn-icon btn-edit" aria-label="수정">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </button>
        <button class="btn-icon btn-delete" aria-label="삭제">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    `;
  }
  
  return li;
}

// 8. 할 일 추가 이벤트 핸들러
function handleTodoSubmit(e) {
  e.preventDefault();
  
  // 입력값 양끝 공백 제거
  const text = todoInput.value.trim();
  
  // 유효성 검사: 입력값이 비어있을 때
  if (text === '') {
    showValidationError();
    return;
  }
  
  // 새 Todo 객체 생성 및 상태 추가 (날짜 정보 함께 저장)
  const newTodo = {
    id: Date.now(), // 고유 ID로 현재 타임스탬프 활용
    text: text,
    completed: false,
    isEditing: false,
    date: getFormattedDateKey(selectedDate) // YYYY-MM-DD 형식으로 선택된 날짜 저장
  };
  
  todos.push(newTodo);
  saveToLocalStorage(); // 로컬스토리지 저장
  todoInput.value = ''; // 입력창 초기화
  todoInput.focus();   // 입력 포커스 유지
  hideValidationError();
  
  render();
  showToast('할 일이 추가되었습니다.', 'success');
}

// 9. 리스트 내부 요소 클릭 이벤트 위임 핸들러
function handleListClick(e) {
  // 타겟 버튼이나 클릭 대상의 조상 요소 찾기
  const target = e.target;
  const todoItem = target.closest('.todo-item');
  if (!todoItem) return;
  
  const id = parseInt(todoItem.dataset.id, 10);
  
  // 완료 체크박스 클릭 핸들러
  if (target.closest('.todo-checkbox')) {
    toggleTodoComplete(id);
  }
  // 수정 버튼 클릭 핸들러
  else if (target.closest('.btn-edit')) {
    enableTodoEditMode(id);
  }
  // 삭제 버튼 클릭 핸들러
  else if (target.closest('.btn-delete')) {
    deleteTodoItem(id, todoItem);
  }
  // 수정 저장 버튼 클릭 핸들러
  else if (target.closest('.btn-save')) {
    const editInput = todoItem.querySelector('.todo-edit-input');
    saveTodoEdit(id, editInput.value);
  }
  // 수정 취소 버튼 클릭 핸들러
  else if (target.closest('.btn-cancel')) {
    cancelTodoEdit(id);
  }
}

// 10. CRUD 세부 제어 기능들

// 할 일 완료 상태 반전 (Toggle)
function toggleTodoComplete(id) {
  todos = todos.map(todo => {
    if (todo.id === id) {
      const updatedStatus = !todo.completed;
      showToast(updatedStatus ? '할 일을 완료했습니다! 🎉' : '할 일을 진행중으로 변경했습니다.', 'success');
      return { ...todo, completed: updatedStatus };
    }
    return todo;
  });
  saveToLocalStorage(); // 로컬스토리지 저장
  render();
}

// 할 일 수정 모드 진입
function enableTodoEditMode(id) {
  todos = todos.map(todo => {
    if (todo.id === id) {
      return { ...todo, isEditing: true };
    }
    // 다른 아이템이 수정 중이었다면 수정 모드 비활성화 (한 번에 하나의 아이템만 수정)
    return { ...todo, isEditing: false };
  });
  render();
}

// 수정 완료 처리
function saveTodoEdit(id, newText) {
  const trimmedText = newText.trim();
  
  // 수정 시에도 입력값 비었는지 유효성 검사
  if (trimmedText === '') {
    showToast('할 일 내용을 입력해주세요.', 'error');
    return;
  }
  
  todos = todos.map(todo => {
    if (todo.id === id) {
      return { ...todo, text: trimmedText, isEditing: false };
    }
    return todo;
  });
  
  saveToLocalStorage(); // 로컬스토리지 저장
  render();
  showToast('수정이 완료되었습니다.', 'success');
}

// 수정 취소
function cancelTodoEdit(id) {
  todos = todos.map(todo => {
    if (todo.id === id) {
      return { ...todo, isEditing: false };
    }
    return todo;
  });
  render();
}

// 할 일 삭제 (애니메이션 연동)
function deleteTodoItem(id, todoItemElement) {
  // 삭제 슬라이드 아웃 애니메이션 클래스 적용
  todoItemElement.classList.add('removing');
  
  // 애니메이션 재생 완료 후 상태 업데이트 및 화면 리렌더링 (300ms)
  todoItemElement.addEventListener('animationend', () => {
    todos = todos.filter(todo => todo.id !== id);
    saveToLocalStorage(); // 로컬스토리지 저장
    render();
    showToast('할 일이 삭제되었습니다.', 'error');
  }, { once: true });
}

// 11. 에러 및 유효성 시각 처리 도우미
function showValidationError() {
  validationMsg.classList.add('show');
  todoInput.parentElement.style.borderColor = 'var(--danger)';
  todoInput.parentElement.style.boxShadow = '0 0 0 4px rgba(244, 63, 94, 0.15)';
}

function hideValidationError() {
  validationMsg.classList.remove('show');
  todoInput.parentElement.style.borderColor = '';
  todoInput.parentElement.style.boxShadow = '';
}

// 입력 창 타이핑 시 에러 테두리와 메시지 실시간 제거
function handleInputClearError() {
  if (todoInput.value.trim() !== '') {
    hideValidationError();
  }
}

// 전역 키보드 엔터키 감지 핸들러 (수정 모드 등 활성화된 인풋이 없을 때만 포커스 이동)
function handleGlobalKeydown(e) {
  if (e.key === 'Enter') {
    const activeTag = document.activeElement.tagName;
    
    // 현재 포커스된 요소가 input이나 textarea가 아닐 경우에만 메인 입력창으로 포커스
    if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
      e.preventDefault();
      todoInput.focus();
    }
  }
}

// 필터 탭 전환 이벤트 핸들러
function handleFilterChange(e) {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;
  
  // 이미 활성화된 탭이면 무시
  if (btn.classList.contains('active')) return;
  
  // 이전 활성 탭 비활성화 및 클릭된 탭 활성화 시각적 적용
  const tabs = filterTabs.querySelectorAll('.filter-btn');
  tabs.forEach(tab => tab.classList.remove('active'));
  btn.classList.add('active');
  
  // 필터 상태 변경 및 렌더링
  currentFilter = btn.dataset.filter;
  render();
  
  // 필터 변경 피드백 제공
  let filterName = '전체';
  if (currentFilter === 'active') filterName = '진행 중';
  else if (currentFilter === 'completed') filterName = '완료';
  showToast(`필터를 '${filterName}' 상태로 변경했습니다.`, 'success');
}

// 12. 토스트 피드백 알림 시스템
function showToast(message, type = 'success') {
  // 토스트 요소 생성
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  // 토스트 타입별 간단 아이콘
  let iconSvg = '';
  if (type === 'success') {
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>`;
  } else {
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>`;
  }
  
  toast.innerHTML = `${iconSvg} <span>${message}</span>`;
  
  // 컨테이너에 추가
  toastContainer.appendChild(toast);
  
  // 3초 후 엘리먼트 제거 (페이드 아웃 애니메이션 시간 2.8초 고려)
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// XSS 방지를 위한 HTML 문자열 이스케이프 유틸리티
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

// 이전 주차로 주간 이동
function handlePrevWeek() {
  selectedDate.setDate(selectedDate.getDate() - 7);
  localStorage.setItem(LOCAL_STORAGE_DATE_KEY, selectedDate.toISOString()); // 날짜 백업
  updateHeaderMonth();
  render();
  showToast('이전 주로 이동했습니다.', 'success');
}

// 다음 주차로 주간 이동
function handleNextWeek() {
  selectedDate.setDate(selectedDate.getDate() + 7);
  localStorage.setItem(LOCAL_STORAGE_DATE_KEY, selectedDate.toISOString()); // 날짜 백업
  updateHeaderMonth();
  render();
  showToast('다음 주로 이동했습니다.', 'success');
}

// 주간 요일 카드 클릭 핸들러
function handleWeeklyDayClick(e) {
  const card = e.target.closest('.week-day-card');
  if (!card) return;
  
  const dateStr = card.dataset.date;
  selectedDate = new Date(dateStr);
  localStorage.setItem(LOCAL_STORAGE_DATE_KEY, selectedDate.toISOString()); // 날짜 백업
  updateHeaderMonth();
  render();
}

// 특정 날짜의 월요일 구하는 함수
function getMonday(d) {
  const date = new Date(d);
  const day = date.getDay();
  // 일요일(0)일 경우 -6일 처리, 그 외 요일은 1(월요일) - 요일수 만큼 더함
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(date.setDate(diff));
}

// 주간 7일 날짜 리스트 및 Todo 개수 배지 동적 렌더링
function renderWeeklyView() {
  weeklyDaysEl.innerHTML = '';
  
  const monday = getMonday(selectedDate);
  const todayStr = getFormattedDateKey(new Date());
  const activeStr = getFormattedDateKey(selectedDate);
  const dayOfWeekNames = ['월', '화', '수', '목', '금', '토', '일'];
  
  for (let i = 0; i < 7; i++) {
    const currentDay = new Date(monday);
    currentDay.setDate(monday.getDate() + i);
    
    const dateKey = getFormattedDateKey(currentDay);
    const dateNum = currentDay.getDate();
    const dayOfWeekName = dayOfWeekNames[i];
    
    // 이 날짜의 할 일 개수 계산
    const todoCount = todos.filter(todo => todo.date === dateKey).length;
    
    const isToday = dateKey === todayStr;
    const isActive = dateKey === activeStr;
    
    const card = document.createElement('div');
    card.className = `week-day-card ${isToday ? 'today' : ''} ${isActive ? 'active' : ''}`;
    card.dataset.date = dateKey;
    
    card.innerHTML = `
      <span class="week-day-label">${dayOfWeekName}</span>
      <span class="week-date-label">${dateNum}</span>
      <span class="week-todo-badge">${todoCount}</span>
    `;
    
    weeklyDaysEl.appendChild(card);
  }
}

// Date 객체를 YYYY-MM-DD 키 형식 문자열로 변환하는 유틸리티
function getFormattedDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 애플리케이션 시작
document.addEventListener('DOMContentLoaded', init);
