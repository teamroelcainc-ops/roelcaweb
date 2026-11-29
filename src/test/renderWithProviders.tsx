import { render } from '@testing-library/react';
import type { RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';
import DialogsProvider from '../shared/dialogs/DialogsProvider';
import LanguageProvider from '../shared/i18n/LanguageProvider';
import LiveDataProvider from '../shared/liveData/LiveDataProvider';
import QuoteStartProvider from '../shared/quoteStart/QuoteStartProvider';

/** Pinta un componente con lo mismo que lo rodea en App: idioma, datos en vivo, cotizador y ventanas. */
export const renderWithProviders = (component: ReactElement): RenderResult =>
  render(
    <LanguageProvider>
      <LiveDataProvider>
        <QuoteStartProvider>
          <DialogsProvider>{component}</DialogsProvider>
        </QuoteStartProvider>
      </LiveDataProvider>
    </LanguageProvider>,
  );

/** Respuesta del servidor para las pruebas. */
export const jsonResponse = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
