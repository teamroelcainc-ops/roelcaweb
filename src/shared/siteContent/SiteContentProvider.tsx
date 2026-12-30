import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { SiteContentContext } from './SiteContentContext';
import { fetchSiteContent } from './siteContentService';
import { EMPTY_SITE_CONTENT } from './siteContentSchema';
import type { SiteContent } from './siteContentSchema';

type SiteContentProviderProps = {
  children: ReactNode;
};

/** Pide UNA vez los textos que el Admin publicó en RoelcApp → «Página Web». */
const SiteContentProvider = ({ children }: SiteContentProviderProps) => {
  const [siteContent, setSiteContent] = useState<SiteContent>(EMPTY_SITE_CONTENT);

  useEffect(() => {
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
