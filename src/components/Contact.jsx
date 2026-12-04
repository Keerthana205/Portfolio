import { useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, Copy, Download } from 'lucide-react';
import { CONTACT_DETAILS } from '../data/portfolioData';
import { useRevealItems, useRevealOnScroll, revealDelay } from '../hooks/useRevealOnScroll';
import './Contact.css';

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xqpbzapd';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact() {
  const [headerRef, headerVisible] = useRevealOnScroll(0);
  const [detailRefs, detailVisible, detailDelays] = useRevealItems(CONTACT_DETAILS.length, 0);
  const [resumeRef, resumeVisible] = useRevealOnScroll(0);
  const [cardRef, cardVisible] = useRevealOnScroll(0);
  const [footerRef, footerVisible] = useRevealOnScroll(0);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusPhase, setStatusPhase] = useState('idle');
  const [error, setError] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const statusTimersRef = useRef([]);
  const emailDebounceRef = useRef(null);

  const clearStatusTimers = () => {
    statusTimersRef.current.forEach(clearTimeout);
    statusTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearStatusTimers();
      if (emailDebounceRef.current) clearTimeout(emailDebounceRef.current);
    };
  }, []);

  const emailTrimmed = form.email.trim();
  const isEmailValid = emailTrimmed.length > 0 && EMAIL_REGEX.test(emailTrimmed);
  const showEmailError = emailTouched && emailTrimmed.length > 0 && !isEmailValid;

  const handleCopy = async (id, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? '' : prev));
      }, 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === 'email') {
      if (emailDebounceRef.current) clearTimeout(emailDebounceRef.current);
      if (value.trim().length === 0) {
        setEmailTouched(false);
      } else {
        emailDebounceRef.current = setTimeout(() => {
          setEmailTouched(true);
        }, 450);
      }
    }
    if (statusPhase !== 'idle') {
      clearStatusTimers();
      setStatusPhase('idle');
    }
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();

    if (!name || !email || !message) {
      setError('Please fill in your name, email, and message.');
      return;
    }

    if (!EMAIL_REGEX.test(email)) {
      setEmailTouched(true);
      setError('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    clearStatusTimers();
    setStatusPhase('idle');

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ name, email, message }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        const msg =
          data?.errors?.map((err) => err.message).join(', ') ||
          'Unable to send your message right now. Please try again.';
        setError(msg);
        return;
      }

      setForm({ name: '', email: '', message: '' });
      setEmailTouched(false);
      setStatusPhase('visible');

      statusTimersRef.current.push(
        setTimeout(() => setStatusPhase('fading'), 4200),
        setTimeout(() => setStatusPhase('idle'), 4550)
      );
    } catch {
      setError('Network error while sending your message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer id="contact" className="contact">
      <div className="container">
        <div className="contact__grid">
          <div className="contact__left">
            <div
              ref={headerRef}
              className={`reveal ${headerVisible ? 'reveal--visible' : ''}`}
            >
              <span className="eyebrow contact__eyebrow">CONTACT</span>
              <h2 className="contact__heading">
                Have Something
                <br />
                in Mind?
              </h2>
              <p className="contact__sub">
                Have an idea or opportunity? I&apos;d love to hear from you.
              </p>
            </div>

            <ul className="contact__details" aria-label="Contact details">
              {CONTACT_DETAILS.map((item, idx) => {
                const isExternal = item.href.startsWith('http');
                const isCopied = copiedId === item.id;
                return (
                  <li
                    key={item.id}
                    ref={detailRefs[idx]}
                    style={{ '--reveal-delay': detailDelays[idx] }}
                    className={`contact__detail-row reveal ${detailVisible[idx] ? 'reveal--visible' : ''}`}
                  >
                    <span className="contact__detail-label">{item.label}</span>
                    <div className="contact__detail-value-wrap">
                      <a
                        href={item.href}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
                        className="contact__detail-link"
                      >
                        {item.value}
                      </a>
                      {item.copyable && (
                        <button
                          type="button"
                          className="contact__copy-btn"
                          aria-label={`Copy ${item.label.toLowerCase()}`}
                          title={isCopied ? 'Copied!' : `Copy ${item.label.toLowerCase()}`}
                          onClick={() => handleCopy(item.id, item.copyValue ?? item.value)}
                        >
                          {isCopied ? (
                            <Check size={14} strokeWidth={2.2} />
                          ) : (
                            <Copy size={14} strokeWidth={2} />
                          )}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

            <a
              ref={resumeRef}
              href="/resume.pdf"
              download="Keerthana_Devan_Resume.pdf"
              style={{ '--reveal-delay': revealDelay(2) }}
              className={`pill-btn pill-btn--dark contact__resume-btn reveal ${
                resumeVisible ? 'reveal--visible' : ''
              }`}
            >
              <Download size={15} strokeWidth={2} aria-hidden="true" />
              <span>Download Resume</span>
            </a>
          </div>

          <div
            ref={cardRef}
            style={{ '--reveal-delay': revealDelay(2) }}
            className={`contact__card reveal ${cardVisible ? 'reveal--visible' : ''}`}
          >
            <h3 className="contact__card-title">Send me a message</h3>

            <form className="contact__form" onSubmit={handleSubmit} noValidate>
              <div className="contact__field">
                <label htmlFor="contact-name">YOUR NAME</label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  placeholder="What should I call you?"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact__field">
                <label htmlFor="contact-email">YOUR EMAIL</label>
                <div className="contact__input-wrap">
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    placeholder="Where can I reach you?"
                    className={`contact__email-input ${
                      showEmailError ? 'contact__input--error' : ''
                    }`}
                    value={form.email}
                    onChange={handleChange}
                    onBlur={() => setEmailTouched(true)}
                    aria-invalid={showEmailError}
                    required
                  />
                  {isEmailValid && (
                    <Check
                      size={15}
                      strokeWidth={2.2}
                      className="contact__email-valid-icon"
                      aria-hidden="true"
                    />
                  )}
                </div>
                {showEmailError && (
                  <p className="contact__field-error" role="alert">
                    Please enter a valid email address.
                  </p>
                )}
              </div>

              <div className="contact__field">
                <label htmlFor="contact-message">MESSAGE</label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  placeholder="Tell me what's on your mind..."
                  value={form.message}
                  onChange={handleChange}
                  required
                />
              </div>

              <button
                type="submit"
                className="pill-btn pill-btn--accent contact__submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending...' : 'Send message'}
              </button>

              {error && (
                <p className="contact__error" role="alert">
                  {error}
                </p>
              )}

              {statusPhase !== 'idle' && (
                <p
                  className={`contact__status ${
                    statusPhase === 'fading' ? 'contact__status--fading' : ''
                  }`}
                  role="status"
                >
                  <CheckCircle2 size={15} strokeWidth={2} aria-hidden="true" />
                  <span>Thanks! Your message has been sent.</span>
                </p>
              )}
            </form>
          </div>
        </div>

        <div
          ref={footerRef}
          style={{ '--reveal-delay': revealDelay(1) }}
          className={`contact__footer reveal ${footerVisible ? 'reveal--visible' : ''}`}
        >
          <span>© 2026 Keerthana Devan</span>
          <span>Made with curiosity &amp; code.</span>
        </div>
      </div>
    </footer>
  );
}
