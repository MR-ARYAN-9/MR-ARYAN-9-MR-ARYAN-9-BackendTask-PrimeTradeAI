import React, { useEffect, useMemo, useState } from "react";
import api, { getApiError } from "../api/client";
import TaskForm from "../components/TaskForm";

export default function Dashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminTasks, setAdminTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [completedFilter, setCompletedFilter] = useState("");

  const completedCount = useMemo(() => tasks.filter((task) => task.completed).length, [tasks]);

  async function loadTasks() {
    const params = {};
    if (search) params.search = search;
    if (completedFilter !== "") params.completed = completedFilter;
    const response = await api.get("/tasks", { params });
    setTasks(response.data);
  }

  async function loadAdminData() {
    if (user.role !== "admin") return;
    const [usersResponse, tasksResponse] = await Promise.all([
      api.get("/admin/users"),
      api.get("/admin/tasks")
    ]);
    setAdminUsers(usersResponse.data);
    setAdminTasks(tasksResponse.data);
  }

  useEffect(() => {
    loadTasks().catch((error) => setMessage(getApiError(error)));
    loadAdminData().catch((error) => setMessage(getApiError(error)));
  }, []);

  async function saveTask(payload) {
    setMessage("");
    try {
      if (selectedTask) {
        await api.put(`/tasks/${selectedTask.id}`, payload);
        setSelectedTask(null);
      } else {
        await api.post("/tasks", payload);
      }
      await loadTasks();
      await loadAdminData();
      setMessage("Task saved successfully.");
    } catch (error) {
      setMessage(getApiError(error));
    }
  }

  async function deleteTask(taskId) {
    setMessage("");
    try {
      await api.delete(`/tasks/${taskId}`);
      await loadTasks();
      await loadAdminData();
      setMessage("Task deleted successfully.");
    } catch (error) {
      setMessage(getApiError(error));
    }
  }

  async function applyFilters(event) {
    event.preventDefault();
    try {
      await loadTasks();
    } catch (error) {
      setMessage(getApiError(error));
    }
  }

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-950">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-zinc-500">Signed in as {user.email}</p>
            <h1 className="text-2xl font-semibold">Task Dashboard</h1>
          </div>
          <button className="border border-zinc-300 px-4 py-2 text-sm font-semibold hover:bg-zinc-100" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="border border-zinc-200 bg-white p-4 shadow-sm">
              <p className="text-sm text-zinc-500">Total</p>
              <p className="text-3xl font-semibold">{tasks.length}</p>
            </div>
            <div className="border border-zinc-200 bg-white p-4 shadow-sm">
              <p className="text-sm text-zinc-500">Completed</p>
              <p className="text-3xl font-semibold">{completedCount}</p>
            </div>
            <div className="border border-zinc-200 bg-white p-4 shadow-sm">
              <p className="text-sm text-zinc-500">Role</p>
              <p className="text-3xl font-semibold capitalize">{user.role}</p>
            </div>
          </div>

          <TaskForm key={selectedTask?.id || "new"} selectedTask={selectedTask} onSubmit={saveTask} onCancel={() => setSelectedTask(null)} />

          <form className="flex flex-col gap-3 border border-zinc-200 bg-white p-4 shadow-sm md:flex-row" onSubmit={applyFilters}>
            <input className="flex-1 border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-600" placeholder="Search by title" value={search} onChange={(event) => setSearch(event.target.value)} />
            <select className="border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-600" value={completedFilter} onChange={(event) => setCompletedFilter(event.target.value)}>
              <option value="">All status</option>
              <option value="true">Completed</option>
              <option value="false">Pending</option>
            </select>
            <button className="bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800">Filter</button>
          </form>

          {message && <p className="border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{message}</p>}

          <div className="overflow-hidden border border-zinc-200 bg-white shadow-sm">
            {tasks.length === 0 ? (
              <p className="p-5 text-sm text-zinc-500">No tasks found.</p>
            ) : (
              <ul className="divide-y divide-zinc-200">
                {tasks.map((task) => (
                  <li key={task.id} className="grid gap-3 p-4 md:grid-cols-[1fr_auto] md:items-center">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${task.completed ? "bg-emerald-600" : "bg-amber-500"}`} />
                        <h3 className="font-semibold">{task.title}</h3>
                      </div>
                      <p className="mt-1 text-sm text-zinc-600">{task.description || "No description"}</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="border border-zinc-300 px-3 py-2 text-sm font-semibold hover:bg-zinc-100" onClick={() => setSelectedTask(task)}>
                        Edit
                      </button>
                      <button className="border border-red-300 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50" onClick={() => deleteTask(task.id)}>
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <aside className="space-y-5">
          <div className="border border-zinc-200 bg-white p-4 shadow-sm">
            <h2 className="text-lg font-semibold">Profile</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-zinc-500">Name</dt><dd className="font-medium">{user.name}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-zinc-500">Role</dt><dd className="font-medium capitalize">{user.role}</dd></div>
            </dl>
          </div>

          {user.role === "admin" && (
            <div className="border border-zinc-200 bg-white p-4 shadow-sm">
              <h2 className="text-lg font-semibold">Admin Overview</h2>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="bg-zinc-100 p-3">
                  <p className="text-xs text-zinc-500">Users</p>
                  <p className="text-2xl font-semibold">{adminUsers.length}</p>
                </div>
                <div className="bg-zinc-100 p-3">
                  <p className="text-xs text-zinc-500">All tasks</p>
                  <p className="text-2xl font-semibold">{adminTasks.length}</p>
                </div>
              </div>
            </div>
          )}
        </aside>
      </section>
    </main>
  );
}
