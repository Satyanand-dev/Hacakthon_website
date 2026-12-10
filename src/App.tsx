import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { LoginModal } from './components/LoginModal';
import { Navbar } from './components/Navbar';
import { PrizesAndFaq } from './components/PrizesAndFaq';
import { RegisterModal } from './components/RegisterModal';
import { RoleDashboard } from './components/RoleDashboard';
import { Schedule } from './components/Schedule';
import { Tracks } from './components/Tracks';
import { INITIAL_APPLICATIONS } from './data/hackathonData';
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

export function App() {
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

export default App;
