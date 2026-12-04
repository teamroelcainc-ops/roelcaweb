import Dialog from '../../../shared/components/Dialog';
import { useDialogs } from '../../../shared/dialogs/DialogsContext';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import TrackingForm from './TrackingForm';

const TEXT = {
  title: { es: 'Cuenta Espejo', en: 'Mirror Account' },
  close: { es: 'Cerrar', en: 'Close' },
} satisfies Record<string, BilingualText>;

const TrackingDialog = () => {
  const { t } = useLanguage();
  const { activeDialog, closeDialog } = useDialogs();
  const isOpen = activeDialog === 'tracking';

  return (
    <Dialog closeLabel={t(TEXT.close)} isOpen={isOpen} onClose={closeDialog} title={t(TEXT.title)}>
      {/* El formulario solo existe mientras la ventana está abierta: al cerrarla empieza de nuevo. */}
      {isOpen && <TrackingForm />}
    </Dialog>
  );
};

export default TrackingDialog;
