import React, { useState } from 'react';
import { Loader2, Lock, Mail, ShieldCheck, User, X } from 'lucide-react';
import { loginAccount, registerAccount } from '../services/articlesApi';
import type { AuthUser } from '../types/articles';
import type { UiLanguage } from '../types/book';

interface AuthModalProps {
  lang: UiLanguage;
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onSuccess: (user: AuthUser) => void;
}

const COPY: Record<
  UiLanguage,
  {
    loginTab: string;
    registerTab: string;
    loginHeading: string;
    registerHeading: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    loginBtn: string;
    registerBtn: string;
    adminHint: string;
    errors: Record<string, string>;
  }
> = {
  kk: {
    loginTab: 'Кіру',
    registerTab: 'Тіркелу',
    loginHeading: 'Жеке кабинетке кіру',
    registerHeading: 'Жаңа аккаунт тіркеу',
    subtitle: 'Мақала жіберу және жарияланымдарды басқару үшін жүйеге кіріңіз.',
    nameLabel: 'Аты-жөніңіз',
    namePlaceholder: 'Мысалы: Асқар Сейітов',
    emailLabel: 'Электрондық пошта (Email)',
    emailPlaceholder: 'name@example.com',
    passwordLabel: 'Құпия сөз',
    passwordPlaceholder: 'Кемінде 6 таңба',
    loginBtn: 'Кіру',
    registerBtn: 'Тіркелу',
    adminHint: 'Әкімшілер модерация панеліне өту үшін әкімші аккаунтымен кіреді.',
    errors: {
      INVALID_CREDENTIALS: 'Email немесе құпия сөз қате.',
      EMAIL_EXISTS: 'Бұл email бұрыннан тіркелген.',
      NAME_TOO_SHORT: 'Аты-жөніңіз кемінде 2 әріп болуы керек.',
      INVALID_EMAIL: 'Дұрыс email мекенжайын енгізіңіз.',
      PASSWORD_TOO_SHORT: 'Құпия сөз кемінде 6 таңбадан тұруы керек.',
      SERVER_ERROR: 'Сервер қатесі орын алды. Қайталап көріңіз.',
    },
  },
  ru: {
    loginTab: 'Вход',
    registerTab: 'Регистрация',
    loginHeading: 'Вход в личный кабинет',
    registerHeading: 'Создание аккаунта',
    subtitle: 'Войдите, чтобы отправлять статьи на публикацию и отслеживать модерацию.',
    nameLabel: 'Имя и фамилия',
    namePlaceholder: 'Например: Аскар Сеитов',
    emailLabel: 'Электронная почта (Email)',
    emailPlaceholder: 'name@example.com',
    passwordLabel: 'Пароль',
    passwordPlaceholder: 'Минимум 6 символов',
    loginBtn: 'Войти',
    registerBtn: 'Зарегистрироваться',
    adminHint: 'Для входа в панель модерации используйте учётную запись администратора.',
    errors: {
      INVALID_CREDENTIALS: 'Неверный email или пароль.',
      EMAIL_EXISTS: 'Этот email уже зарегистрирован.',
      NAME_TOO_SHORT: 'Введите имя (минимум 2 символа).',
      INVALID_EMAIL: 'Введите корректный адрес электронной почты.',
      PASSWORD_TOO_SHORT: 'Пароль должен содержать минимум 6 символов.',
      SERVER_ERROR: 'Ошибка сервера. Попробуйте ещё раз.',
    },
  },
  en: {
    loginTab: 'Sign In',
    registerTab: 'Register',
    loginHeading: 'Sign in to your cabinet',
    registerHeading: 'Create an account',
    subtitle: 'Sign in to submit articles for publication and track moderation status.',
    nameLabel: 'Full Name',
    namePlaceholder: 'e.g. Askar Seitov',
    emailLabel: 'Email Address',
    emailPlaceholder: 'name@example.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'At least 6 characters',
    loginBtn: 'Sign In',
    registerBtn: 'Create Account',
    adminHint: 'Administrators sign in here to access the moderation dashboard.',
    errors: {
      INVALID_CREDENTIALS: 'Incorrect email or password.',
      EMAIL_EXISTS: 'This email is already registered.',
      NAME_TOO_SHORT: 'Please enter your name (at least 2 characters).',
      INVALID_EMAIL: 'Please enter a valid email address.',
      PASSWORD_TOO_SHORT: 'Password must be at least 6 characters.',
      SERVER_ERROR: 'Server error. Please try again.',
    },
  },
};

export const AuthModal: React.FC<AuthModalProps> = ({
  lang,
  initialMode = 'login',
  onClose,
  onSuccess,
}) => {
  const c = COPY[lang];
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await loginAccount(email, password)
          : await registerAccount(name, email, password);
      onSuccess(res.user);
      onClose();
    } catch (err) {
      const code = err instanceof Error ? err.message : 'SERVER_ERROR';
      setErrorMsg(c.errors[code] || c.errors.SERVER_ERROR);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0D1827]/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#C59B27]/35 bg-[#FAF8F5] text-[#16263B] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#16263B]/10 bg-[#16263B] px-6 py-4 text-[#FAF8F5]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#D9B650]" />
            <h3 className="font-display text-xl font-bold">
              {mode === 'login' ? c.loginHeading : c.registerHeading}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Tabs */}
          <div className="mb-5 grid grid-cols-2 rounded-xl border border-[#16263B]/12 bg-[#F3EFE8] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-[#16263B] text-[#FAF8F5] shadow-sm'
                  : 'text-[#16263B]/70 hover:text-[#16263B]'
              }`}
            >
              {c.loginTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                mode === 'register'
                  ? 'bg-[#16263B] text-[#FAF8F5] shadow-sm'
                  : 'text-[#16263B]/70 hover:text-[#16263B]'
              }`}
            >
              {c.registerTab}
            </button>
          </div>

          <p className="mb-4 text-xs leading-relaxed text-[#16263B]/70">
            {c.subtitle}
          </p>

          {errorMsg && (
            <div className="mb-4 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#16263B]">
                  {c.nameLabel}
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#16263B]/45" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={c.namePlaceholder}
                    className="w-full rounded-xl border border-[#16263B]/15 bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#16263B] outline-none transition-colors focus:border-[#C59B27]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#16263B]">
                {c.emailLabel}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#16263B]/45" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={c.emailPlaceholder}
                  className="w-full rounded-xl border border-[#16263B]/15 bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#16263B] outline-none transition-colors focus:border-[#C59B27]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#16263B]">
                {c.passwordLabel}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#16263B]/45" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={c.passwordPlaceholder}
                  className="w-full rounded-xl border border-[#16263B]/15 bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#16263B] outline-none transition-colors focus:border-[#C59B27]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16263B] py-3 text-sm font-semibold text-[#FAF8F5] shadow-md transition-all hover:bg-[#1E314A] disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin text-[#D9B650]" />}
              <span>{mode === 'login' ? c.loginBtn : c.registerBtn}</span>
            </button>
          </form>

          <p className="mt-4 text-center text-[11px] text-[#16263B]/55">
            {c.adminHint}
          </p>
        </div>
      </div>
    </div>
  );
};
