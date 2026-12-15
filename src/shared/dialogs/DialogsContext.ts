import { createContext, useContext } from 'react';

// Las ventanas del sitio se abren desde varios lugares (el pie, un formulario, un enlace directo), y una
// feature no puede importar de otra. Por eso quien quiere abrir una ventana solo dice cuál, por su nombre;
// App decide qué componente pinta para cada nombre. El asistente también se abre así, aunque no sea una
// ventana modal: solo puede haber una cosa abierta a la vez.

// «privacyJobs» abre el mismo aviso de privacidad, pero en la versión de candidatos (bolsa de trabajo).
export const DIALOG_NAMES = ['assistant', 'certificate', 'feedback', 'privacy', 'privacyJobs', 'terms', 'tracking'] as const;
export type DialogName = (typeof DIALOG_NAMES)[number];

export type DialogsContextValue = {
  /** La ventana abierta, o null. Solo hay una a la vez. */
  activeDialog: DialogName | null;
  openDialog: (name: DialogName) => void;
  closeDialog: () => void;
};

export const DialogsContext = createContext<DialogsContextValue | null>(null);

export const useDialogs = (): DialogsContextValue => {
  const value = useContext(DialogsContext);

  if (!value) {
    throw new Error('useDialogs se usa dentro de <DialogsProvider>.');
  }

  return value;
};
