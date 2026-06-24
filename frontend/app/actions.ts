"use server";

import axios from "axios";
import { redirect } from "next/navigation";

export async function createTodo(formData: FormData) {
  const title = formData.get("title") as string;
  const date = formData.get("date") as string;

  await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/todos`, { title, date, completed: false });
  redirect("/todos");
}

export async function updateTodo(todoId: string, formData: FormData) {
  const title = formData.get("title") as string;
  const date = formData.get("date") as string;
  const completed = formData.get("completed") === "on";

  await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/todos/${todoId}`, { title, date, completed });
  redirect("/todos");
}

export async function deleteTodo(todoId: string) {
  await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/todos/${todoId}`);
  redirect("/todos");
}
