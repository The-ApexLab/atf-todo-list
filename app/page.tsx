import { redirect } from "next/navigation";
import { TodoDashboard } from "@/components/todo-dashboard";
import { createClient } from "@/lib/supabase/server";

function SetupNotice() {
  return <main className="setup-page"><section className="setup-card"><div className="brand-mark">A</div><p className="eyebrow">ATF WARMUP EXERCISE</p><h1>One clear place for everything you need to do.</h1><p className="muted">The Supabase connection still needs to be configured.</p><ol><li>Create a dedicated Supabase project.</li><li>Run the SQL file in supabase/schema.sql.</li><li>Add the project URL and publishable key to Vercel.</li><li>Redeploy the app.</li></ol><a className="button button-dark" href="https://supabase.com/dashboard">Open Supabase</a></section></main>;
}

export default async function Home() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return <SetupNotice />;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  let { data: lists, error: listError } = await supabase
    .from("task_lists").select("id,name,created_at").order("created_at", { ascending: true });

  // Give every account a starter list, including accounts created after the schema migration.
  if (!listError && (!lists || lists.length === 0)) {
    await supabase.from("task_lists").insert({ user_id: user.id, name: "My Tasks" });
    const refreshed = await supabase.from("task_lists").select("id,name,created_at").order("created_at", { ascending: true });
    lists = refreshed.data;
    listError = refreshed.error;
  }

  const { data: tasks, error: taskError } = await supabase
    .from("tasks")
    .select("id,list_id,title,description,is_completed,priority,due_date,created_at")
    .order("created_at", { ascending: false });

  return <TodoDashboard
    userEmail={user.email ?? ""}
    initialLists={lists ?? []}
    initialTasks={tasks ?? []}
    loadError={listError?.message ?? taskError?.message ?? null}
  />;
}