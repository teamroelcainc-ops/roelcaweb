import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import type { Fact } from '../facts';
import { SUGGESTED_QUESTIONS } from '../knowledgeBase';
import AssistantWelcome from './AssistantWelcome';
import './AssistantPanel.css';

export type ChatMessage = {
  id: number;
  author: 'assistant' | 'visitor';
  /** Lo del asistente va en los dos idiomas (cambia con el idioma de la página); lo del visitante, tal cual lo escribió. */
  text: BilingualText | string;
};

type AssistantPanelProps = {
  messages: readonly ChatMessage[];
  mascotUrl: string;
  fact: Fact | null;
  onAsk: (question: string) => void;
  onClose: () => void;
};

const TEXT = {
  title: { es: 'Asistente Roelca', en: 'Roelca Assistant' },
  online: { es: '● En línea', en: '● Online' },
  enlarge: { es: 'Agrandar asistente', en: 'Enlarge assistant' },
  shrink: { es: 'Reducir asistente', en: 'Shrink assistant' },
  close: { es: 'Cerrar asistente', en: 'Close assistant' },
  conversation: { es: 'Conversación', en: 'Conversation' },
  suggestions: { es: 'Preguntas sugeridas', en: 'Suggested questions' },
  placeholder: { es: '¿Cómo puedo ayudarte?', en: 'How can I help you?' },
  send: { es: 'Enviar', en: 'Send' },
} satisfies Record<string, BilingualText>;

const ENLARGE_ICON = 'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7';
const SHRINK_ICON = 'M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7';

const AssistantPanel = ({ messages, mascotUrl, fact, onAsk, onClose }: AssistantPanelProps) => {
  const { t } = useLanguage();
  const [question, setQuestion] = useState('');
  const [isEnlarged, setIsEnlarged] = useState(false);
  const messagesRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const hasAsked = messages.some((message) => message.author === 'visitor');
  const panelClassName = `assistant-panel${isEnlarged ? ' assistant-panel--enlarged' : ''}`;

  // Al abrir, el cursor queda listo para escribir.
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Cada mensaje nuevo queda a la vista.
  useEffect(() => {
    const list = messagesRef.current;
    if (list && messages.length > 0) list.scrollTop = list.scrollHeight;
  }, [messages]);

  const sendQuestion = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!question.trim()) return;

    onAsk(question);
    setQuestion('');
  };

  const closeOnEscape = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') onClose();
  };

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Esc cierra el panel, como en cualquier ventana.
    <div aria-label={t(TEXT.title)} className={panelClassName} onKeyDown={closeOnEscape} role="dialog">
      <header className="assistant-panel__header">
        <img alt="" className="assistant-panel__avatar" height="46" src={mascotUrl} width="46" />
        <div className="assistant-panel__identity">
          <b>{t(TEXT.title)}</b>
          <span className="assistant-panel__online">{t(TEXT.online)}</span>
        </div>
        <button
          aria-label={t(isEnlarged ? TEXT.shrink : TEXT.enlarge)}
          className="assistant-panel__icon-button"
          onClick={() => setIsEnlarged((current) => !current)}
          type="button"
        >
          <svg
            aria-hidden="true"
            fill="none"
            height="20"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="20"
          >
            <path d={isEnlarged ? SHRINK_ICON : ENLARGE_ICON} />
          </svg>
        </button>
        <button aria-label={t(TEXT.close)} className="assistant-panel__icon-button assistant-panel__close" onClick={onClose} type="button">
          <span aria-hidden="true">×</span>
        </button>
      </header>

      <div aria-label={t(TEXT.conversation)} aria-live="polite" className="assistant-panel__messages" ref={messagesRef} role="log">
        <AssistantWelcome fact={fact} mascotUrl={mascotUrl} />

        {!hasAsked && (
          <ul aria-label={t(TEXT.suggestions)} className="assistant-panel__starters">
            {SUGGESTED_QUESTIONS.map((suggestion) => (
              <li key={suggestion.es}>
                <button onClick={() => onAsk(t(suggestion))} type="button">
                  {t(suggestion)}
                </button>
              </li>
            ))}
          </ul>
        )}

        {messages.map((message) => (
          <p className={`assistant-panel__message assistant-panel__message--${message.author}`} key={message.id}>
            {typeof message.text === 'string' ? message.text : t(message.text)}
          </p>
        ))}
      </div>

      {hasAsked && (
        <ul aria-label={t(TEXT.suggestions)} className="assistant-panel__suggestions">
          {SUGGESTED_QUESTIONS.map((suggestion) => (
            <li key={suggestion.es}>
              <button onClick={() => onAsk(t(suggestion))} type="button">
                {t(suggestion)}
              </button>
            </li>
          ))}
        </ul>
      )}

      <form className="assistant-panel__form" onSubmit={sendQuestion}>
        <input
          aria-label={t(TEXT.placeholder)}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder={t(TEXT.placeholder)}
          ref={inputRef}
          value={question}
        />
        <button aria-label={t(TEXT.send)} className="button assistant-panel__send" type="submit">
          <span aria-hidden="true">➜</span>
        </button>
      </form>
    </div>
  );
};

export default AssistantPanel;
