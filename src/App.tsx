import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import type { User } from '@supabase/supabase-js';
import { ThemeProvider } from './components/ThemeProvider';

import AppLayout from './components/layout/AppLayout';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import ClientsList from './pages/ClientsList';
import ClientDetail from './pages/ClientDetail';
import AssignmentsList from './pages/AssignmentsList';
import AssignmentDetail from './pages/AssignmentDetail';
import PaymentsList from './pages/PaymentsList';
import CalendarView from './pages/CalendarView';
import ExpensesList from './pages/ExpensesList';
import Reports from './pages/Reports';
import Workload from './pages/Workload';
import Settings from './pages/Settings';

export default function App() {
  const [session, setSession] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50">Loading...</div>;
  }

  return (
    <ThemeProvider>
      <Router>
      <Routes>
        {!session ? (
          <>
            <Route path="/auth" element={<AuthPage />} />
            <Route path="*" element={<Navigate to="/auth" replace />} />
          </>
        ) : (
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard session={session} />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            
            <Route path="/clients" element={<ClientsList />} />
            <Route path="/clients/:category" element={<ClientsList />} />
            <Route path="/clients/detail/:id" element={<ClientDetail />} />

            <Route path="/assignments" element={<AssignmentsList view="all" />} />
            <Route path="/assignments/my" element={<AssignmentsList view="my" userId={session.id} />} />
            <Route path="/assignments/deadlines" element={<AssignmentsList view="deadlines" />} />
            <Route path="/assignments/new" element={<AssignmentDetail isNew />} />
            <Route path="/assignments/:id" element={<AssignmentDetail />} />

            <Route path="/payments" element={<PaymentsList view="all" />} />
            <Route path="/payments/pending" element={<PaymentsList view="pending" />} />
            <Route path="/payments/cleared" element={<PaymentsList view="cleared" />} />

            <Route path="/calendar" element={<CalendarView />} />
            <Route path="/expenses" element={<ExpensesList />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/workload" element={<Workload />} />
            <Route path="/settings" element={<Settings session={session} />} />
            
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        )}
      </Routes>
      <Toaster />
    </Router>
    </ThemeProvider>
  );
}
