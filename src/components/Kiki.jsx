import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { askKiki } from './kikiApi';
import './Kiki.css';

const SUGGESTED_CHIPS = [
  'What has she built?',
  "What's her tech stack?",
  'Is she open to work?',
  'How do I contact her?',
];

const INITIAL_MESSAGES = [
  {
    id: 'welcome',
    role: 'assistant',
    text: "Hi, I'm Kiki, an AI assistant. Ask me about Keerthana's projects, skills or availability. I only know what's on this site.",
  },
];

const MAX_INPUT_LENGTH = 500;

function renderFormattedText(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function Kiki() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const launcherRef = useRef(null);
  const panelRef = useRef(null);
  const scrimRef = useRef(null);
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const nextIdRef = useRef(1);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const closePanel = useCallback(() => {
    setIsOpen(false);
    requestAnimationFrame(() => {
      launcherRef.current?.focus();
    });
  }, []);

  const openPanel = () => {
    setIsOpen(true);
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const root = document.documentElement;
    const prevPaddingRight = root.style.paddingRight;
    const scrollbarWidth = Math.max(0, window.innerWidth - root.clientWidth);

    if (scrollbarWidth > 0) {
      root.style.paddingRight = `${scrollbarWidth}px`;
    }
    root.classList.add('kiki-open');

    const scrimEl = scrimRef.current;
    const blockScroll = (event) => {
      event.preventDefault();
    };
    if (scrimEl) {
      scrimEl.addEventListener('wheel', blockScroll, { passive: false });
      scrimEl.addEventListener('touchmove', blockScroll, { passive: false });
    }

    return () => {
      if (scrimEl) {
        scrimEl.removeEventListener('wheel', blockScroll);
        scrimEl.removeEventListener('touchmove', blockScroll);
      }
      root.classList.remove('kiki-open');
      root.style.paddingRight = prevPaddingRight;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const focusTimer = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePanel();
        return;
      }

      if (event.key !== 'Tab' || !panelRef.current) return;

      const focusable = panelRef.current.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey) {
        if (document.activeElement === first || !panelRef.current.contains(document.activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (
        document.activeElement === last ||
        !panelRef.current.contains(document.activeElement)
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closePanel]);

  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading, isOpen]);

  const sendMessage = async (rawText) => {
    const trimmed = rawText.trim().slice(0, MAX_INPUT_LENGTH);
    if (!trimmed || isLoading) return;

    const userMsg = {
      id: `user-${nextIdRef.current++}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsLoading(true);

    try {
      const response = await askKiki(
        nextHistory.map(({ role, text }) => ({ role, content: text })),
      );
      if (!mountedRef.current) return;

      const assistantMsg = {
        id: `assistant-${nextIdRef.current++}`,
        role: 'assistant',
        text: response?.reply || 'Placeholder reply.',
        link: response?.link || null,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      if (!mountedRef.current) return;
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${nextIdRef.current++}`,
          role: 'assistant',
          text: "Sorry, I couldn't answer that right now. Please use the contact form.",
          link: { label: 'Go to contact form \u2192', href: '#contact' },
        },
      ]);
    } finally {
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        className={`kiki-launcher ${isOpen ? 'kiki-launcher--hidden' : ''}`}
        aria-expanded={isOpen}
        aria-controls="kiki-panel"
        aria-hidden={isOpen || undefined}
        tabIndex={isOpen ? -1 : undefined}
        onClick={openPanel}
      >
        <span className="kiki-launcher__badge" aria-hidden="true">
          K
        </span>
        <span className="kiki-launcher__label">Ask Kiki</span>
      </button>

      {isOpen && (
        <>
          <div ref={scrimRef} className="kiki-scrim" onClick={closePanel} aria-hidden="true" />
          <section
            id="kiki-panel"
            ref={panelRef}
            className="kiki-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Chat with Kiki"
          >
            <div className="kiki-grab" aria-hidden="true" />

            <header className="kiki-header">
              <div className="kiki-header__identity">
                <div className="kiki-header__avatar" aria-hidden="true">
                  K
                </div>
                <div className="kiki-header__titles">
                  <h2 className="kiki-header__name">Kiki</h2>
                  <p className="kiki-header__subtitle">AI assistant for this portfolio</p>
                </div>
              </div>
              <button
                type="button"
                className="kiki-header__close"
                aria-label="Close chat"
                onClick={closePanel}
              >
                <X size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            </header>

            <div className="kiki-messages" aria-live="polite">
              {messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                return (
                  <div key={msg.id} className="kiki-thread-item">
                    <div
                      className={`kiki-bubble ${
                        isUser ? 'kiki-bubble--user' : 'kiki-bubble--assistant'
                      }`}
                    >
                      <p className="kiki-bubble__text">{renderFormattedText(msg.text)}</p>
                      {!isUser && msg.link?.href && (
                        <a
                          href={msg.link.href}
                          className="kiki-bubble__link"
                          onClick={closePanel}
                        >
                          {msg.link.label}
                        </a>
                      )}
                    </div>

                    {idx === 0 && (
                      <div className="kiki-chips" role="group" aria-label="Suggested questions">
                        {SUGGESTED_CHIPS.map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            className="kiki-chip"
                            onClick={() => sendMessage(chip)}
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {isLoading && (
                <div
                  className="kiki-bubble kiki-bubble--assistant kiki-bubble--typing"
                  aria-label="Kiki is typing"
                >
                  <span className="kiki-typing-dot" />
                  <span className="kiki-typing-dot" />
                  <span className="kiki-typing-dot" />
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <footer className="kiki-footer">
              <form className="kiki-form" onSubmit={handleSubmit}>
                <input
                  ref={inputRef}
                  type="text"
                  className="kiki-input"
                  placeholder="Ask about her work…"
                  aria-label="Ask about her work"
                  maxLength={MAX_INPUT_LENGTH}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <button
                  type="submit"
                  className="kiki-send"
                  aria-label="Send message"
                  disabled={!input.trim() || isLoading}
                >
                  <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
                </button>
              </form>
              <p className="kiki-disclaimer">
                Kiki is an AI and can make mistakes. For anything important,{' '}
                <a href="#contact" className="kiki-disclaimer__link" onClick={closePanel}>
                  use the contact form
                </a>
                .
              </p>
            </footer>
          </section>
        </>
      )}
    </>
  );
}
