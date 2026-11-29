import Dialog from '../../../shared/components/Dialog';
import { useDialogs } from '../../../shared/dialogs/DialogsContext';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import FeedbackForm from './FeedbackForm';

const TEXT = {
  title: { es: 'Buzón', en: 'Feedback box' },
  close: { es: 'Cerrar', en: 'Close' },
} satisfies Record<string, BilingualText>;

const FeedbackDialog = () => {
  const { t } = useLanguage();
  const { activeDialog, closeDialog } = useDialogs();
  const isOpen = activeDialog === 'feedback';

  return (
    <Dialog closeLabel={t(TEXT.close)} isOpen={isOpen} onClose={closeDialog} title={t(TEXT.title)}>
      {/* El formulario solo existe mientras la ventana está abierta: al cerrarla empieza de nuevo. */}
      {isOpen && <FeedbackForm />}
    </Dialog>
  );
};

export default FeedbackDialog;
