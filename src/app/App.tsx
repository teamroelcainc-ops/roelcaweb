import { AboutSection } from '../features/about';
import { Assistant } from '../features/assistant';
import { CertificateDialog } from '../features/certificates';
import { ContactSection } from '../features/contact';
import { FaqSection } from '../features/faq';
import { FeedbackDialog } from '../features/feedback';
import { HomeHero } from '../features/home';
import { JobsSection } from '../features/jobs';
import { SiteFooter, SiteHeader } from '../features/layout';
import { PrivacyDialog } from '../features/privacy';
import { QuoteSection } from '../features/quote';
import { ReviewsSection } from '../features/reviews';
import { SafetySection } from '../features/safety';
import { ServicesSection } from '../features/services';
import { SolutionsSection } from '../features/solutions';
import { TrackingDialog } from '../features/tracking';
import DialogsProvider from '../shared/dialogs/DialogsProvider';
import { useScrollToAddressSection } from '../shared/hooks/useScrollToAddressSection';
import LanguageProvider from '../shared/i18n/LanguageProvider';
import LiveDataProvider from '../shared/liveData/LiveDataProvider';
import EditPencils from '../shared/preview/EditPencils';
import { isPreviewMode } from '../shared/preview/previewMode';
import QuoteStartProvider from '../shared/quoteStart/QuoteStartProvider';
import SiteContentProvider from '../shared/siteContent/SiteContentProvider';
import { IS_BROWSER } from '../shared/utils/environment';

// Cada sección es una feature de src/features/. El avance de la migración está en code-notes.md.
const App = () => {
  useScrollToAddressSection();
  // Dentro de RoelcApp → «Página Web»: ✏️ en cada apartado y sin el asistente flotante (tapa los lápices).
  const editing = isPreviewMode();

  return (
    <LanguageProvider>
      <LiveDataProvider>
        <SiteContentProvider>
          <QuoteStartProvider>
            <DialogsProvider>
              <SiteHeader />
              <main>
                <HomeHero />
                <AboutSection />
                <ServicesSection />
                <SafetySection />
                <SolutionsSection />
                <QuoteSection />
                <ReviewsSection />
                <FaqSection />
                <ContactSection />
                <JobsSection />
              </main>
              <SiteFooter />
              {/* El asistente depende de la fecha y de datos en vivo: solo existe en el navegador. */}
              {IS_BROWSER && !editing && <Assistant />}
              {editing && <EditPencils />}
              <CertificateDialog />
              <FeedbackDialog />
              <PrivacyDialog />
              <TrackingDialog />
            </DialogsProvider>
          </QuoteStartProvider>
        </SiteContentProvider>
      </LiveDataProvider>
    </LanguageProvider>
  );
};

export default App;
