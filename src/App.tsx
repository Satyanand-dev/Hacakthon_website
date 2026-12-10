import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { LoginModal } from './components/LoginModal';
import { Navbar } from './components/Navbar';
import { PrizesAndFaq } from './components/PrizesAndFaq';
import { ProtectedAdminRoute } from './components/ProtectedAdminRoute';
import { RegisterModal } from './components/RegisterModal';
import { RoleDashboard } from './components/RoleDashboard';
import { Schedule } from './components/Schedule';
import { Tracks } from './components/Tracks';
import { ToastProvider } from './components/ui/toast';
import { AdminAuthProvider } from './contexts/AdminAuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { TimerProvider } from './contexts/TimerContext';
import { INITIAL_APPLICATIONS } from './data/hackathonData';
import { AdminLayout } from './layouts/AdminLayout';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AttendanceScanPage } from './pages/admin/AttendanceScanPage';
import { DashboardPage } from './pages/admin/DashboardPage';
import { EmailsPage } from './pages/admin/EmailsPage';
import { EvaluationPage } from './pages/admin/EvaluationPage';
import { ProblemsPage } from './pages/admin/ProblemsPage';
import { SettingsPage } from './pages/admin/SettingsPage';
import { SubmissionsPage } from './pages/admin/SubmissionsPage';
import { TeamsPage } from './pages/admin/TeamsPage';
import { TimerPage } from './pages/admin/TimerPage';
import { WinnersPage } from './pages/admin/WinnersPage';
import type { ApplicationStatus, AuthSession, HackerApplication } from './types/auth';

const SESSION_STORAGE_KEY = 'hacksphere_auth_session';

function loadSavedSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (
      typeof parsed.name === 'string' &&
      typeof parsed.email === 'string' &&
      (parsed.role === 'user' || parsed.role === 'admin')
    ) {
      return { name: parsed.name, email: parsed.email, role: parsed.role };
    }
    return null;
  } catch {
    return null;
  }
}

function PublicLandingPage() {
  const [session, setSession] = useState<AuthSession | null>(() => loadSavedSession());
  const [applications, setApplications] = useState<HackerApplication[]>(INITIAL_APPLICATIONS);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  useEffect(() => {
    try {
      if (session) {
        window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage failures in restricted browsing contexts
    }
  }, [session]);

  const handleUpdateApplicationStatus = (id: string, status: ApplicationStatus) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status } : app)),
    );
  };

  const handleAddApplication = (data: { name: string; email: string; trackId: string }) => {
    const newApp: HackerApplication = {
      id: `app-${Date.now()}`,
      name: data.name,
      email: data.email,
      trackId: data.trackId,
      status: 'pending',
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    setApplications((prev) => {
      const existingIndex = prev.findIndex(
        (app) => app.email.toLowerCase() === data.email.toLowerCase(),
      );
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = { ...updated[existingIndex], ...newApp, id: updated[existingIndex].id };
        return updated;
      }
      return [newApp, ...prev];
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar
        session={session}
        onOpenLogin={() => setIsLoginOpen(true)}
        onLogout={() => setSession(null)}
        onOpenRegister={() => setIsRegisterOpen(true)}
      />
      <main>
        {session && (
          <RoleDashboard
            session={session}
            applications={applications}
            onUpdateStatus={handleUpdateApplicationStatus}
            onOpenRegister={() => setIsRegisterOpen(true)}
            onLogout={() => setSession(null)}
          />
        )}
        <Hero onOpenRegister={() => setIsRegisterOpen(true)} />
        <Tracks />
        <Schedule />
        <PrizesAndFaq />
      </main>
      <Footer />
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLogin={(nextSession) => setSession(nextSession)}
      />
      <RegisterModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onSubmitApplication={handleAddApplication}
      />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AdminAuthProvider>
          <TimerProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<PublicLandingPage />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />

                <Route path="/admin" element={<ProtectedAdminRoute />}>
                  <Route element={<AdminLayout />}>
                    <Route index element={<Navigate to="/admin/dashboard" replace />} />
                    <Route path="dashboard" element={<DashboardPage />} />
                    <Route path="teams" element={<TeamsPage />} />
                    <Route path="teams/:teamId" element={<TeamsPage />} />
                    <Route path="attendance" element={<AttendanceScanPage />} />
                    <Route path="problems" element={<ProblemsPage />} />
                    <Route path="timer" element={<TimerPage />} />
                    <Route path="submissions" element={<SubmissionsPage />} />
                    <Route path="evaluation" element={<EvaluationPage />} />
                    <Route path="winners" element={<WinnersPage />} />
                    <Route path="emails" element={<EmailsPage />} />
                    <Route path="settings" element={<SettingsPage />} />
                  </Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </TimerProvider>
        </AdminAuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
