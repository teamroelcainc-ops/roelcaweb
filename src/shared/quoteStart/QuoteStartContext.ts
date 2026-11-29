import { createContext, useContext } from 'react';

// Las tarjetas de «Servicio» llevan al cotizador con ese servicio ya elegido. Servicios y cotizador son
// features distintas y una no importa de la otra: la tarjeta deja aquí el pedido y el cotizador lo lee.

export const QUOTE_START_SERVICES = ['crossing', 'freight', 'other'] as const;
export type QuoteStartService = (typeof QUOTE_START_SERVICES)[number];

export type QuoteStartRequest = {
  service: QuoteStartService;
  /** Cambia en cada pedido: pedir dos veces el mismo servicio también reinicia el cotizador. */
  requestNumber: number;
};

export type QuoteStartContextValue = {
  /** El último servicio pedido desde fuera del cotizador, o null si nadie ha pedido ninguno. */
  request: QuoteStartRequest | null;
  startQuoteWith: (service: QuoteStartService) => void;
};

export const QuoteStartContext = createContext<QuoteStartContextValue | null>(null);

export const useQuoteStart = (): QuoteStartContextValue => {
  const value = useContext(QuoteStartContext);

  if (!value) {
    throw new Error('useQuoteStart se usa dentro de <QuoteStartProvider>.');
  }

  return value;
};
