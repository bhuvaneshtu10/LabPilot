import { useCallback, useState } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { Sidebar } from "@/components/Sidebar";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import Dashboard from "@/pages/Dashboard";
import Editor from "@/pages/Editor";

function NotFound() {
  return (
    <div className="p-8 text-center">
      <h1 className="text-5xl font-bold">404</h1>
      <p className="mt-2 text-muted-foreground">Page not found.</p>
      <Link to="/" className="btn-primary mt-6 inline-flex">Go home</Link>
    </div>
  );
}

export default function App() {
  const [welcome, setWelcome] = useState(true);
  const enter = useCallback(() => setWelcome(false), []);
  return (
    <>
      {welcome ? (
        <WelcomeScreen onEnter={enter} />
      ) : (
        <div className="flex min-h-screen flex-col md:flex-row">
          <Sidebar />
          <main className="min-w-0 flex-1">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/record/:id" element={<Editor />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
      )}
      <Toaster position="bottom-right" richColors />
    </>
  );
}
