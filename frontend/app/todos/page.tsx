import { Suspense } from "react";
import Link from "next/link";
import axios from "axios";

interface Todo {
  id: number;
  title: string;
  completed: boolean;
  date: string;
}

export default async function TodosPage({ searchParams }: { searchParams: Promise<{ date?: string; completed?: string }>; }) {
  const resolvedParams = await searchParams;
  const todayStr = new Date().toISOString().split("T")[0];
  const currentDateStr = resolvedParams.date || todayStr;
  const completedParam = resolvedParams.completed;

  const currentDate = new Date(currentDateStr);

  const yesterday = new Date(currentDate);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  const tomorrow = new Date(currentDate);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split("T")[0];

  const queryStr = (d: string) => `/todos?date=${d}${completedParam ? `&completed=${completedParam}` : ""}`;
  const filterStr = (c: string | null) => `/todos?date=${currentDateStr}${c !== null ? `&completed=${c}` : ""}`;

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4 text-black">Todos</h1>

      <div className="mb-4 flex gap-2 justify-between items-center bg-gray-100 p-2 border border-black">
        <Link href={queryStr(yesterdayStr)} className="font-bold border border-black p-2 bg-white text-black hover:bg-gray-200">
          {'<'}
        </Link>
        <span className="font-bold text-black">{currentDateStr}</span>
        <Link href={queryStr(tomorrowStr)} className="font-bold border border-black p-2 bg-white text-black hover:bg-gray-200">
          {'>'}
        </Link>
      </div>

      <div className="mb-4 flex gap-2">
        <Link href={filterStr(null)} className={`flex-1 p-2 border border-black text-center font-bold ${!completedParam ? "bg-black text-white" : "bg-white text-black hover:bg-gray-100"}`}>
          전체
        </Link>
        <Link href={filterStr("false")} className={`flex-1 p-2 border border-black text-center font-bold ${completedParam === "false" ? "bg-black text-white" : "bg-white text-black hover:bg-gray-100"}`}>
          진행중
        </Link>
        <Link href={filterStr("true")} className={`flex-1 p-2 border border-black text-center font-bold ${completedParam === "true" ? "bg-black text-white" : "bg-white text-black hover:bg-gray-100"}`}>
          완료
        </Link>
      </div>

      <div className="mb-4">
        <Link href="/todos/new" className="bg-blue-500 text-white p-2 inline-block font-bold border border-black">
          + New Todo
        </Link>
      </div>

      <TodoList date={currentDateStr} completed={completedParam} />
    </div>
  );
}

async function TodoList({ date, completed }: { date: string, completed?: string }) {
  let url = `${process.env.NEXT_PUBLIC_API_URL}/todos?date=${date}`;
  if (completed) {
    url += `&completed=${completed}`;
  }

  const res = await axios.get(url);
  const todos: Todo[] = res.data;

  return (
    <ul className="border-t border-l border-r border-black mt-4">
      {todos.map((todo) => (
        <li key={todo.id} className="border-b border-black p-2 flex justify-between items-center bg-white">
          <span className={todo.completed ? "line-through text-gray-500" : "text-black font-bold"}>
            {todo.title}
          </span>
          <Link href={`/todos/${todo.id}`} className="bg-gray-200 border border-black p-1 text-black text-sm">
            Edit
          </Link>
        </li>
      ))}
      {todos.length === 0 && <li className="p-2 border-b border-black text-black bg-white text-center">할 일이 없습니다</li>}
    </ul>
  );
}
