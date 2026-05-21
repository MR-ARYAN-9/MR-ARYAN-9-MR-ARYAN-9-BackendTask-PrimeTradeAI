import React, { useState } from "react";

const blankTask = {
  title: "",
  description: "",
  completed: false
};

export default function TaskForm({ onSubmit, selectedTask, onCancel }) {
  const [form, setForm] = useState(selectedTask || blankTask);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }

  function submit(event) {
    event.preventDefault();
    onSubmit(form);
    if (!selectedTask) {
      setForm(blankTask);
    }
  }

  return (
    <form onSubmit={submit} className="border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-[1fr_160px]">
        <input
          className="border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
          name="title"
          placeholder="Task title"
          value={form.title}
          onChange={updateField}
          minLength={3}
          required
        />
        <label className="flex items-center gap-2 border border-zinc-300 px-3 py-2 text-sm font-medium">
          <input name="completed" type="checkbox" checked={form.completed} onChange={updateField} />
          Completed
        </label>
      </div>
      <textarea
        className="mt-3 min-h-24 w-full border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
        name="description"
        placeholder="Description"
        value={form.description || ""}
        onChange={updateField}
      />
      <div className="mt-3 flex gap-2">
        <button className="bg-zinc-950 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800">
          {selectedTask ? "Update task" : "Add task"}
        </button>
        {selectedTask && (
          <button className="border border-zinc-300 px-4 py-2 text-sm font-semibold" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
