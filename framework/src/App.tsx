import { useState, type FormEvent, type InputHTMLAttributes } from 'react';
import {
  clearSession,
  launchConfetti,
  mockLogin,
  restoreSession,
  saveSession,
  validate,
  type Errors,
  type Message,
} from './auth';
import './style.css';

export function Header({ onLogoClick }: { onLogoClick: () => void }) {
  return (
    <header className="header">
      <a
        className="logo"
        href="./"
        onClick={(event) => {
          event.preventDefault();
          onLogoClick();
        }}
      >
        Auth.
      </a>
      <span className="header-caption">Demo workspace</span>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="footer">
      <span>Auth © 2026</span>
      <span>JavaScript Development Project</span>
    </footer>
  );
}
export function SocialButtons({ onSelect }: { onSelect: (provider: string) => void }) {
  return (
    <div className="social-buttons">
      {['Google', 'GitHub'].map((provider) => (
        <button
          key={provider}
          type="button"
          className="social-button"
          data-provider={provider}
          onClick={() => onSelect(provider)}
        >
          Continue with {provider}
        </button>
      ))}
    </div>
  );
}
type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  error: string;
  visible?: boolean;
  onToggle?: () => void;
};
export function Field({ id, label, error, visible = false, onToggle, ...inputProps }: FieldProps) {
  const input = (
    <input
      {...inputProps}
      id={id}
      name={id}
      aria-describedby={`${id}-error`}
      aria-invalid={Boolean(error)}
    />
  );
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      {onToggle ? (
        <div className="password-wrapper">
          {input}
          <button
            type="button"
            id="toggle-password"
            className="toggle-password"
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            onClick={onToggle}
          >
            {visible ? 'Hide' : 'Show'}
          </button>
        </div>
      ) : (
        input
      )}
      <small id={`${id}-error`} className="error" aria-live="polite">
        {error}
      </small>
    </div>
  );
}
const emptyErrors: Errors = { email: '', password: '' };
const emptyMessage: Message = { text: '', type: '' };
export default function App() {
  const [initialSession] = useState(restoreSession);
  const [email, setEmail] = useState(initialSession?.email ?? '');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(initialSession?.remember ?? false);
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Errors>(emptyErrors);
  const [message, setMessage] = useState<Message>(
    initialSession
      ? { text: `Welcome back, ${initialSession.email}!`, type: 'success' }
      : emptyMessage,
  );
  const [signedIn, setSignedIn] = useState(Boolean(initialSession));
  const [logoClicks, setLogoClicks] = useState(0);
  function showMessage(text: string, type: Message['type'] = '') {
    setMessage({ text, type });
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    showMessage('');
    const credentials = { email: email.trim(), password };
    const nextErrors = validate(credentials);
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) {
      document.getElementById(nextErrors.email ? 'email' : 'password')?.focus();
      return;
    }
    setPending(true);
    try {
      if (await mockLogin(credentials)) {
        saveSession(credentials.email, remember);
        setPassword('');
        setVisible(false);
        setSignedIn(true);
        showMessage(`Successfully signed in as ${credentials.email}.`, 'success');
        launchConfetti();
      } else showMessage('Incorrect email or password.', 'failure');
    } catch {
      showMessage('Could not save demo session. Please try again.', 'failure');
    } finally {
      setPending(false);
    }
  }
  function logout() {
    try {
      clearSession();
    } catch {
      showMessage('Could not clear storage.', 'failure');
      return;
    }
    setSignedIn(false);
    setEmail('');
    setPassword('');
    setRemember(false);
    setVisible(false);
    setErrors(emptyErrors);
    showMessage('Demo session cleared.');
  }
  function onLogoClick() {
    if (logoClicks === 4) {
      setLogoClicks(0);
      launchConfetti();
      showMessage('You found the Easter egg!', 'success');
    } else setLogoClicks(logoClicks + 1);
  }
  return (
    <>
      <Header onLogoClick={onLogoClick} />
      <main className="main">
        <section className="auth-card" aria-labelledby="auth-title">
          <h1 id="auth-title">Welcome back</h1>
          <p className="subtitle">Sign in to your account</p>
          <SocialButtons
            onSelect={(provider) =>
              showMessage(`${provider} sign-in is not connected in this demo.`)
            }
          />
          <div className="divider">
            <span>or sign in with email</span>
          </div>
          <form
            id="login-form"
            noValidate
            onSubmit={(event) => {
              void handleSubmit(event);
            }}
          >
            <Field
              id="email"
              label="Email address"
              type="email"
              placeholder="you@example.com"
              autoComplete="username"
              required
              value={email}
              error={errors.email}
              onChange={(event) => {
                setEmail(event.target.value);
                setErrors((previous) => ({ ...previous, email: '' }));
                setMessage(emptyMessage);
              }}
            />
            <Field
              id="password"
              label="Password"
              type={visible ? 'text' : 'password'}
              placeholder="Enter your password"
              autoComplete="current-password"
              minLength={8}
              required
              value={password}
              error={errors.password}
              visible={visible}
              onToggle={() => setVisible(!visible)}
              onChange={(event) => {
                setPassword(event.target.value);
                setErrors((previous) => ({ ...previous, password: '' }));
                setMessage(emptyMessage);
              }}
            />
            <label className="remember">
              <input
                type="checkbox"
                id="remember"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />
              <span>Keep me signed in</span>
            </label>
            <button type="submit" id="submit-button" className="submit-button" disabled={pending}>
              {pending ? 'Signing in...' : 'Sign in'}
            </button>
            <p
              id="message"
              className={message.type ? `message ${message.type}` : 'message'}
              role="status"
              aria-live="polite"
            >
              {message.text}
            </p>
            <button
              type="button"
              id="logout"
              className="logout"
              hidden={!signedIn}
              onClick={logout}
            >
              Clear demo session
            </button>
          </form>
        </section>
      </main>
      <Footer />
    </>
  );
}
