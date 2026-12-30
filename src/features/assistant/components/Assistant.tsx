import { useEffect, useRef, useState } from 'react';
import christmasMascotUrl from '../../../assets/mascot-christmas.webp';
import newYearMascotUrl from '../../../assets/mascot-new-year.webp';
import regularMascotUrl from '../../../assets/mascot-regular.webp';
import { useDialogs } from '../../../shared/dialogs/DialogsContext';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { useRotatingFact } from '../hooks/useRotatingFact';
import { findReply } from '../utils/findReply';
import { seasonOf } from '../utils/season';
import type { Season } from '../utils/season';
import AssistantPanel from './AssistantPanel';
import type { ChatMessage } from './AssistantPanel';
import './Assistant.css';

const TEXT = {
  open: { es: 'Abrir el asistente Roelca', en: 'Open the Roelca assistant' },
  bubble: { es: '¡Hola! Soy tu asistente Roelca.', en: "Hi! I'm your Roelca assistant." },
} satisfies Record<string, BilingualText>;

/** El personaje de cada temporada (el de Año Nuevo lleva el gorro de 2027). */
const MASCOT_BY_SEASON: Record<Season, string> = {
  christmas: christmasMascotUrl,
  newYear: newYearMascotUrl,
  regular: regularMascotUrl,
};

/** Lo que tarda en contestar, para que se sienta como una conversación. */
const REPLY_DELAY_MILLISECONDS = 450;

/**
 * El asistente: el personaje flotante y su chat. La conversación se conserva aunque se cierre el panel.
 * Se abre con su botón o desde cualquier parte de la página con openDialog('assistant').
 */
const Assistant = () => {
  const { t } = useLanguage();
  const { activeDialog, openDialog, closeDialog } = useDialogs();
  const [messages, setMessages] = useState<readonly ChatMessage[]>([]);
  const nextMessageId = useRef(1);
  const pendingReplies = useRef<number[]>([]);

  const isOpen = activeDialog === 'assistant';
  const fact = useRotatingFact(isOpen);
  const mascotUrl = MASCOT_BY_SEASON[seasonOf(new Date())];

  // Si la página se desmonta con una respuesta en camino, se cancela.
  useEffect(() => {
    const timers = pendingReplies.current;
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const addMessage = (author: ChatMessage['author'], text: ChatMessage['text']) => {
    const id = nextMessageId.current;
    nextMessageId.current += 1;
    setMessages((current) => [...current, { id, author, text }]);
  };

  const ask = (question: string) => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion) return;

    addMessage('visitor', trimmedQuestion);

    const timer = window.setTimeout(() => {
      const reply = findReply(trimmedQuestion);
      addMessage('assistant', reply.text);

      // Buzón y constancias se llenan en su propia ventana (que ocupa el lugar del chat).
      if (reply.action === 'openFeedback') openDialog('feedback');
      if (reply.action === 'openCertificate') openDialog('certificate');
    }, REPLY_DELAY_MILLISECONDS);

    pendingReplies.current.push(timer);
  };

  return (
    <>
      {!isOpen && (
        <button className="assistant__bubble" onClick={() => openDialog('assistant')} tabIndex={-1} type="button">
          {t(TEXT.bubble)}
        </button>
      )}

      <button
        aria-expanded={isOpen}
        aria-label={t(TEXT.open)}
        className="assistant__launcher"
        onClick={() => (isOpen ? closeDialog() : openDialog('assistant'))}
        type="button"
      >
        <img alt="" className="assistant__mascot" height="100" src={mascotUrl} width="92" />
      </button>

      {isOpen && <AssistantPanel fact={fact} mascotUrl={mascotUrl} messages={messages} onAsk={ask} onClose={closeDialog} />}
    </>
  );
};

export default Assistant;
