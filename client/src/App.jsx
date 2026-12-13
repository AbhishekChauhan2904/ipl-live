import React, { useState } from "react";
import AuthPage from "./components/AuthPage.jsx";
import Dashboard from "./components/Dashboard.jsx";
import { getToken, setToken } from "./api.js";

export default function App() {
  const [session, setSession] = useState(() => {
    try {
      return getToken() ? JSON.parse(localStorage.getItem("user")) : null;
    } catch {
      return null;
    }
  });
  const login = ({ token, user }) => {
    setToken(token);
    localStorage.setItem("user", JSON.stringify(user));
    setSession(user);
  };
  const logout = () => {
    setToken(null);
    localStorage.removeItem("user");
    setSession(null);
  };
  return session ? (
    <Dashboard user={session} onLogout={logout} />
  ) : (
    <AuthPage onAuth={login} />
  );
}
