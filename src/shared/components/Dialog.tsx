import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import './Dialog.css';

type DialogProps = {
  title: string;
  closeLabel: string;
  /** Botones o enlaces del encabezado, a la izquierda de «Cerrar» (p. ej. «Iniciar sesión» en Cuenta Espejo). */
  actions?: ReactNode;
  isOpen: boolean;
  /** Se llama al cerrar con el botón, con Esc o desde el navegador. */
  onClose: () => void;
  children: ReactNode;
};

/**
 * Ventana sobre la página (aviso de privacidad, buzón, constancias…). Usa <dialog> nativo: el navegador
 * se encarga del foco, de Esc y de que lo de atrás no se pueda usar mientras está abierta.
 */
const Dialog = ({ title, closeLabel, actions, isOpen, onClose, children }: DialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog aria-labelledby={titleId} className="dialog" onClose={onClose} ref={dialogRef}>
      <header className="dialog__header">
        <h2 className="dialog__title" id={titleId}>
          {title}
        </h2>
        <div className="dialog__actions">
          {actions}
          <button className="dialog__close" onClick={onClose} type="button">
            {closeLabel}
          </button>
        </div>
      </header>
      <div className="dialog__body">{children}</div>
    </dialog>
  );
};

export default Dialog;
