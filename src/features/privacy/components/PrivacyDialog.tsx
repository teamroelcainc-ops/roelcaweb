import { useState } from 'react';
import Dialog from '../../../shared/components/Dialog';
import { useDialogs } from '../../../shared/dialogs/DialogsContext';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { PRIVACY_LAST_UPDATED, PRIVACY_NOTICE_IDS, PRIVACY_NOTICES } from '../privacyContent';
import type { PrivacyNoticeId } from '../privacyContent';
import './PrivacyDialog.css';

const TEXT = {
  title: { es: 'Aviso de privacidad', en: 'Privacy notice' },
  close: { es: 'Cerrar', en: 'Close' },
  versions: { es: 'Versiones del aviso', en: 'Notice versions' },
  lastUpdated: { es: 'Última actualización', en: 'Last updated' },
} satisfies Record<string, BilingualText>;

const PrivacyDialog = () => {
  const { language, t } = useLanguage();
  const { activeDialog, closeDialog } = useDialogs();
  // La versión que eligió la persona dentro de la ventana; si no eligió, la que corresponde a quien la abrió
  // (la bolsa de trabajo abre la de candidatos).
  const [chosenNotice, setChosenNotice] = useState<PrivacyNoticeId | null>(null);

  const isOpen = activeDialog === 'privacy' || activeDialog === 'privacyJobs';
  const defaultNotice: PrivacyNoticeId = activeDialog === 'privacyJobs' ? 'candidatos' : 'web';
  const noticeId = chosenNotice ?? defaultNotice;
  const notice = PRIVACY_NOTICES[noticeId][language];

  const closePrivacy = () => {
    setChosenNotice(null);
    closeDialog();
  };

  return (
    <Dialog closeLabel={t(TEXT.close)} isOpen={isOpen} onClose={closePrivacy} title={t(TEXT.title)}>
      <div aria-label={t(TEXT.versions)} className="privacy__versions" role="group">
        {PRIVACY_NOTICE_IDS.map((id) => (
          <button
            aria-pressed={id === noticeId}
            className={`privacy__version${id === noticeId ? ' privacy__version--active' : ''}`}
            key={id}
            onClick={() => setChosenNotice(id)}
            type="button"
          >
            {PRIVACY_NOTICES[id][language].label}
          </button>
        ))}
      </div>

      {notice.sections.map((section) => (
        <section key={section.title}>
          <h3 className="privacy__heading">{section.title}</h3>
          <p>{section.text}</p>
        </section>
      ))}

      <p className="privacy__updated">
        {t(TEXT.lastUpdated)}: {t(PRIVACY_LAST_UPDATED)}
      </p>
    </Dialog>
  );
};

export default PrivacyDialog;
