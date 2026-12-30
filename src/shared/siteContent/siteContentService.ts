import { API_ROUTES } from '../constants/site';
import { parseSiteContent } from './siteContentSchema';
import type { SiteContent } from './siteContentSchema';

/** Los textos publicados desde RoelcApp. El servidor los guarda en caché 2 minutos. */
export const fetchSiteContent = async (signal: AbortSignal): Promise<SiteContent> => {
  const response = await fetch(API_ROUTES.content, { signal });

  if (!response.ok) {
    throw new Error(`Los textos publicados no respondieron (HTTP ${response.status}).`);
  }

  const body: unknown = await response.json();
  return parseSiteContent(body);
};
