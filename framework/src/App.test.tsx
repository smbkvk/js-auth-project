import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';
import { VALID_EMAIL, VALID_PASSWORD } from './auth';

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
function fill(email = VALID_EMAIL, password = VALID_PASSWORD) {
  fireEvent.change(screen.getByLabelText('Email address'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Password', { exact: true }), {
    target: { value: password },
  });
}
describe('login form', () => {
  it('shows validation errors and focuses the email field', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^Sign in$/ }));
    expect(screen.getByText('Enter a valid email address.')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText('Email address'));
  });
  it('toggles password visibility', () => {
    render(<App />);
    fill();
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(screen.getByLabelText('Password', { exact: true }).getAttribute('type')).toBe('text');
    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(screen.getByLabelText('Password', { exact: true }).getAttribute('type')).toBe(
      'password',
    );
  });
  it('signs in, restores the email and clears the session', async () => {
    const first = render(<App />);
    fill();
    fireEvent.click(screen.getByLabelText('Keep me signed in'));
    fireEvent.click(screen.getByRole('button', { name: /^Sign in$/ }));
    expect(screen.getByRole('button', { name: 'Signing in...' })).toBeTruthy();
    await waitFor(
      () => expect(screen.getByRole('status').textContent).toContain('Successfully signed in'),
      { timeout: 2000 },
    );
    expect(localStorage.getItem('auth_session')).toBe(JSON.stringify({ email: VALID_EMAIL }));
    first.unmount();
    render(<App />);
    expect(screen.getByRole('status').textContent).toContain('Welcome back');
    fireEvent.click(screen.getByRole('button', { name: 'Clear demo session' }));
    expect(localStorage.getItem('auth_session')).toBeNull();
  });
  it('rejects incorrect credentials', async () => {
    render(<App />);
    fill(VALID_EMAIL, 'Wrong123');
    fireEvent.click(screen.getByRole('button', { name: /^Sign in$/ }));
    await waitFor(
      () => expect(screen.getByRole('status').textContent).toContain('Incorrect email or password'),
      { timeout: 2000 },
    );
  });
  it('makes it clear that social login is a demo', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Continue with Google' }));
    expect(screen.getByRole('status').textContent).toContain('not connected');
  });
});
