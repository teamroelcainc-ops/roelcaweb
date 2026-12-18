import Dialog from '../../../shared/components/Dialog';
import { APP_SIGN_IN_URL } from '../../../shared/constants/site';
import { useDialogs } from '../../../shared/dialogs/DialogsContext';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import TrackingForm from './TrackingForm';

const TEXT = {
  title: { es: 'Cuenta Espejo', en: 'Mirror Account' },
  close: { es: 'Cerrar', en: 'Close' },
  signIn: { es: 'Iniciar sesión', en: 'Sign in' },
} satisfies Record<string, BilingualText>;

const TrackingDialog = () => {
  const { t } = useLanguage();
  const { activeDialog, closeDialog } = useDialogs();
  const isOpen = activeDialog === 'tracking';

  return (
    <Dialog
      actions={
        // Quien ya tiene usuario entra a RoelcApp sin consultar aquí (pedido de Roelca, 17-dic).
        <a className="dialog__action" href={APP_SIGN_IN_URL}>
          <svg
            aria-hidden="true"
            fill="none"
            height="18"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="18"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
          </svg>
          {t(TEXT.signIn)}
        </a>
      }
      closeLabel={t(TEXT.close)}
      isOpen={isOpen}
      onClose={closeDialog}
      title={t(TEXT.title)}
    >
      {/* El formulario solo existe mientras la ventana está abierta: al cerrarla empieza de nuevo. */}
      {isOpen && <TrackingForm />}
    </Dialog>
  );
};

export default TrackingDialog;
