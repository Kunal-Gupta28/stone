import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppErrorBoundary } from "./components/AppErrorBoundary";
import { AppShell } from "./components/AppShell";
import { JobPage } from "./pages/JobPage";
import { JobsPage } from "./pages/JobsPage";
import { NewJobPage } from "./pages/NewJobPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import "./index.css";
import { AppProvider } from "./context/AppContext";

function RoutedApp() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<AppErrorBoundary><JobsPage /></AppErrorBoundary>} />
        <Route path="/jobs/new" element={<AppErrorBoundary><NewJobPage /></AppErrorBoundary>} />
        <Route path="/jobs/:id" element={<AppErrorBoundary><JobPage /></AppErrorBoundary>} />
        <Route path="*" element={<AppErrorBoundary><NotFoundPage /></AppErrorBoundary>} />
      </Routes>
    </AppShell>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={new QueryClient()}>
      <AppProvider><BrowserRouter><RoutedApp /></BrowserRouter></AppProvider>
    </QueryClientProvider>
  </StrictMode>,
);
