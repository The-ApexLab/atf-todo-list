"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function auth() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");
  return { supabase, user };
}

export async function createList(form: FormData) {
  const { supabase, user } = await auth();
  const name = String(form.get("name") ?? "").trim();
  if (!name || name.length > 80) return;
  const { data: existing } = await supabase.from("task_lists").select("id,name").eq("user_id", user.id);
  if (existing?.some((list) => list.name.toLowerCase() === name.toLowerCase())) return;
  await supabase.from("task_lists").insert({ user_id: user.id, name });
  revalidatePath("/");
}

export async function renameList(form: FormData) {
  const { supabase, user } = await auth();
  const id = String(form.get("id") ?? "");
  const name = String(form.get("name") ?? "").trim();
  if (!id || !name || name.length > 80) return;
  const { data: existing } = await supabase.from("task_lists").select("id,name").eq("user_id", user.id).neq("id", id);
  if (existing?.some((list) => list.name.toLowerCase() === name.toLowerCase())) return;
  await supabase.from("task_lists").update({ name }).eq("id", id).eq("user_id", user.id);
  revalidatePath("/");
}

export async function deleteList(form: FormData) {
  const { supabase, user } = await auth();
  const id = String(form.get("id") ?? "");
  if (!id) return;
  const { count } = await supabase.from("task_lists").select("id", { count: "exact", head: true }).eq("user_id", user.id);
  if ((count ?? 0) <= 1) return;
  // The database foreign key cascades this user's list deletion to its tasks.
  await supabase.from("task_lists").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/");
}

export async function createTask(form: FormData) {
  const { supabase, user } = await auth();
  const title = String(form.get("title") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const priority = String(form.get("priority") ?? "medium");
  const due = String(form.get("due_date") ?? "") || null;
  const listId = String(form.get("list_id") ?? "");
  if (!title || title.length > 120 || !listId || !["low", "medium", "high"].includes(priority)) return;
  await supabase.from("tasks").insert({
    user_id: user.id, list_id: listId, title,
    description: description.slice(0, 1000), priority, due_date: due,
  });
  revalidatePath("/");
}

export async function toggleTask(form: FormData) {
  const { supabase } = await auth();
  const id = String(form.get("id") ?? "");
  const completed = String(form.get("completed")) === "true";
  if (!id) return;
  await supabase.from("tasks").update({ is_completed: completed }).eq("id", id);
  revalidatePath("/");
}

export async function updateTask(form: FormData) {
  const { supabase } = await auth();
  const id = String(form.get("id") ?? "");
  const title = String(form.get("title") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const priority = String(form.get("priority") ?? "medium");
  const due = String(form.get("due_date") ?? "") || null;
  const listId = String(form.get("list_id") ?? "");
  if (!id || !listId || !title || title.length > 120 || !["low", "medium", "high"].includes(priority)) return;
  await supabase.from("tasks").update({
    title, description: description.slice(0, 1000), priority, due_date: due, list_id: listId,
  }).eq("id", id);
  revalidatePath("/");
}

export async function deleteTask(form: FormData) {
  const { supabase } = await auth();
  const id = String(form.get("id") ?? "");
  if (!id) return;
  await supabase.from("tasks").delete().eq("id", id);
  revalidatePath("/");
}

export async function signOut() {
  const { supabase } = await auth();
  await supabase.auth.signOut();
  redirect("/login");
}