import Dialog from '../../../shared/components/Dialog';
import { useDialogs } from '../../../shared/dialogs/DialogsContext';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import CertificateForm from './CertificateForm';

const TEXT = {
  title: { es: 'Constancias', en: 'Employment and commercial letters' },
  close: { es: 'Cerrar', en: 'Close' },
} satisfies Record<string, BilingualText>;

const CertificateDialog = () => {
  const { t } = useLanguage();
  const { activeDialog, closeDialog } = useDialogs();
  const isOpen = activeDialog === 'certificate';

  return (
    <Dialog closeLabel={t(TEXT.close)} isOpen={isOpen} onClose={closeDialog} title={t(TEXT.title)}>
      {/* El formulario solo existe mientras la ventana está abierta: al cerrarla empieza de nuevo. */}
      {isOpen && <CertificateForm />}
    </Dialog>
  );
};

export default CertificateDialog;
