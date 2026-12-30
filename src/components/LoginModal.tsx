import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, Eye, EyeOff, KeyRound, UserRound } from 'lucide-react';
import { CrossIcon } from './Icons.tsx';
import { authenticate, type UserSession } from '../utils/auth.ts';
import { clearRememberedPassword, loadRememberedPassword, saveRememberedPassword } from '../utils/rememberedCredentials.ts';
import { ModalDialog } from './ModalDialog.tsx';
import { PrivacyAcknowledgement } from './PrivacyAcknowledgement.tsx';
import { PRIVACY_ACKNOWLEDGEMENT_ERROR } from '../utils/legal.ts';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (session: UserSession) => void;
  showToast: (text: string) => void;
}

const SAVED_LOGIN_KEY = 'pervik:saved-login';

function getSavedLogin(): string {
  try {
    return window.localStorage.getItem(SAVED_LOGIN_KEY) ?? '';
  } catch {
    return '';
  }
}

async function saveBrowserCredential(username: string, password: string): Promise<void> {
  type PasswordCredentialConstructor = new (data: { id: string; password: string; name?: string }) => Credential;
  const credentialWindow = window as Window & { PasswordCredential?: PasswordCredentialConstructor };
  if (!window.isSecureContext || !credentialWindow.PasswordCredential || !navigator.credentials?.store) return;

  try {
    const credential = new credentialWindow.PasswordCredential({ id: username, password, name: username });
    await navigator.credentials.store(credential);
  } catch {
    // Older browsers may not support saving credentials through the Credential Management API.
  }
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [login, setLogin] = useState(getSavedLogin);
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [privacyAcknowledged, setPrivacyAcknowledged] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [error, setError] = useState('');
  const passwordEdited = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    passwordEdited.current = false;
    setError('');
    setShowPassword(false);
    setCapsLock(false);
    setPrivacyAcknowledged(false);
    let active = true;
    void loadRememberedPassword().then((savedPassword) => {
      if (!active || !savedPassword || passwordEdited.current) return;
      setPassword(savedPassword);
      const passwordField = formRef.current?.elements.namedItem('password') as HTMLInputElement | null;
      if (passwordField && !passwordField.value) passwordField.value = savedPassword;
    }).catch(() => {
      // The form remains usable when the browser blocks local credential storage.
    });
    return () => { active = false; };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!privacyAcknowledged) { setError(PRIVACY_ACKNOWLEDGEMENT_ERROR); return; }
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const loginValue = String(formData.get('username') ?? login).trim();
    const passwordValue = String(formData.get('password') ?? password);
    setIsSubmitting(true);
    setError('');
    try {
      const session = await authenticate(loginValue, passwordValue, privacyAcknowledged);
      if (session) {
        if (rememberMe) {
          try {
            window.localStorage.setItem(SAVED_LOGIN_KEY, loginValue);
          } catch {
            // Login can still proceed when browser storage is unavailable.
          }
          await saveRememberedPassword(passwordValue).catch(() => undefined);
          void saveBrowserCredential(loginValue, passwordValue);
        } else {
          try {
            window.localStorage.removeItem(SAVED_LOGIN_KEY);
          } catch {
            // Login can still proceed when browser storage is unavailable.
          }
          void clearRememberedPassword().catch(() => undefined);
        }
        onSuccess(session);
        setLogin(rememberMe ? loginValue : '');
        setPassword('');
        const loginField = formRef.current?.elements.namedItem('username') as HTMLInputElement | null;
        const passwordField = formRef.current?.elements.namedItem('password') as HTMLInputElement | null;
        if (loginField) loginField.value = rememberMe ? loginValue : '';
        if (passwordField) passwordField.value = '';
        onClose();
      } else {
        setError('Неверный логин или пароль. Проверьте введённые данные.');
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Сервер авторизации недоступен');
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <ModalDialog labelledBy="login-modal-title" onClose={onClose} busy={isSubmitting} fullScreen className="login-screen">
      <div className="login-screen-inner">
        <header className="login-topbar">
          <div className="login-logo">
            <img src="/brand/ekb-council-logo.svg" alt="Первик — Совет Первых Екатеринбурга" width="128" height="118" />
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Закрыть окно входа"
            className="login-close"
          >
            <CrossIcon size={18} strokeWidth={2} />
          </button>
        </header>

        <main className="login-main">
          <div className="login-intro">
            <h1 id="login-modal-title">Вход <span>в кабинет</span></h1>
            <p>Для председателей и команды Совета</p>
            <img className="login-dom-pervyh" alt="" width="768" height="256"
              src="/brand/login-dom-pervyh-768.jpg"
              srcSet="/brand/login-dom-pervyh-768.jpg 768w, /brand/login-dom-pervyh-1536.jpg 1536w"
              sizes="(max-width: 840px) min(100vw, 460px), min(56vw, 680px)" />
          </div>
          <div className="login-card">
            <form ref={formRef} onSubmit={handleSubmit} className="login-form" autoComplete="on" name="platform-login">
          <div>
            <label
              htmlFor="login-input"
              className="login-label"
            >
              Логин
            </label>
            <div className="login-identity">
              <UserRound size={19} aria-hidden="true" />
              <input
              id="login-input"
              name="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
              disabled={isSubmitting}
              maxLength={80}
              autoFocus={window.matchMedia('(pointer: fine)').matches}
              defaultValue={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder="Введите логин"
              className="pervik-input login-input"
            />
            </div>
          </div>

          <div>
            <label
              htmlFor="password-input"
              className="login-label"
            >
              Пароль
            </label>
            <div className="login-password-field">
              <KeyRound size={19} aria-hidden="true" />
              <input
                id="password-input"
                onKeyUp={event => setCapsLock(event.getModifierState('CapsLock'))}
                onBlur={() => setCapsLock(false)}
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                required
                disabled={isSubmitting}
                defaultValue={password}
                onChange={(e) => { passwordEdited.current = true; setPassword(e.target.value); }}
                placeholder="Введите пароль"
                className="pervik-input login-input"
              />
              <button
                type="button"
                className="password-visibility-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {capsLock && <p className="login-caps" role="status">Включён Caps Lock</p>}
          </div>

          <label className="login-remember">
            <input
              type="checkbox"
              disabled={isSubmitting}
              checked={rememberMe}
              onChange={(event) => {
                const shouldRemember = event.target.checked;
                setRememberMe(shouldRemember);
                if (!shouldRemember) {
                  try {
                    window.localStorage.removeItem(SAVED_LOGIN_KEY);
                  } catch {
                    // Keep the form usable when browser storage is unavailable.
                  }
                  void clearRememberedPassword().catch(() => undefined);
                }
              }}
            />
            <span>
              Запомнить меня
            </span>
          </label>

          <PrivacyAcknowledgement checked={privacyAcknowledged} onChange={setPrivacyAcknowledged} disabled={isSubmitting} />
          {error && <p className="inline-error login-error" role="alert">{error}</p>}
          <button
            type="submit"
            disabled={isSubmitting}
            className="login-submit"
          >
            {isSubmitting ? 'Проверяем…' : 'Войти'}
            <ArrowRight size={22} strokeWidth={1.8} aria-hidden="true" />
          </button>
            </form>

            <div className="login-help">
              <p>Логин и пароль выдаёт администратор.</p>
            </div>
          </div>
        </main>

      </div>
    </ModalDialog>
  );
};
