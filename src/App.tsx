import { useCallback, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import type { ServiceOption } from '../shared/contact';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Intro } from './components/Intro';
import { Services } from './components/Services';
import { Statement } from './components/Statement';
import { Process } from './components/Process';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { LegalModal, type LegalDocType } from './components/LegalModal';

export function App() {
  const [preselectedService, setPreselectedService] = useState<
    ServiceOption | ''
  >('');
  const [serviceSelectionTick, setServiceSelectionTick] = useState(0);
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null);

  const handleSelectServiceForQuote = useCallback((service: ServiceOption) => {
    setPreselectedService(service);
    setServiceSelectionTick((tick) => tick + 1);

    const contactEl = document.getElementById('kapcsolat');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-paper text-ink">
        <Navbar />
        <main>
          <Hero />
          <Intro />
          <Services onSelectServiceForQuote={handleSelectServiceForQuote} />
          <Statement />
          <Process />
          <Contact
            preselectedService={preselectedService}
            serviceSelectionTick={serviceSelectionTick}
            onOpenLegal={setLegalDoc}
          />
        </main>
        <Footer onOpenLegal={setLegalDoc} />
        <LegalModal docType={legalDoc} onClose={() => setLegalDoc(null)} />
      </div>
    </MotionConfig>
  );
}

export default App;
