import React, { useEffect, useState } from "react";
import api from "./api/client";
import AuthPanel from "./components/AuthPanel";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    async function loadSession() {
      const token = localStorage.getItem("access_token");
      if (!token) {
        setBooting(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");
        setUser(response.data);
      } catch {
        localStorage.removeItem("access_token");
      } finally {
        setBooting(false);
      }
    }

    loadSession();
  }, []);

  function logout() {
    localStorage.removeItem("access_token");
    setUser(null);
  }

  if (booting) {
    return <div className="grid min-h-screen place-items-center bg-zinc-50 text-sm font-medium text-zinc-600">Loading session...</div>;
  }

  return user ? <Dashboard user={user} onLogout={logout} /> : <AuthPanel onAuthenticated={setUser} />;
}
