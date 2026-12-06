import { useCallback, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import type { ServiceOption } from '../shared/contact';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Intro } from './components/Intro';
import { Services } from './components/Services';
import { PriceCalculator } from './components/PriceCalculator';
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
  const [prefilledMessage, setPrefilledMessage] = useState('');
  const [prefilledMessageTick, setPrefilledMessageTick] = useState(0);
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null);

  const scrollToContact = useCallback(() => {
    const contactEl = document.getElementById('kapcsolat');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleSelectServiceForQuote = useCallback(
    (service: ServiceOption) => {
      setPreselectedService(service);
      setServiceSelectionTick((tick) => tick + 1);
      scrollToContact();
    },
    [scrollToContact],
  );

  const handleApplyEstimate = useCallback(
    (service: ServiceOption, message: string) => {
      setPreselectedService(service);
      setServiceSelectionTick((tick) => tick + 1);
      setPrefilledMessage(message);
      setPrefilledMessageTick((tick) => tick + 1);
      scrollToContact();
    },
    [scrollToContact],
  );

  const handleCloseLegal = useCallback(() => {
    setLegalDoc(null);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-paper text-ink">
        <div id="top" className="-mt-px h-px w-full" aria-hidden="true" />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:border focus:border-accent focus:bg-dark focus:px-4 focus:py-2.5 focus:text-[12px] focus:font-semibold focus:text-offwhite focus:shadow-lg"
        >
          Ugrás a tartalomhoz
        </a>
        <Navbar />
        <main id="main-content" tabIndex={-1} className="focus:outline-none">
          <Hero />
          <Intro />
          <Services onSelectServiceForQuote={handleSelectServiceForQuote} />
          <PriceCalculator onApplyEstimate={handleApplyEstimate} />
          <Statement />
          <Process />
          <Contact
            preselectedService={preselectedService}
            serviceSelectionTick={serviceSelectionTick}
            prefilledMessage={prefilledMessage}
            prefilledMessageTick={prefilledMessageTick}
            onOpenLegal={setLegalDoc}
          />
        </main>
        <Footer onOpenLegal={setLegalDoc} />
        <LegalModal docType={legalDoc} onClose={handleCloseLegal} />
      </div>
    </MotionConfig>
  );
}

export default App;
