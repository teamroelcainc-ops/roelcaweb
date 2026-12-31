import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { editorOrigin, isPreviewMode, readEditorMessage, tellEditor } from '../preview/previewMode';
import { SiteContentContext } from './SiteContentContext';
import { fetchSiteContent } from './siteContentService';
import { EMPTY_SITE_CONTENT, parseSiteContent } from './siteContentSchema';
import type { SiteContent } from './siteContentSchema';

type SiteContentProviderProps = {
  children: ReactNode;
};

/**
 * Pide UNA vez los textos que el Admin publicó en RoelcApp → «Página Web». En la vista previa de la app
 * (?vistaPrevia=1) no los pide: pinta el borrador que la app le manda mientras se escribe.
 */
const SiteContentProvider = ({ children }: SiteContentProviderProps) => {
  const [siteContent, setSiteContent] = useState<SiteContent>(EMPTY_SITE_CONTENT);

  useEffect(() => {
    if (isPreviewMode()) {
      const origin = editorOrigin();
      const onMessage = (event: MessageEvent) => {
        const message = readEditorMessage(event, origin);
        if (message?.tipo === 'contenido') setSiteContent(parseSiteContent({ contenido: message.contenido }));
      };
      window.addEventListener('message', onMessage);
      tellEditor({ tipo: 'lista' }, origin);
      return () => window.removeEventListener('message', onMessage);
    }

    const controller = new AbortController();

    const loadSiteContent = async () => {
      try {
        setSiteContent(await fetchSiteContent(controller.signal));
      } catch {
        // Si no llegan (sin conexión, servidor caído), cada sección se queda con su texto de siempre.
      }
    };

    void loadSiteContent();

    return () => controller.abort();
  }, []);

  return <SiteContentContext value={siteContent}>{children}</SiteContentContext>;
};

export default SiteContentProvider;
