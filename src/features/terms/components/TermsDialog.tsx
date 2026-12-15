import Dialog from '../../../shared/components/Dialog';
import { useDialogs } from '../../../shared/dialogs/DialogsContext';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { TERMS_LAST_UPDATED, TERMS_SECTIONS } from '../termsContent';
import './TermsDialog.css';

const TEXT = {
  title: { es: 'Términos de uso', en: 'Terms of use' },
  close: { es: 'Cerrar', en: 'Close' },
  lastUpdated: { es: 'Última actualización', en: 'Last updated' },
} satisfies Record<string, BilingualText>;

const TermsDialog = () => {
  const { t } = useLanguage();
  const { activeDialog, closeDialog } = useDialogs();

  return (
    <Dialog closeLabel={t(TEXT.close)} isOpen={activeDialog === 'terms'} onClose={closeDialog} title={t(TEXT.title)}>
      {TERMS_SECTIONS.map((section) => (
        <section key={section.title.es}>
          <h3 className="terms__heading">{t(section.title)}</h3>
          <p>{t(section.text)}</p>
        </section>
      ))}

      <p className="terms__updated">
        {t(TEXT.lastUpdated)}: {t(TERMS_LAST_UPDATED)}
      </p>
    </Dialog>
  );
};

export default TermsDialog;
