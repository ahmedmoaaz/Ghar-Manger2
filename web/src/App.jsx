import { Navigate, Route, Routes } from "react-router-dom";
import { supabase } from "./supabase.js";
import { AuthProvider, useAuth } from "./auth.jsx";
import { DataProvider } from "./data.jsx";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import Reset from "./pages/Reset.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Bills from "./pages/Bills.jsx";
import History from "./pages/History.jsx";
import Assistant from "./pages/Assistant.jsx";

function Setup() {
  return (
    <main className="narrow">
      <div className="card">
        <h2>One-time setup</h2>
        <p>Create <code>web/.env</code> (copy <code>.env.example</code>) with your Supabase project URL and <b>anon</b> key, then restart <code>npm run dev</code>.</p>
      </div>
    </main>
  );
}

function Guard({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return <main className="narrow"><p className="muted">Loading…</p></main>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  if (!supabase) return <Setup />;
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/reset" element={<Reset />} />
        <Route element={<Guard><DataProvider><Layout /></DataProvider></Guard>}>
          <Route index element={<Dashboard />} />
          <Route path="bills" element={<Bills />} />
          <Route path="history" element={<History />} />
          <Route path="assistant" element={<Assistant />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
