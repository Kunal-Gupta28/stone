import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { JobPage } from './pages/JobPage';
import { JobsPage } from './pages/JobsPage';
import { NewJobPage } from './pages/NewJobPage';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
      <QueryClientProvider client={new QueryClient()}>
        <BrowserRouter>
          <header className="app-header no-print">
            <div className="app-header-inner">
              <Link to="/" className="app-title">
                <span className="brand-mark">◈</span>
                <span>CounterQuote</span>
              </Link>
              <nav className="app-nav">
                <Link to="/" className="nav-link">
                  All Quotes
                </Link>
                <Link to="/jobs/new" className="btn-primary">
                  + New Counter Quote
                </Link>
              </nav>
            </div>
          </header>
          <main>
            <Routes>
              <Route path="/" element={<JobsPage />} />
              <Route path="/jobs/new" element={<NewJobPage />} />
              <Route path="/jobs/:id" element={<JobPage />} />
            </Routes>
          </main>
        </BrowserRouter>
      </QueryClientProvider>
    </AppErrorBoundary>
  </StrictMode>,
);
