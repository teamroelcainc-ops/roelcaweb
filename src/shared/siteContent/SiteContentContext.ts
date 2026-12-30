import { createContext, useContext } from 'react';
import { EMPTY_SITE_CONTENT } from './siteContentSchema';
import type { SiteContent } from './siteContentSchema';

/** Sin proveedor (al compilar la página, en pruebas) o mientras no llegan, cada sección usa su texto de siempre. */
export const SiteContentContext = createContext<SiteContent>(EMPTY_SITE_CONTENT);

export const useSiteContent = (): SiteContent => useContext(SiteContentContext);
