import {
  clearSession,
  launchConfetti,
  mockLogin,
  restoreSession,
  saveSession,
  validate,
  type Message,
} from './auth';
import './style.css';
function element<T extends HTMLElement>(id: string, kind: { new (): T }): T {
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
function fieldError(input: HTMLInputElement, target: HTMLElement, error: string): void {
  input.setAttribute('aria-invalid', String(Boolean(error)));
  target.textContent = error;
}
function showMessage(text: string, type: Message['type'] = ''): void {
  message.textContent = text;
  message.className = type ? `message ${type}` : 'message';
}
function setPasswordVisible(visible: boolean): void {
  password.type = visible ? 'text' : 'password';
  toggle.textContent = visible ? 'Hide' : 'Show';
  toggle.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
  toggle.setAttribute('aria-pressed', String(visible));
}
async function handleSubmit(event: SubmitEvent): Promise<void> {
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
form.addEventListener('submit', (event) => {
  void handleSubmit(event);
});
email.addEventListener('input', () => {
  fieldError(email, emailError, '');
  showMessage('');
});
password.addEventListener('input', () => {
  fieldError(password, passwordError, '');
  showMessage('');
});
toggle.addEventListener('click', () => setPasswordVisible(password.type === 'password'));
document.querySelectorAll<HTMLButtonElement>('[data-provider]').forEach((button) => {
  button.addEventListener('click', () =>
    showMessage(`${button.dataset.provider ?? 'Social'} sign-in is not connected in this demo.`),
  );
});
logout.addEventListener('click', () => {
  try {
    clearSession();
  } catch {
    showMessage('Could not clear storage.', 'failure');
    return;
  }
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
  if (++logoClicks === 5) {
    launchConfetti();
    showMessage('You found the Easter egg!', 'success');
    logoClicks = 0;
  }
});
const session = restoreSession();
if (session) {
  email.value = session.email;
  remember.checked = session.remember;
  logout.hidden = false;
  showMessage(`Welcome back, ${session.email}!`, 'success');
}
