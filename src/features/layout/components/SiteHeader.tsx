import { useState } from 'react';
import logoUrl from '../../../assets/logo.webp';
import { APP_SIGN_IN_URL, PARTNER_SIGN_UP_URL, SECTION_IDS } from '../../../shared/constants/site';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import { LANGUAGES } from '../../../shared/i18n/language';
import type { BilingualText, Language } from '../../../shared/i18n/language';
import { useLiveData } from '../../../shared/liveData/LiveDataContext';
import { IS_BROWSER } from '../../../shared/utils/environment';
import { formatLongDate } from '../../../shared/utils/formatLongDate';
import './SiteHeader.css';

const LANGUAGE_NAMES: Record<Language, string> = { es: 'Español', en: 'English' };

const NAV_LINKS: readonly { sectionId: string; label: BilingualText }[] = [
  { sectionId: SECTION_IDS.about, label: { es: 'Nosotros', en: 'About us' } },
  { sectionId: SECTION_IDS.services, label: { es: 'Servicio', en: 'Service' } },
  { sectionId: SECTION_IDS.security, label: { es: 'Seguridad', en: 'Safety' } },
  { sectionId: SECTION_IDS.solutions, label: { es: 'Soluciones', en: 'Solutions' } },
];

const TEXT = {
  languageGroup: { es: 'Idioma', en: 'Language' },
  mainNav: { es: 'Secciones', en: 'Sections' },
  openMenu: { es: 'Abrir menú', en: 'Open menu' },
  closeMenu: { es: 'Cerrar menú', en: 'Close menu' },
  register: { es: 'Regístrate', en: 'Sign up' },
  signIn: { es: 'Iniciar sesión', en: 'Sign in' },
  quote: { es: 'Cotizar', en: 'Get a quote' },
  exchangeRate: { es: 'Tipo de cambio DOF hoy:', en: "Today's DOF exchange rate:" },
  pesosPerDollar: { es: 'MXN por dólar', en: 'MXN per dollar' },
} satisfies Record<string, BilingualText>;

const SiteHeader = () => {
  const { language, changeLanguage, t } = useLanguage();
  const { weather, exchangeRate } = useLiveData();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // La fecha es la del visitante: al generar la página al compilar no se escribe ninguna.
  const todayLabel = IS_BROWSER ? formatLongDate(new Date(), language) : '';
  // El alta de socios es en RoelcApp: el cliente o proveedor se registra y confirma su correo con un código.
  const registerUrl = PARTNER_SIGN_UP_URL;
  const navClassName = `site-header__nav${isMenuOpen ? ' site-header__nav--open' : ''}`;

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="site-header">
      <div className="site-header__topbar">
        <div className="site-header__topbar-row wrap">
          <span className="site-header__fact">
            <svg
              aria-hidden="true"
              fill="none"
              height="16"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              width="16"
            >
              <rect height="16" rx="2" width="18" x="3" y="5" />
              <path d="M3 10h18M8 3v4M16 3v4" />
            </svg>
            <b>{todayLabel}</b>
          </span>

          {weather && (
            <span className="site-header__fact">
              <svg
                aria-hidden="true"
                fill="none"
                height="16"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                width="16"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" />
              </svg>
              Nuevo Laredo <b>{Math.round(weather.temperatureCelsius)} °C</b>
              {weather.description && <span>· {t(weather.description)}</span>}
            </span>
          )}

          {exchangeRate !== null && (
            <span className="site-header__fact">
              <svg
                aria-hidden="true"
                fill="none"
                height="16"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                width="16"
              >
                <path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
              {t(TEXT.exchangeRate)} <b>${exchangeRate.toFixed(4)}</b> {t(TEXT.pesosPerDollar)}
            </span>
          )}

          <div className="site-header__account">
            {/* Iniciar sesión vive en la barra de arriba, junto al idioma: el menú queda para las secciones y Cotizar. */}
            <a className="site-header__sign-in" href={APP_SIGN_IN_URL}>
              <svg
                aria-hidden="true"
                fill="none"
                height="15"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                width="15"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
              </svg>
              {t(TEXT.signIn)}
            </a>

            <div aria-label={t(TEXT.languageGroup)} className="site-header__languages" role="group">
              {LANGUAGES.map((option) => (
                <button
                  aria-pressed={option === language}
                  className={`site-header__language${option === language ? ' site-header__language--active' : ''}`}
                  key={option}
                  lang={option}
                  onClick={() => changeLanguage(option)}
                  type="button"
                >
                  {LANGUAGE_NAMES[option]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="site-header__bar wrap">
        <a className="site-header__logo" href={`#${SECTION_IDS.home}`}>
          <img alt="" height="36" src={logoUrl} width="52" />
          <span>ROELCA</span>
        </a>

        <button
          aria-controls="site-nav"
          aria-expanded={isMenuOpen}
          aria-label={t(isMenuOpen ? TEXT.closeMenu : TEXT.openMenu)}
          className="site-header__menu-button"
          onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
          type="button"
        >
          <span aria-hidden="true">☰</span>
        </button>

        <nav aria-label={t(TEXT.mainNav)} className={navClassName} id="site-nav">
          {NAV_LINKS.map((link) => (
            <a href={`#${link.sectionId}`} key={link.sectionId} onClick={closeMenu}>
              {t(link.label)}
            </a>
          ))}
          <a href={registerUrl} onClick={closeMenu}>
            {t(TEXT.register)}
          </a>
        </nav>

        <a className="button site-header__quote" href={`#${SECTION_IDS.portal}`}>
          {t(TEXT.quote)}
        </a>
      </div>
    </header>
  );
};

export default SiteHeader;
