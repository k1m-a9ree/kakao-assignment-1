import Link from "next/link";
import { createTodo } from "@/app/actions";

export default function NewTodoPage() {
  return (
    <div className="p-4 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4 text-black">New Todo</h1>
      <form action={createTodo} className="flex flex-col gap-4 border border-black p-4 bg-white">
        <div className="flex flex-col gap-1">
          <label className="font-bold text-black">Title</label>
          <input type="text" name="title" className="border border-black p-2 bg-white text-black" required />
        </div>
        <div className="flex flex-col gap-1">
          <label className="font-bold text-black">Date</label>
          <input type="date" name="date" defaultValue={new Date().toISOString().split("T")[0]} className="border border-black p-2 bg-white text-black" required />
        </div>
        <div className="flex gap-2 mt-2">
          <button type="submit" className="bg-blue-500 text-white p-2 font-bold flex-1 border border-black">
            Create
          </button>
          <Link href="/todos" className="bg-gray-200 text-black p-2 font-bold flex-1 text-center border border-black block">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
