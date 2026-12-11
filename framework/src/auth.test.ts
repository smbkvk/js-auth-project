import { beforeEach, describe, expect, it } from 'vitest';
import {
  checkCredentials,
  clearSession,
  isValidEmail,
  isValidPassword,
  restoreSession,
  saveSession,
  validate,
  VALID_EMAIL,
  VALID_PASSWORD,
} from './auth';

describe('validation', () => {
  it('accepts a valid email and rejects malformed input', () => {
    expect(isValidEmail(VALID_EMAIL)).toBe(true);
    expect(isValidEmail('wrong')).toBe(false);
  });
  it('requires eight characters, an uppercase letter and a number', () => {
    for (const password of ['short1A', 'password123', 'Password'])
      expect(isValidPassword(password)).toBe(false);
    expect(isValidPassword(VALID_PASSWORD)).toBe(true);
  });
  it('reports both invalid fields', () => {
    expect(validate({ email: '', password: '' })).toEqual({
      email: expect.any(String),
      password: expect.any(String),
    });
    expect(validate({ email: '', password: '' }).email).not.toBe('');
    expect(validate({ email: '', password: '' }).password).not.toBe('');
  });
  it('checks the exact demo credentials', () => {
    expect(checkCredentials({ email: VALID_EMAIL, password: VALID_PASSWORD })).toBe(true);
    expect(checkCredentials({ email: VALID_EMAIL, password: 'Wrong123' })).toBe(false);
  });
});
describe('demo storage', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  it('remembers only email in localStorage', () => {
    saveSession(VALID_EMAIL, true);
    expect(localStorage.getItem('auth_session')).toBe(JSON.stringify({ email: VALID_EMAIL }));
    expect(sessionStorage.getItem('auth_session')).toBeNull();
    expect(restoreSession()).toEqual({ email: VALID_EMAIL, remember: true });
  });
  it('switches to sessionStorage and clears the old value', () => {
    saveSession(VALID_EMAIL, true);
    saveSession(VALID_EMAIL, false);
    expect(localStorage.getItem('auth_session')).toBeNull();
    expect(restoreSession()).toEqual({ email: VALID_EMAIL, remember: false });
    clearSession();
    expect(restoreSession()).toBeNull();
  });
  it('ignores malformed data', () => {
    localStorage.setItem('auth_session', '{bad');
    expect(restoreSession()).toBeNull();
  });
});
