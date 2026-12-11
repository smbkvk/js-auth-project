const VALID_EMAIL = 'student@example.com';
const VALID_PASSWORD = 'Student123!';
const SESSION_KEY = 'auth_session';
const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const isValidPassword = (value) => value.length >= 8 && /[A-Z]/.test(value) && /[0-9]/.test(value);
function validate(credentials) {
  return {
    email: isValidEmail(credentials.email.trim()) ? '' : 'Enter a valid email address.',
    password: isValidPassword(credentials.password) ? '' : 'Use at least 8 characters, one uppercase letter and one number.',
  };
}
function checkCredentials(credentials) {
  return credentials.email.trim() === VALID_EMAIL && credentials.password === VALID_PASSWORD;
}
async function mockLogin(credentials) {
  await new Promise((resolve) => setTimeout(resolve, 700));
  return checkCredentials(credentials);
}
function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}
function saveSession(email, remember) {
  clearSession();
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(SESSION_KEY, JSON.stringify({ email }));
}
function restoreSession() {
  try {
    const saved = localStorage.getItem(SESSION_KEY);
    const raw = saved ?? sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (typeof value !== 'object' || value === null || !('email' in value) || typeof value.email !== 'string' || value.email !== VALID_EMAIL) return null;
    return { email: value.email, remember: saved !== null };
  } catch {
    return null;
  }
}
function launchConfetti() {
  if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#7c3aed', '#2563eb', '#22c55e', '#f59e0b', '#ec4899'];
  for (let i = 0; i < 50; i++) {
    const particle = document.createElement('div');
    particle.className = 'confetti';
    particle.setAttribute('aria-hidden', 'true');
    particle.style.left = `${Math.random() * 100}vw`;
    particle.style.backgroundColor = colors[i % colors.length] ?? '#7c3aed';
    particle.style.animationDelay = `${Math.random() * 0.5}s`;
    document.body.appendChild(particle);
    setTimeout(() => particle.remove(), 3000);
  }
}

function element(id, kind) {
  const node = document.getElementById(id);
  if (!(node instanceof kind)) throw new Error(`Missing element: ${id}`);
  return node;
}
const form = element('login-form', HTMLFormElement);
const email = element('email', HTMLInputElement);
const password = element('password', HTMLInputElement);
const remember = element('remember', HTMLInputElement);
const emailError = element('email-error', HTMLElement);
const passwordError = element('password-error', HTMLElement);
const message = element('message', HTMLElement);
const submit = element('submit-button', HTMLButtonElement);
const toggle = element('toggle-password', HTMLButtonElement);
const logout = element('logout', HTMLButtonElement);
function fieldError(input, target, error) {
  input.setAttribute('aria-invalid', String(Boolean(error)));
  target.textContent = error;
}
function showMessage(text, type = '') {
  message.textContent = text;
  message.className = type ? `message ${type}` : 'message';
}
function setPasswordVisible(visible) {
  password.type = visible ? 'text' : 'password';
  toggle.textContent = visible ? 'Hide' : 'Show';
  toggle.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
  toggle.setAttribute('aria-pressed', String(visible));
}
async function handleSubmit(event) {
  event.preventDefault();
  if (submit.disabled) return;
  showMessage('');
  const credentials = { email: email.value.trim(), password: password.value };
  const errors = validate(credentials);
  fieldError(email, emailError, errors.email);
  fieldError(password, passwordError, errors.password);
  if (errors.email || errors.password) {
    (errors.email ? email : password).focus();
    return;
  }
  submit.disabled = true;
  submit.textContent = 'Signing in...';
  const keep = remember.checked;
  try {
    if (await mockLogin(credentials)) {
      saveSession(credentials.email, keep);
      password.value = '';
      setPasswordVisible(false);
      showMessage(`Successfully signed in as ${credentials.email}.`, 'success');
      logout.hidden = false;
      launchConfetti();
    } else {
      showMessage('Incorrect email or password.', 'failure');
    }
  } catch {
    showMessage('Could not save demo session. Please try again.', 'failure');
  } finally {
    submit.disabled = false;
    submit.textContent = 'Sign in';
  }
}
form.addEventListener('submit', (event) => { void handleSubmit(event); });
email.addEventListener('input', () => { fieldError(email, emailError, ''); showMessage(''); });
password.addEventListener('input', () => { fieldError(password, passwordError, ''); showMessage(''); });
toggle.addEventListener('click', () => setPasswordVisible(password.type === 'password'));
document.querySelectorAll('[data-provider]').forEach((button) => {
  button.addEventListener('click', () => showMessage(`${button.dataset.provider ?? 'Social'} sign-in is not connected in this demo.`));
});
logout.addEventListener('click', () => {
  try { clearSession(); } catch { showMessage('Could not clear storage.', 'failure'); return; }
  logout.hidden = true;
  email.value = '';
  password.value = '';
  remember.checked = false;
  setPasswordVisible(false);
  fieldError(email, emailError, '');
  fieldError(password, passwordError, '');
  showMessage('Demo session cleared.');
});
let logoClicks = 0;
document.querySelector('.logo')?.addEventListener('click', (event) => {
  event.preventDefault();
  if (++logoClicks === 5) { launchConfetti(); showMessage('You found the Easter egg!', 'success'); logoClicks = 0; }
});
const session = restoreSession();
if (session) {
  email.value = session.email;
  remember.checked = session.remember;
  logout.hidden = false;
  showMessage(`Welcome back, ${session.email}!`, 'success');
}
