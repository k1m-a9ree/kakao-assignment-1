import Link from "next/link";
import axios from "axios";
import { updateTodo, deleteTodo } from "@/app/actions";

export default async function EditTodoPage({ params }: { params: Promise<{ todoId: string }> }) {
  const todoId = (await params).todoId;

  const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/todos`);
  const todos = res.data;
  const todo = todos.find((t: any) => t.id === Number(todoId));

  if (!todo) {
    throw new Error("Todo not found");
  }

  const updateTodoWithId = updateTodo.bind(null, todoId);
  const deleteTodoWithId = deleteTodo.bind(null, todoId);

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4 text-black">Edit Todo</h1>
      <form action={updateTodoWithId} className="flex flex-col gap-4 border border-black p-4 bg-white mt-4">
        <div className="flex flex-col gap-1">
          <label className="font-bold text-black">Title</label>
          <input type="text" name="title" defaultValue={todo.title} className="border border-black p-2 bg-white text-black" required />
        </div>
        <div className="flex flex-col gap-1">
          <label className="font-bold text-black">Date</label>
          <input type="date" name="date" defaultValue={todo.date} className="border border-black p-2 bg-white text-black" required />
        </div>
        <div className="flex items-center gap-2 mt-2">
          <input 
            type="checkbox" name="completed" id="completed" defaultChecked={todo.completed} className="border border-black w-5 h-5 bg-white" />
          <label htmlFor="completed" className="font-bold text-black">Completed</label>
        </div>
        
        <div className="flex gap-2 mt-4">
          <button type="submit" className="bg-blue-500 text-white p-2 font-bold flex-1 border border-black">
            Save
          </button>
          <button formAction={deleteTodoWithId} className="bg-red-500 text-white p-2 font-bold flex-1 border border-black">
            Delete
          </button>
        </div>
        <div className="mt-2">
          <Link href="/todos" className="block bg-gray-200 text-black p-2 font-bold text-center border border-black">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
