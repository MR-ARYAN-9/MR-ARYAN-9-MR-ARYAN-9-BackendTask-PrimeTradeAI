import React, { useState } from "react";
import api, { getApiError } from "../api/client";

const initialForm = {
  name: "",
  email: "",
  password: ""
};

export default function AuthPanel({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const isRegister = mode === "register";

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (isRegister) {
        await api.post("/auth/register", form);
      }

      const loginResponse = await api.post("/auth/login", {
        email: form.email,
        password: form.password
      });
      localStorage.setItem("access_token", loginResponse.data.access_token);

      const meResponse = await api.get("/auth/me");
      onAuthenticated(meResponse.data);
    } catch (error) {
      setMessage(getApiError(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-950">
      <section className="mx-auto grid min-h-[calc(100vh-5rem)] w-full max-w-5xl items-center gap-8 md:grid-cols-[1fr_420px]">
        <div className="space-y-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Backend Developer Intern Assignment
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold leading-tight md:text-5xl">
            Secure task management with real authentication and role based access.
          </h1>
          <div className="grid max-w-2xl gap-3 sm:grid-cols-2">
            {["JWT auth", "Task CRUD", "Admin routes", "API validation"].map((item) => (
              <div key={item} className="border border-zinc-200 bg-white px-4 py-3 text-sm font-medium shadow-sm">
                {item}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={submit} className="border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex rounded-md border border-zinc-200 bg-zinc-100 p-1">
            <button
              className={`flex-1 rounded px-3 py-2 text-sm font-semibold ${!isRegister ? "bg-white shadow-sm" : "text-zinc-600"}`}
              type="button"
              onClick={() => setMode("login")}
            >
              Login
            </button>
            <button
              className={`flex-1 rounded px-3 py-2 text-sm font-semibold ${isRegister ? "bg-white shadow-sm" : "text-zinc-600"}`}
              type="button"
              onClick={() => setMode("register")}
            >
              Register
            </button>
          </div>

          <div className="space-y-4">
            {isRegister && (
              <label className="block text-sm font-medium">
                Name
                <input className="mt-2 w-full border border-zinc-300 px-3 py-2 outline-none focus:border-emerald-600" name="name" value={form.name} onChange={updateField} required />
              </label>
            )}
            <label className="block text-sm font-medium">
              Email
              <input className="mt-2 w-full border border-zinc-300 px-3 py-2 outline-none focus:border-emerald-600" name="email" type="email" value={form.email} onChange={updateField} required />
            </label>
            <label className="block text-sm font-medium">
              Password
              <input className="mt-2 w-full border border-zinc-300 px-3 py-2 outline-none focus:border-emerald-600" name="password" type="password" value={form.password} onChange={updateField} required minLength={8} />
            </label>
          </div>

          {message && <p className="mt-4 border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{message}</p>}

          <button className="mt-6 w-full bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60" disabled={loading}>
            {loading ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
