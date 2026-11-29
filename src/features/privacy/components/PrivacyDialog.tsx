import Dialog from '../../../shared/components/Dialog';
import { useDialogs } from '../../../shared/dialogs/DialogsContext';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { PRIVACY_NOTICES } from '../privacyContent';
import './PrivacyDialog.css';

const TEXT = {
  title: { es: 'Aviso de privacidad', en: 'Privacy notice' },
  close: { es: 'Cerrar', en: 'Close' },
} satisfies Record<string, BilingualText>;

const PrivacyDialog = () => {
  const { language, t } = useLanguage();
  const { activeDialog, closeDialog } = useDialogs();

  // Cada idioma tiene su propio aviso (México / Estados Unidos): ver privacyContent.ts.
  const notice = PRIVACY_NOTICES[language];

  return (
    <Dialog closeLabel={t(TEXT.close)} isOpen={activeDialog === 'privacy'} onClose={closeDialog} title={t(TEXT.title)}>
      <p className="privacy__draft">{notice.draftNotice}</p>
      {notice.intro && <p>{notice.intro}</p>}

      {notice.sections.map((section) => (
        <section key={section.title}>
          <h3 className="privacy__heading">{section.title}</h3>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {section.items.length > 0 && (
            <ul className="privacy__list">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </Dialog>
  );
};

export default PrivacyDialog;
