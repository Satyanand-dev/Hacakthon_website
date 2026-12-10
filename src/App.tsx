import { useState } from 'react';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { PrizesAndFaq } from './components/PrizesAndFaq';
import { RegisterModal } from './components/RegisterModal';
import { Schedule } from './components/Schedule';
import { Tracks } from './components/Tracks';

export function App() {
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar onOpenRegister={() => setIsRegisterOpen(true)} />
      <main>
        <Hero onOpenRegister={() => setIsRegisterOpen(true)} />
        <Tracks />
        <Schedule />
        <PrizesAndFaq />
      </main>
      <Footer />
      <RegisterModal isOpen={isRegisterOpen} onClose={() => setIsRegisterOpen(false)} />
    </div>
  );
}

export default App;
