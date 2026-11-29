import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import type { Fact } from '../facts';
import './AssistantWelcome.css';

type AssistantWelcomeProps = {
  mascotUrl: string;
  fact: Fact | null;
};

const TEXT = {
  greeting: { es: '¡Hola! Soy tu asistente Roelca.', en: "Hi! I'm your Roelca assistant." },
  didYouKnow: { es: '¿Sabías que…?', en: 'Did you know…?' },
} satisfies Record<string, BilingualText>;

/** La tarjeta de bienvenida del chat: el personaje, el saludo y un dato que va cambiando. */
const AssistantWelcome = ({ mascotUrl, fact }: AssistantWelcomeProps) => {
  const { t } = useLanguage();

  return (
    <div className="assistant-welcome">
      <img alt="" className="assistant-welcome__mascot" height="140" src={mascotUrl} width="130" />
      <p className="assistant-welcome__greeting">{t(TEXT.greeting)}</p>
      {fact && (
        // La key reinicia la animación de entrada cada vez que cambia el dato.
        <p className="assistant-welcome__fact" key={fact.text.es}>
          <span className="assistant-welcome__category">{t(fact.category)}</span>
          <b>{t(TEXT.didYouKnow)}</b> {t(fact.text)}
        </p>
      )}
    </div>
  );
};

export default AssistantWelcome;
