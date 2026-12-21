"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  createList, createTask, deleteList, deleteTask, renameList,
  signOut, toggleTask, updateTask,
} from "@/app/actions";

type Task = {
  id: string; list_id: string; title: string; description: string | null;
  is_completed: boolean; priority: "low" | "medium" | "high";
  due_date: string | null; created_at: string;
};
type TaskList = { id: string; name: string; created_at: string };
type Filter = "all" | "active" | "completed";

function dateLabel(value: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(value + "T00:00:00"));
}

export function TodoDashboard({
  userEmail, initialLists, initialTasks, loadError,
}: {
  userEmail: string; initialLists: TaskList[]; initialTasks: Task[]; loadError: string | null;
}) {
  const [activeListId, setActiveListId] = useState(initialLists[0]?.id ?? "");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const [listComposerOpen, setListComposerOpen] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [listSettingsId, setListSettingsId] = useState<string | null>(null);

  const activeList = activeListId === "__all__" ? undefined : initialLists.find((list) => list.id === activeListId) ?? initialLists[0];
  const listTasks = useMemo(
    () => activeListId === "__all__" ? initialTasks : initialTasks.filter((task) => task.list_id === activeList?.id),
    [initialTasks, activeList?.id, activeListId],
  );
  const counts = useMemo(() => ({
    all: listTasks.length,
    active: listTasks.filter((task) => !task.is_completed).length,
    completed: listTasks.filter((task) => task.is_completed).length,
  }), [listTasks]);
  const visible = useMemo(() => listTasks.filter((task) => {
    const statusMatch = filter === "all" || (filter === "active" ? !task.is_completed : task.is_completed);
    const priorityMatch = priorityFilter === "all" || task.priority === priorityFilter;
    const search = query.trim().toLowerCase();
    return statusMatch && priorityMatch &&
      (!search || task.title.toLowerCase().includes(search) || (task.description ?? "").toLowerCase().includes(search));
  }), [listTasks, filter, priorityFilter, query]);
  const today = new Date().toISOString().slice(0, 10);

  return <main className="app-shell">
    <aside className="sidebar">
      <Link className="brand-lockup" href="/"><span className="brand-mark">A</span>ATF Tasks</Link>
      <p className="side-label">WORKSPACE</p>
      <button className={activeListId === "__all__" ? "nav-item active" : "nav-item"} onClick={() => { setActiveListId("__all__"); setFilter("all"); setPriorityFilter("all"); setQuery(""); }}>▦ All tasks <b>{initialTasks.length}</b></button>
      <div className="list-section-heading">
        <span>MY LISTS</span>
        <button type="button" className="add-list-button" onClick={() => setListComposerOpen(!listComposerOpen)} aria-label="Create a list">+</button>
      </div>
      {listComposerOpen && <form action={createList} className="list-create-form" onSubmit={() => setListComposerOpen(false)}>
        <label htmlFor="new-list-name">New list name</label>
        <input id="new-list-name" name="name" placeholder="e.g. School, Projects…" maxLength={80} required autoFocus />
        <button className="button button-dark button-full">Create list</button>
      </form>}
      <nav className="list-navigation" aria-label="Your task lists">
        {initialLists.map((list) => {
          const total = initialTasks.filter((task) => task.list_id === list.id).length;
          return <div className={activeList?.id === list.id ? "list-nav-row selected" : "list-nav-row"} key={list.id}>
            <button type="button" className="list-nav-select" onClick={() => { setActiveListId(list.id); setFilter("all"); setQuery(""); }}>
              <span className="list-nav-icon">▤</span><span className="list-nav-name">{list.name}</span><b>{total}</b>
            </button>
            <button type="button" className="list-settings-button" onClick={() => setListSettingsId(listSettingsId === list.id ? null : list.id)} aria-label={"Manage " + list.name}>···</button>
            {listSettingsId === list.id && <div className="list-settings-panel">
              <form action={renameList} className="list-rename-form">
                <input type="hidden" name="id" value={list.id} />
                <label htmlFor={"rename-" + list.id}>Rename list</label>
                <input id={"rename-" + list.id} name="name" defaultValue={list.name} maxLength={80} required />
                <button className="button button-dark button-full">Save name</button>
              </form>
              <form action={deleteList}>
                <input type="hidden" name="id" value={list.id} />
                <button className="delete-list-button" disabled={initialLists.length <= 1} onClick={(event) => { if (!window.confirm("Delete this list and all tasks inside it? This cannot be undone.")) event.preventDefault(); }}>
                  {initialLists.length <= 1 ? "Keep at least one list" : "Delete list and its tasks"}
                </button>
              </form>
            </div>}
          </div>;
        })}
      </nav>
      <div className="sidebar-bottom">
        <div className="profile-chip"><span className="avatar">{userEmail.slice(0, 1).toUpperCase()}</span><span className="profile-email">{userEmail}</span></div>
        <form action={signOut}><button className="signout-button">Sign out ↗</button></form>
      </div>
    </aside>

    <section className="main-panel">
      <header className="topbar"><span>Workspace / {activeList?.name ?? (activeListId === "__all__" ? "All tasks" : "My lists")}</span><span className="secure-label">● PRIVATE WORKSPACE</span></header>
      <div className="content-wrap">
        <div className="welcome-row">
          <div><p className="eyebrow">YOUR PERSONAL WORKSPACE</p><h1>Good things get done<br />one task at a time.</h1><p className="muted intro">A little structure goes a long way. What would you like to focus on?</p></div>
          <div className="date-card"><span>TODAY</span><strong>{new Intl.DateTimeFormat("en", { weekday: "short" }).format(new Date())}</strong><small>{new Intl.DateTimeFormat("en", { month: "long", day: "numeric" }).format(new Date())}</small></div>
        </div>

        <div className="stats-grid">
          <div className="stat-card"><span>Tasks in this list</span><strong>{counts.all}</strong><small>{activeList?.name ?? "Across all your lists"}</small></div>
          <div className="stat-card"><span>In progress</span><strong>{counts.active}</strong><small>Still to take care of</small></div>
          <div className="stat-card"><span>Completed</span><strong>{counts.completed}</strong><small>Already across the line</small></div>
        </div>

        <div className="tasks-heading">
          <div><p className="eyebrow">YOUR PLAN</p><h2>{activeList?.name ?? (activeListId === "__all__" ? "All tasks" : "Select a list")} <span>{visible.length}</span></h2></div>
          <button className="button button-dark" onClick={() => setComposerOpen(!composerOpen)} disabled={!activeList} title={activeList ? "Add a task" : "Choose a list to add a task"}>{composerOpen ? "Close" : "+ Add a task"}</button>
        </div>

        {composerOpen && activeList && <form action={createTask} className="task-composer">
          <input type="hidden" name="list_id" value={activeList.id} />
          <div className="form-grid">
            <div className="field-grow"><label htmlFor="new-title">Task name</label><input id="new-title" name="title" placeholder="What needs to get done?" maxLength={120} required autoFocus /></div>
            <div><label htmlFor="new-priority">Priority</label><select id="new-priority" name="priority" defaultValue="medium"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div>
            <div><label htmlFor="new-date">Due date</label><input id="new-date" name="due_date" type="date" min={today} /></div>
          </div>
          <label htmlFor="new-description">Notes (optional)</label><textarea id="new-description" name="description" rows={2} placeholder="Add a little more detail…" />
          <div className="composer-footer"><span className="small muted">Adding to {activeList.name}.</span><button className="button button-dark">Save task →</button></div>
        </form>}

        <div className="toolbar">
          <div className="filter-tabs">
            {(["all", "active", "completed"] as Filter[]).map((item) => <button key={item} onClick={() => setFilter(item)} className={filter === item ? "filter-tab selected" : "filter-tab"}>{item === "all" ? "All" : item === "active" ? "In progress" : "Completed"}</button>)}
          </div>
          <div className="toolbar-tools">
            <input aria-label="Search tasks" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="⌕ Search tasks…" />
            <select aria-label="Filter by priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}><option value="all">All priorities</option><option value="high">High priority</option><option value="medium">Medium priority</option><option value="low">Low priority</option></select>
          </div>
        </div>

        {loadError && <div className="notice notice-error">Your lists or tasks could not be loaded: {loadError}. Check the database setup and RLS policies.</div>}
        <div className="task-list">
          {visible.length === 0 ? <div className="empty-state">
            <div className="empty-icon">✓</div><h3>{query ? "No matching tasks" : filter === "completed" ? "Nothing completed just yet" : "A fresh start."}</h3>
            <p>{query ? "Try a different search or clear your filters." : "Add your first task and give this list a little direction."}</p>
            {!query && filter !== "completed" && <button className="text-button" onClick={() => setComposerOpen(true)}>Create your first task →</button>}
          </div> : visible.map((task) => <article className={task.is_completed ? "task-row task-done" : "task-row"} key={task.id}>
            <form action={toggleTask}>
              <input type="hidden" name="id" value={task.id} /><input type="hidden" name="completed" value={String(!task.is_completed)} />
              <button className={task.is_completed ? "check-button checked" : "check-button"} aria-label={task.is_completed ? "Mark as incomplete" : "Mark as complete"}>{task.is_completed ? "✓" : ""}</button>
            </form>
            <div className="task-copy"><h3>{task.title}</h3>{task.description && <p>{task.description}</p>}
              <div className="task-meta"><span className={"priority priority-" + task.priority}>{task.priority} priority</span>{task.due_date && <span className={task.due_date < today && !task.is_completed ? "due-date overdue" : "due-date"}>◷ {dateLabel(task.due_date)}</span>}</div>
            </div>
            <details className="task-menu"><summary aria-label="Task options">···</summary><div className="task-menu-panel">
              <details><summary>Edit or move task</summary><form action={updateTask} className="edit-form">
                <input type="hidden" name="id" value={task.id} />
                <label>Task name<input name="title" defaultValue={task.title} maxLength={120} required /></label>
                <label>Notes<textarea name="description" defaultValue={task.description ?? ""} rows={2} /></label>
                <label>List<select name="list_id" defaultValue={task.list_id}>{initialLists.map((list) => <option key={list.id} value={list.id}>{list.name}</option>)}</select></label>
                <label>Priority<select name="priority" defaultValue={task.priority}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
                <label>Due date<input type="date" name="due_date" defaultValue={task.due_date ?? ""} /></label>
                <button className="button button-dark button-full">Save changes</button>
              </form></details>
              <form action={deleteTask}><input type="hidden" name="id" value={task.id} /><button className="delete-button">Delete task</button></form>
            </div></details>
          </article>)}
        </div>
        <footer className="page-footer"><span>ATF TASKS</span><span>Small steps. Real progress.</span></footer>
      </div>
    </section>
  </main>;
}