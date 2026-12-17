import { useState } from 'react';
import type { ReactNode } from 'react';
import { IS_BROWSER } from '../utils/environment';
import { DialogsContext } from './DialogsContext';
import type { DialogName, DialogsContextValue } from './DialogsContext';

type DialogsProviderProps = {
  children: ReactNode;
};

/**
 * Enlaces directos que abren una ventana al cargar la página. «#privacidad» viene del sitio anterior
 * (public/_redirects manda ahí la liga vieja del aviso de privacidad) y de los buscadores; «/privacidad» y
 * «/terminos», que citan el aviso y los términos de uso, llegan aquí por static/_redirects.
 */
const DIALOG_BY_HASH: Readonly<Record<string, DialogName>> = {
  '#privacidad': 'privacy',
  '#privacy': 'privacy',
  '#terminos': 'terms',
  '#terms': 'terms',
};

const dialogFromAddress = (): DialogName | null => (IS_BROWSER ? (DIALOG_BY_HASH[window.location.hash] ?? null) : null);

const DialogsProvider = ({ children }: DialogsProviderProps) => {
  const [activeDialog, setActiveDialog] = useState<DialogName | null>(dialogFromAddress);

  const value: DialogsContextValue = {
    activeDialog,
    openDialog: setActiveDialog,
    closeDialog: () => setActiveDialog(null),
  };

  return <DialogsContext value={value}>{children}</DialogsContext>;
};

export default DialogsProvider;
