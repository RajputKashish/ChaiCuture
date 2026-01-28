import { useEffect, useMemo, useState } from 'react';
import './App.css';
import logoUrl from './assets/chai-culture-logo.svg';

function App() {
  const LAUNCH_DATE_ISO = '2026-03-15T10:00:00+05:30';

  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState<string>('');

  const launchDate = useMemo(() => new Date(LAUNCH_DATE_ISO), []);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const countdown = useMemo(() => {
    const diff = launchDate.getTime() - now.getTime();
    const clamped = Math.max(0, diff);
    const totalSeconds = Math.floor(clamped / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { diff, days, hours, minutes, seconds };
  }, [launchDate, now]);

  const launchLabel = useMemo(() => {
    try {
      return launchDate.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    } catch {
      return 'Launching Soon';
    }
  }, [launchDate]);

  const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(value.trim());

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setStatus('error');
      setMessage('Please enter your email to get early access.');
      return;
    }
    if (!validateEmail(trimmed)) {
      setStatus('error');
      setMessage('That email doesn’t look right. Please double-check it.');
      return;
    }

    setStatus('loading');
    setMessage('');

    // Demo-only: simulate a network request and store locally.
    await new Promise((r) => window.setTimeout(r, 650));
    const key = 'chai-culture:signup';
    const existing = (() => {
      try {
        const raw = window.localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as { emails: string[] }) : { emails: [] };
      } catch {
        return { emails: [] };
      }
    })();
    const emails = Array.from(new Set([...(existing.emails ?? []), trimmed]));
    try {
      window.localStorage.setItem(key, JSON.stringify({ emails }));
    } catch {
      // ignore
    }

    setStatus('success');
    setMessage('Welcome to the guest list. We’ll notify you at launch.');
    setEmail('');
  };

  return (
    <div className="page">
      <div className="bg-ornament" aria-hidden="true" />

      <header className="topbar">
        <div className="brand">
          <img className="brand-logo" src={logoUrl} alt="Chai Culture" />
        </div>

        <nav className="social" aria-label="Social links">
          <a className="icon-link" href="#" aria-label="Instagram" title="Instagram">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                fill="currentColor"
                d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9A5.5 5.5 0 0 1 16.5 22h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm9 2h-9A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4Zm-4.5 4.2a3.8 3.8 0 1 1 0 7.6 3.8 3.8 0 0 1 0-7.6Zm0 2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM17.8 6.8a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Z"
              />
            </svg>
          </a>
          <a className="icon-link" href="#" aria-label="X" title="X">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                fill="currentColor"
                d="M18.2 2H21l-6.5 7.5L22.7 22h-6.3l-4.9-7.1L5.6 22H2.8l7-8.1L1.5 2h6.4l4.4 6.5L18.2 2Zm-1.1 18h1.6L6.8 4H5.1l12 16Z"
              />
            </svg>
          </a>
          <a className="icon-link" href="#" aria-label="LinkedIn" title="LinkedIn">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                fill="currentColor"
                d="M4.98 3.5A2.5 2.5 0 1 1 5 8.5a2.5 2.5 0 0 1-.02-5ZM3.5 9h3v12h-3V9Zm6.5 0h2.9v1.7h.1c.4-.8 1.6-1.9 3.4-1.9 3.1 0 3.7 2 3.7 4.7V21h-3v-6.6c0-1.6 0-3.1-1.9-3.1-1.9 0-2.2 1.5-2.2 3V21h-3V9Z"
              />
            </svg>
          </a>
        </nav>
      </header>

      <main className="hero">
        <div className="hero-card">
          <div className="pill">
            <span className="pill-dot" aria-hidden="true" />
            <span className="pill-text">Launching Soon</span>
            <span className="pill-sep" aria-hidden="true">•</span>
            <span className="pill-sub">{launchLabel}</span>
          </div>

          <h1 className="headline">Brew the Royal Tradition</h1>
          <p className="subhead">
            A premium instant chai premix inspired by royal Indian households — crafted for warm, elegant moments at home.
          </p>

          <section className="countdown" aria-label="Countdown to launch">
            <div className="count">
              <span className="count-num">{String(countdown.days).padStart(2, '0')}</span>
              <span className="count-label">Days</span>
            </div>
            <div className="count">
              <span className="count-num">{String(countdown.hours).padStart(2, '0')}</span>
              <span className="count-label">Hours</span>
            </div>
            <div className="count">
              <span className="count-num">{String(countdown.minutes).padStart(2, '0')}</span>
              <span className="count-label">Minutes</span>
            </div>
            <div className="count">
              <span className="count-num">{String(countdown.seconds).padStart(2, '0')}</span>
              <span className="count-label">Seconds</span>
            </div>
          </section>

          <form className="signup" onSubmit={onSubmit} noValidate>
            <label className="sr-only" htmlFor="email">Email address</label>
            <input
              id="email"
              className="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="Enter your email for early access"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status !== 'idle') {
                  setStatus('idle');
                  setMessage('');
                }
              }}
              aria-invalid={status === 'error'}
            />
            <button className="cta" type="submit" disabled={status === 'loading'}>
              {status === 'loading' ? 'Joining…' : 'Notify me'}
            </button>
          </form>

          {message && (
            <div className={`form-msg ${status}`} role={status === 'error' ? 'alert' : 'status'}>
              {message}
            </div>
          )}

          <div className="fineprint">
            No spam. Just a royal heads-up when we’re ready to pour.
          </div>
        </div>

        <aside className="feature" aria-label="Product highlight">
          <div className="feature-card">
            <div className="feature-top">
              <div className="seal" aria-hidden="true">
                <span>CC</span>
              </div>
              <div className="feature-copy">
                <h2>Premium Instant Chai</h2>
                <p>
                  Deep spice notes, creamy finish, and a regal aroma — designed to taste like tradition, made for today.
                </p>
              </div>
            </div>
            <ul className="bullets">
              <li>Rich, warming masala profile</li>
              <li>Ready in under a minute</li>
              <li>Crafted for everyday royalty</li>
            </ul>
          </div>
        </aside>
      </main>

      <footer className="footer">
        <div className="footer-left">
          <span>© {new Date().getFullYear()} Chai Culture</span>
          <span className="footer-sep" aria-hidden="true">•</span>
          <span>Premium Instant Chai Premix</span>
        </div>

        <div className="footer-right" aria-label="Contact">
          <a className="footer-link" href="mailto:jaytrivedi@chaiculture.net">
            jaytrivedi@chaiculture.net
          </a>
          <span className="footer-sep" aria-hidden="true">•</span>
          <a className="footer-link" href="tel:+19178038116">
            +1 (917) 803-8116
          </a>
        </div>
      </footer>
    </div>
  );
}

export default App;
