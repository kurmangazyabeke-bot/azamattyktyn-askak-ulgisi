import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  FilePlus2,
  ImagePlus,
  Loader2,
  LogIn,
  LogOut,
  RefreshCw,
  Shield,
  Trash2,
  UserPlus,
  X,
  XCircle,
} from 'lucide-react';
import {
  compressCoverImage,
  deleteArticle,
  fetchAdminArticles,
  fetchMyArticles,
  moderateArticle,
  submitArticle,
} from '../services/articlesApi';
import type {
  ArticleStatus,
  AuthUser,
  CommunityArticle,
} from '../types/articles';
import type { UiLanguage } from '../types/book';
import { ArticleReaderModal } from './ArticleReaderModal';
import { Navbar, type TopPageTab } from './Navbar';

interface CabinetPageProps {
  lang: UiLanguage;
  user: AuthUser | null;
  hasProgress: boolean;
  onChangeLang: (lang: UiLanguage) => void;
  onSelectTab: (tab: Exclude<TopPageTab, 'reader'>) => void;
  onOpenReader: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
  onPublicArticlesChanged: () => void;
}

const COPY: Record<
  UiLanguage,
  {
    pageTitle: string;
    pageSubtitle: string;
    guestHeading: string;
    guestDesc: string;
    loginBtn: string;
    registerBtn: string;
    logoutBtn: string;
    roleAdmin: string;
    roleUser: string;
    tabModeration: string;
    tabSubmit: string;
    tabMyArticles: string;
    formHeading: string;
    formHint: string;
    coverLabel: string;
    coverBtn: string;
    coverHint: string;
    titleLabel: string;
    titlePlaceholder: string;
    authorLabel: string;
    authorPlaceholder: string;
    authorRoleLabel: string;
    authorRolePlaceholder: string;
    summaryLabel: string;
    summaryPlaceholder: string;
    contentLabel: string;
    contentPlaceholder: string;
    submitBtn: string;
    submittingBtn: string;
    submitSuccess: string;
    myArticlesHeading: string;
    noMyArticles: string;
    adminHeading: string;
    adminSubtitle: string;
    filterAll: string;
    filterPending: string;
    filterApproved: string;
    filterRejected: string;
    statusPending: string;
    statusApproved: string;
    statusRejected: string;
    approveBtn: string;
    rejectBtn: string;
    previewBtn: string;
    deleteBtn: string;
    notePlaceholder: string;
    submittedBy: string;
    noArticlesInFilter: string;
    refreshBtn: string;
    errors: Record<string, string>;
  }
> = {
  kk: {
    pageTitle: 'Жеке кабинет және мақала жіберу',
    pageSubtitle:
      'Өз мақалаңызды немесе естелігіңізді мұқабасымен бірге жіберіңіз. Әкімші тексергеннен кейін ол негізгі сайтта жарияланады.',
    guestHeading: 'Мақала жіберу үшін жүйеге кіріңіз',
    guestDesc:
      'Авторизациядан өтіңіз немесе жаңа аккаунт тіркеңіз. Жіберілген барлық мақалалар әкімші модерациясынан өтеді.',
    loginBtn: 'Кіру',
    registerBtn: 'Тіркелу',
    logoutBtn: 'Шығу',
    roleAdmin: 'Әкімші (Модератор)',
    roleUser: 'Автор / Оқырман',
    tabModeration: 'Модерация панелі',
    tabSubmit: 'Мақала жіберу',
    tabMyArticles: 'Менің мақалаларым',
    formHeading: 'Жаңа мақала жіберу',
    formHint:
      'Мақала жіберілген соң әкімшінің тексеруіне түседі. Мақұлданған жағдайда басты беттегі мақалалар бөлімінде жарияланады.',
    coverLabel: 'Мақала / кітап мұқабасы (сурет)',
    coverBtn: 'Мұқаба жүктеу',
    coverHint: 'JPG, PNG немесе WebP (тік формат ұсынылады)',
    titleLabel: 'Мақала атауы *',
    titlePlaceholder: 'Мысалы: Ұстаз жолы — ұрпаққа өнеге',
    authorLabel: 'Автордың аты-жөні *',
    authorPlaceholder: 'Мысалы: Асқар Сейітов',
    authorRoleLabel: 'Автор туралы қысқаша (лауазымы / қаласы)',
    authorRolePlaceholder: 'Мысалы: Қызылорда қаласы, ардагер ұстаз',
    summaryLabel: 'Қысқаша сипаттама (басты бетте мұқаба жанында көрінеді) *',
    summaryPlaceholder:
      'Бұл мақала не туралы және кімнің атынан жазылғанын 2–3 сөйлеммен сипаттаңыз...',
    contentLabel: 'Мақаланың толық мәтіні *',
    contentPlaceholder: 'Мақаланың толық мәтінін осында жазыңыз немесе қойыңыз...',
    submitBtn: 'Модерацияға жіберу',
    submittingBtn: 'Жіберілуде...',
    submitSuccess:
      'Мақалаңыз сәтті жіберілді! Әкімші тексеріп мақұлдаған соң сайтта жарияланады.',
    myArticlesHeading: 'Менің жіберген мақалаларым',
    noMyArticles: 'Сіз әлі ешқандай мақала жіберген жоқсыз.',
    adminHeading: 'Әкімші модерация панелі',
    adminSubtitle:
      'Пайдаланушылар жіберген мақалаларды қарап, негізгі сайтқа жариялаңыз немесе қабылдамаңыз.',
    filterAll: 'Барлығы',
    filterPending: 'Тексеруді күтуде',
    filterApproved: 'Жарияланған',
    filterRejected: 'Қабылданбаған',
    statusPending: 'Модерацияда',
    statusApproved: 'Жарияланды',
    statusRejected: 'Қабылданбады',
    approveBtn: 'Жариялау',
    rejectBtn: 'Қабылдамау',
    previewBtn: 'Толық қарау',
    deleteBtn: 'Жою',
    notePlaceholder: 'Ескертпе немесе қабылдамау себебі (міндетті емес)...',
    submittedBy: 'Жіберген',
    noArticlesInFilter: 'Бұл санатта әзірге мақалалар жоқ.',
    refreshBtn: 'Жаңарту',
    errors: {
      TITLE_TOO_SHORT: 'Мақала атауы кемінде 3 таңба болуы керек.',
      AUTHOR_REQUIRED: 'Автордың аты-жөнін енгізіңіз.',
      SUMMARY_TOO_SHORT: 'Қысқаша сипаттама кемінде 10 таңба болуы керек.',
      CONTENT_TOO_SHORT: 'Мақала мәтіні кемінде 30 таңба болуы керек.',
      INVALID_IMAGE_FORMAT: 'Тек JPG, PNG немесе WebP суреттерін жүктеңіз.',
      SERVER_ERROR: 'Қате орын алды. Қайталап көріңіз.',
    },
  },
  ru: {
    pageTitle: 'Личный кабинет и отправка статей',
    pageSubtitle:
      'Отправьте свою статью или воспоминание с обложкой. После проверки администратором она будет опубликована на основном сайте.',
    guestHeading: 'Войдите, чтобы отправить статью',
    guestDesc:
      'Авторизуйтесь или зарегистрируйтесь. Все отправленные статьи проходят обязательную модерацию администратором.',
    loginBtn: 'Войти',
    registerBtn: 'Регистрация',
    logoutBtn: 'Выйти',
    roleAdmin: 'Администратор (Модератор)',
    roleUser: 'Автор / Пользователь',
    tabModeration: 'Панель модерации',
    tabSubmit: 'Отправить статью',
    tabMyArticles: 'Мои статьи',
    formHeading: 'Отправить новую статью',
    formHint:
      'После отправки статья попадёт на проверку администратору. Если она подойдёт, он опубликует её на главной странице.',
    coverLabel: 'Обложка статьи / книги (изображение)',
    coverBtn: 'Загрузить обложку',
    coverHint: 'JPG, PNG или WebP (рекомендуется вертикальный формат)',
    titleLabel: 'Название статьи *',
    titlePlaceholder: 'Например: Путь наставника — пример поколениям',
    authorLabel: 'Имя и фамилия автора *',
    authorPlaceholder: 'Например: Аскар Сеитов',
    authorRoleLabel: 'Об авторе (должность / город)',
    authorRolePlaceholder: 'Например: г. Кызылорда, ветеран педагогики',
    summaryLabel: 'Краткое описание (отображается рядом с обложкой) *',
    summaryPlaceholder:
      'Опишите в 2–3 предложениях, о чём эта статья и кто её автор...',
    contentLabel: 'Полный текст статьи *',
    contentPlaceholder: 'Введите или вставьте полный текст статьи...',
    submitBtn: 'Отправить на модерацию',
    submittingBtn: 'Отправка...',
    submitSuccess:
      'Статья отправлена на модерацию! После одобрения администратором она появится на сайте.',
    myArticlesHeading: 'Мои отправленные статьи',
    noMyArticles: 'Вы ещё не отправляли статьи.',
    adminHeading: 'Панель модерации администратора',
    adminSubtitle:
      'Просматривайте присланные статьи, публикуйте подходящие на основном сайте или отклоняйте их.',
    filterAll: 'Все',
    filterPending: 'На модерации',
    filterApproved: 'Опубликовано',
    filterRejected: 'Отклонено',
    statusPending: 'На модерации',
    statusApproved: 'Опубликовано',
    statusRejected: 'Отклонено',
    approveBtn: 'Опубликовать',
    rejectBtn: 'Отклонить',
    previewBtn: 'Просмотреть',
    deleteBtn: 'Удалить',
    notePlaceholder: 'Комментарий модератора (необязательно)...',
    submittedBy: 'Отправил',
    noArticlesInFilter: 'В этой категории пока нет статей.',
    refreshBtn: 'Обновить',
    errors: {
      TITLE_TOO_SHORT: 'Название должно содержать минимум 3 символа.',
      AUTHOR_REQUIRED: 'Укажите имя автора.',
      SUMMARY_TOO_SHORT: 'Краткое описание должно содержать минимум 10 символов.',
      CONTENT_TOO_SHORT: 'Полный текст статьи должен содержать минимум 30 символов.',
      INVALID_IMAGE_FORMAT: 'Поддерживаются только изображения JPG, PNG или WebP.',
      SERVER_ERROR: 'Произошла ошибка. Попробуйте ещё раз.',
    },
  },
  en: {
    pageTitle: 'Personal Cabinet & Article Submission',
    pageSubtitle:
      'Submit your article or memoir with a cover image. After administrator review, it will be published on the main website.',
    guestHeading: 'Sign in to submit an article',
    guestDesc:
      'Sign in or create an account. All submitted articles go through administrator moderation before publication.',
    loginBtn: 'Sign In',
    registerBtn: 'Register',
    logoutBtn: 'Sign Out',
    roleAdmin: 'Administrator (Moderator)',
    roleUser: 'Author / Member',
    tabModeration: 'Moderation Panel',
    tabSubmit: 'Submit Article',
    tabMyArticles: 'My Articles',
    formHeading: 'Submit a New Article',
    formHint:
      'Your article will be reviewed by an administrator and published in the main articles section once approved.',
    coverLabel: 'Article / Book Cover Image',
    coverBtn: 'Upload Cover',
    coverHint: 'JPG, PNG, or WebP (portrait orientation recommended)',
    titleLabel: 'Article Title *',
    titlePlaceholder: 'e.g. A Legacy of Education and Service',
    authorLabel: 'Author Full Name *',
    authorPlaceholder: 'e.g. Askar Seitov',
    authorRoleLabel: 'About the Author (role / city)',
    authorRolePlaceholder: 'e.g. Kyzylorda, Veteran Educator',
    summaryLabel: 'Short Description (shown beside cover on homepage) *',
    summaryPlaceholder: 'Briefly describe what this article is about and who wrote it...',
    contentLabel: 'Full Article Text *',
    contentPlaceholder: 'Write or paste the full article text here...',
    submitBtn: 'Submit for Moderation',
    submittingBtn: 'Submitting...',
    submitSuccess:
      'Article submitted! It will appear on the site once approved by the administrator.',
    myArticlesHeading: 'My Submitted Articles',
    noMyArticles: 'You have not submitted any articles yet.',
    adminHeading: 'Admin Moderation Dashboard',
    adminSubtitle:
      'Review submitted articles, publish approved entries to the main site, or reject them.',
    filterAll: 'All',
    filterPending: 'Pending',
    filterApproved: 'Published',
    filterRejected: 'Rejected',
    statusPending: 'Pending',
    statusApproved: 'Published',
    statusRejected: 'Rejected',
    approveBtn: 'Publish',
    rejectBtn: 'Reject',
    previewBtn: 'Review Full',
    deleteBtn: 'Delete',
    notePlaceholder: 'Moderation note (optional)...',
    submittedBy: 'Submitted by',
    noArticlesInFilter: 'No articles in this category yet.',
    refreshBtn: 'Refresh',
    errors: {
      TITLE_TOO_SHORT: 'Title must be at least 3 characters.',
      AUTHOR_REQUIRED: 'Author name is required.',
      SUMMARY_TOO_SHORT: 'Short description must be at least 10 characters.',
      CONTENT_TOO_SHORT: 'Full text must be at least 30 characters.',
      INVALID_IMAGE_FORMAT: 'Please upload a valid JPG, PNG, or WebP image.',
      SERVER_ERROR: 'Something went wrong. Please try again.',
    },
  },
};

export const CabinetPage: React.FC<CabinetPageProps> = ({
  lang,
  user,
  hasProgress,
  onChangeLang,
  onSelectTab,
  onOpenReader,
  onOpenAuth,
  onLogout,
  onPublicArticlesChanged,
}) => {
  const c = COPY[lang];
  const isAdmin = user?.role === 'admin';

  const [activeSubTab, setActiveSubTab] = useState<'moderation' | 'submit' | 'mine'>(
    isAdmin ? 'moderation' : 'submit'
  );

  // Form state
  const [title, setTitle] = useState('');
  const [authorName, setAuthorName] = useState(user?.name || '');
  const [authorRole, setAuthorRole] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [coverDataUrl, setCoverDataUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Lists state
  const [myArticles, setMyArticles] = useState<CommunityArticle[]>([]);
  const [adminArticles, setAdminArticles] = useState<CommunityArticle[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [adminFilter, setAdminFilter] = useState<'all' | ArticleStatus>('pending');
  const [moderationNotes, setModerationNotes] = useState<Record<string, string>>({});
  const [busyArticleId, setBusyArticleId] = useState<string | null>(null);
  const [previewArticle, setPreviewArticle] = useState<CommunityArticle | null>(null);

  useEffect(() => {
    if (user) {
      setAuthorName((prev) => prev || user.name);
      setActiveSubTab(user.role === 'admin' ? 'moderation' : 'submit');
    }
  }, [user]);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoadingList(true);
    try {
      if (user.role === 'admin') {
        const all = await fetchAdminArticles();
        setAdminArticles(all);
      }
      const mine = await fetchMyArticles();
      setMyArticles(mine);
    } catch {
      // ignore
    } finally {
      setLoadingList(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCoverFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    try {
      const compressed = await compressCoverImage(file);
      setCoverDataUrl(compressed);
    } catch {
      setFormError(c.errors.INVALID_IMAGE_FORMAT);
    }
  };

  const handleSubmitArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setSubmitting(true);
    try {
      await submitArticle({
        title,
        authorName,
        authorRole,
        summary,
        content,
        coverDataUrl,
      });
      setTitle('');
      setAuthorRole('');
      setSummary('');
      setContent('');
      setCoverDataUrl('');
      setFormSuccess(c.submitSuccess);
      await loadData();
    } catch (err) {
      const code = err instanceof Error ? err.message : 'SERVER_ERROR';
      setFormError(c.errors[code] || c.errors.SERVER_ERROR);
    } finally {
      setSubmitting(false);
    }
  };

  const handleModerate = async (id: string, status: ArticleStatus) => {
    setBusyArticleId(id);
    try {
      const note = moderationNotes[id] ?? '';
      await moderateArticle(id, status, note);
      await loadData();
      onPublicArticlesChanged();
    } finally {
      setBusyArticleId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyArticleId(id);
    try {
      await deleteArticle(id);
      await loadData();
      onPublicArticlesChanged();
    } finally {
      setBusyArticleId(null);
    }
  };

  const renderStatusBadge = (status: ArticleStatus) => {
    if (status === 'approved') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
          <CheckCircle2 className="h-3 w-3" />
          {c.statusApproved}
        </span>
      );
    }
    if (status === 'rejected') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
          <XCircle className="h-3 w-3" />
          {c.statusRejected}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
        <Clock className="h-3 w-3" />
        {c.statusPending}
      </span>
    );
  };

  const pendingCount = adminArticles.filter((a) => a.status === 'pending').length;
  const approvedCount = adminArticles.filter((a) => a.status === 'approved').length;
  const rejectedCount = adminArticles.filter((a) => a.status === 'rejected').length;

  const filteredAdminArticles =
    adminFilter === 'all'
      ? adminArticles
      : adminArticles.filter((a) => a.status === adminFilter);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#16263B]">
      <Navbar
        lang={lang}
        activeTab="cabinet"
        user={user}
        onChangeLang={onChangeLang}
        onSelectTab={onSelectTab}
        onOpenReader={onOpenReader}
        onOpenAuth={() => onOpenAuth('login')}
        hasProgress={hasProgress}
      />

      {/* Page Header */}
      <section className="border-b border-[#16263B]/10 bg-[#F3EFE8]/70">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/40 bg-[#C59B27]/10 px-3 py-1 text-xs font-semibold text-[#9E7A19]">
                <Shield className="h-3.5 w-3.5" />
                <span>{user ? (isAdmin ? c.roleAdmin : c.roleUser) : c.loginBtn}</span>
              </div>
              <h1 className="mt-3 font-display text-3xl font-bold text-[#16263B] sm:text-4xl">
                {c.pageTitle}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-[#16263B]/70">
                {c.pageSubtitle}
              </p>
            </div>

            {user && (
              <div className="flex items-center gap-3 rounded-2xl border border-[#16263B]/12 bg-white px-4 py-3 shadow-sm">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#16263B]">{user.name}</p>
                  <p className="truncate text-xs text-[#16263B]/60">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#16263B]/15 px-3 py-2 text-xs font-semibold text-[#16263B]/80 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{c.logoutBtn}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {!user ? (
          /* GUEST VIEW */
          <div className="mx-auto max-w-xl rounded-3xl border border-[#C59B27]/30 bg-white p-8 text-center shadow-card">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#16263B] text-[#D9B650] shadow-md">
              <FilePlus2 className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-[#16263B]">
              {c.guestHeading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#16263B]/70">
              {c.guestDesc}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#16263B] px-6 py-3 text-sm font-semibold text-[#FAF8F5] shadow-md transition-colors hover:bg-[#1E314A]"
              >
                <LogIn className="h-4 w-4 text-[#D9B650]" />
                <span>{c.loginBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#C59B27]/50 bg-[#FAF8F5] px-6 py-3 text-sm font-semibold text-[#16263B] transition-colors hover:bg-[#F3EFE8]"
              >
                <UserPlus className="h-4 w-4 text-[#C59B27]" />
                <span>{c.registerBtn}</span>
              </button>
            </div>
          </div>
        ) : (
          /* AUTHENTICATED VIEW */
          <div>
            {/* Sub-tabs */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap gap-2 rounded-2xl border border-[#16263B]/12 bg-[#F3EFE8] p-1.5">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('moderation')}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                      activeSubTab === 'moderation'
                        ? 'bg-[#16263B] text-[#FAF8F5] shadow-sm'
                        : 'text-[#16263B]/75 hover:text-[#16263B]'
                    }`}
                  >
                    <Shield className="h-3.5 w-3.5 text-[#D9B650]" />
                    <span>{c.tabModeration}</span>
                    {pendingCount > 0 && (
                      <span className="rounded-full bg-[#C59B27] px-1.5 py-0.5 text-[10px] font-bold text-[#16263B]">
                        {pendingCount}
                      </span>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveSubTab('submit')}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                    activeSubTab === 'submit'
                      ? 'bg-[#16263B] text-[#FAF8F5] shadow-sm'
                      : 'text-[#16263B]/75 hover:text-[#16263B]'
                  }`}
                >
                  <FilePlus2 className="h-3.5 w-3.5 text-[#D9B650]" />
                  <span>{c.tabSubmit}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('mine')}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                    activeSubTab === 'mine'
                      ? 'bg-[#16263B] text-[#FAF8F5] shadow-sm'
                      : 'text-[#16263B]/75 hover:text-[#16263B]'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#D9B650]" />
                  <span>
                    {c.tabMyArticles} ({myArticles.length})
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={loadData}
                disabled={loadingList}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#16263B]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#16263B]/80 transition-colors hover:border-[#C59B27] hover:text-[#16263B]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`} />
                <span>{c.refreshBtn}</span>
              </button>
            </div>

            {/* ======================================================= */}
            {/* ADMIN MODERATION PANEL                                  */}
            {/* ======================================================= */}
            {isAdmin && activeSubTab === 'moderation' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#16263B]">
                      {c.adminHeading}
                    </h2>
                    <p className="text-xs text-[#16263B]/65">{c.adminSubtitle}</p>
                  </div>

                  {/* Filter Pills */}
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        ['pending', `${c.filterPending} (${pendingCount})`],
                        ['approved', `${c.filterApproved} (${approvedCount})`],
                        ['rejected', `${c.filterRejected} (${rejectedCount})`],
                        ['all', `${c.filterAll} (${adminArticles.length})`],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setAdminFilter(key)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          adminFilter === key
                            ? 'bg-[#16263B] text-[#FAF8F5]'
                            : 'border border-[#16263B]/15 bg-white text-[#16263B]/75 hover:border-[#C59B27]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredAdminArticles.length === 0 ? (
                  <div className="rounded-2xl border border-[#16263B]/10 bg-white p-10 text-center text-sm text-[#16263B]/60">
                    {c.noArticlesInFilter}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredAdminArticles.map((art) => (
                      <div
                        key={art.id}
                        className="rounded-2xl border border-[#16263B]/12 bg-white p-5 shadow-card"
                      >
                        <div className="flex flex-col gap-5 sm:flex-row">
                          {/* Cover */}
                          <div className="h-36 w-28 shrink-0 overflow-hidden rounded-xl border border-[#C59B27]/35 bg-[#F3EFE8]">
                            {art.coverUrl ? (
                              <img
                                src={art.coverUrl}
                                alt={art.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-[#16263B] text-[#D9B650]">
                                <BookOpen className="h-7 w-7" />
                              </div>
                            )}
                          </div>

                          {/* Details */}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              {renderStatusBadge(art.status)}
                              <span className="text-[11px] text-[#16263B]/55">
                                {c.submittedBy}: {art.submittedByName} ({art.submittedByEmail})
                              </span>
                            </div>

                            <h3 className="mt-2 font-display text-xl font-bold text-[#16263B]">
                              {art.title}
                            </h3>
                            <p className="text-xs font-semibold text-[#9E7A19]">
                              {art.authorName}
                              {art.authorRole ? ` • ${art.authorRole}` : ''}
                            </p>
                            <p className="mt-2 text-sm leading-relaxed text-[#16263B]/80">
                              {art.summary}
                            </p>

                            {/* Moderation note input */}
                            <div className="mt-3">
                              <input
                                type="text"
                                value={moderationNotes[art.id] ?? art.moderationNote ?? ''}
                                onChange={(e) =>
                                  setModerationNotes((prev) => ({
                                    ...prev,
                                    [art.id]: e.target.value,
                                  }))
                                }
                                placeholder={c.notePlaceholder}
                                className="w-full rounded-xl border border-[#16263B]/12 bg-[#FAF8F5] px-3 py-2 text-xs text-[#16263B] outline-none focus:border-[#C59B27]"
                              />
                            </div>

                            {/* Actions */}
                            <div className="mt-4 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setPreviewArticle(art)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[#16263B]/15 bg-[#FAF8F5] px-3.5 py-2 text-xs font-semibold text-[#16263B] transition-colors hover:border-[#C59B27]"
                              >
                                <Eye className="h-3.5 w-3.5 text-[#C59B27]" />
                                <span>{c.previewBtn}</span>
                              </button>

                              {art.status !== 'approved' && (
                                <button
                                  type="button"
                                  disabled={busyArticleId === art.id}
                                  onClick={() => handleModerate(art.id, 'approved')}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  <span>{c.approveBtn}</span>
                                </button>
                              )}

                              {art.status !== 'rejected' && (
                                <button
                                  type="button"
                                  disabled={busyArticleId === art.id}
                                  onClick={() => handleModerate(art.id, 'rejected')}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-700 disabled:opacity-50"
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                  <span>{c.rejectBtn}</span>
                                </button>
                              )}

                              <button
                                type="button"
                                disabled={busyArticleId === art.id}
                                onClick={() => handleDelete(art.id)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>{c.deleteBtn}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ======================================================= */}
            {/* SUBMIT NEW ARTICLE FORM                                 */}
            {/* ======================================================= */}
            {activeSubTab === 'submit' && (
              <div className="rounded-3xl border border-[#16263B]/12 bg-white p-6 shadow-card sm:p-8">
                <h2 className="font-display text-2xl font-bold text-[#16263B]">
                  {c.formHeading}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#16263B]/65 sm:text-sm">
                  {c.formHint}
                </p>

                {formError && (
                  <div className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                    {formError}
                  </div>
                )}

                {formSuccess && (
                  <div className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                    {formSuccess}
                  </div>
                )}

                <form onSubmit={handleSubmitArticle} className="mt-6 space-y-5">
                  {/* Cover Upload */}
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-[#16263B]">
                      {c.coverLabel}
                    </label>
                    <div className="flex flex-wrap items-center gap-4">
                      {coverDataUrl ? (
                        <div className="relative h-36 w-28 overflow-hidden rounded-xl border border-[#C59B27]/45 shadow-sm">
                          <img
                            src={coverDataUrl}
                            alt="Cover preview"
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setCoverDataUrl('')}
                            className="absolute right-1.5 top-1.5 rounded-full bg-[#16263B]/85 p-1 text-white hover:bg-red-600"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex h-36 w-28 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#C59B27]/50 bg-[#FAF8F5] text-center text-[#16263B]/65 transition-colors hover:border-[#C59B27] hover:bg-[#F3EFE8]">
                          <ImagePlus className="h-6 w-6 text-[#C59B27]" />
                          <span className="mt-1.5 px-2 text-[11px] font-semibold">
                            {c.coverBtn}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleCoverFile}
                            className="hidden"
                          />
                        </label>
                      )}
                      <div className="text-xs text-[#16263B]/60">
                        <p>{c.coverHint}</p>
                        {coverDataUrl && (
                          <label className="mt-2 inline-block cursor-pointer font-semibold text-[#9E7A19] underline">
                            {c.coverBtn}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={handleCoverFile}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Title & Author */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#16263B]">
                        {c.titleLabel}
                      </label>
                      <input
                        type="text"
                        required
                        minLength={3}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={c.titlePlaceholder}
                        className="w-full rounded-xl border border-[#16263B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#16263B] outline-none focus:border-[#C59B27] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#16263B]">
                        {c.authorLabel}
                      </label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        placeholder={c.authorPlaceholder}
                        className="w-full rounded-xl border border-[#16263B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#16263B] outline-none focus:border-[#C59B27] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#16263B]">
                      {c.authorRoleLabel}
                    </label>
                    <input
                      type="text"
                      value={authorRole}
                      onChange={(e) => setAuthorRole(e.target.value)}
                      placeholder={c.authorRolePlaceholder}
                      className="w-full rounded-xl border border-[#16263B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#16263B] outline-none focus:border-[#C59B27] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#16263B]">
                      {c.summaryLabel}
                    </label>
                    <textarea
                      required
                      minLength={10}
                      rows={3}
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      placeholder={c.summaryPlaceholder}
                      className="w-full rounded-xl border border-[#16263B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#16263B] outline-none focus:border-[#C59B27] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#16263B]">
                      {c.contentLabel}
                    </label>
                    <textarea
                      required
                      minLength={30}
                      rows={8}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder={c.contentPlaceholder}
                      className="w-full rounded-xl border border-[#16263B]/15 bg-[#FAF8F5] px-3.5 py-2.5 font-serif text-sm leading-relaxed text-[#16263B] outline-none focus:border-[#C59B27] focus:bg-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#16263B] px-6 py-3 text-sm font-semibold text-[#FAF8F5] shadow-md transition-all hover:bg-[#1E314A] disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[#D9B650]" />
                    ) : (
                      <FilePlus2 className="h-4 w-4 text-[#D9B650]" />
                    )}
                    <span>{submitting ? c.submittingBtn : c.submitBtn}</span>
                  </button>
                </form>
              </div>
            )}

            {/* ======================================================= */}
            {/* MY SUBMITTED ARTICLES LIST                              */}
            {/* ======================================================= */}
            {activeSubTab === 'mine' && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-[#16263B]">
                  {c.myArticlesHeading}
                </h2>
                {myArticles.length === 0 ? (
                  <div className="rounded-2xl border border-[#16263B]/10 bg-white p-10 text-center text-sm text-[#16263B]/60">
                    {c.noMyArticles}
                  </div>
                ) : (
                  myArticles.map((art) => (
                    <div
                      key={art.id}
                      className="flex flex-col gap-4 rounded-2xl border border-[#16263B]/12 bg-white p-5 shadow-card sm:flex-row"
                    >
                      <div className="h-32 w-24 shrink-0 overflow-hidden rounded-xl border border-[#C59B27]/35 bg-[#F3EFE8]">
                        {art.coverUrl ? (
                          <img
                            src={art.coverUrl}
                            alt={art.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[#16263B] text-[#D9B650]">
                            <BookOpen className="h-6 w-6" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {renderStatusBadge(art.status)}
                        </div>
                        <h3 className="mt-1.5 font-display text-xl font-bold text-[#16263B]">
                          {art.title}
                        </h3>
                        <p className="text-xs font-semibold text-[#9E7A19]">
                          {art.authorName}
                        </p>
                        <p className="mt-1.5 line-clamp-2 text-sm text-[#16263B]/75">
                          {art.summary}
                        </p>
                        {art.moderationNote && (
                          <p className="mt-2 rounded-lg bg-[#F3EFE8] px-3 py-1.5 text-xs text-[#16263B]/80">
                            {art.moderationNote}
                          </p>
                        )}
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setPreviewArticle(art)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#16263B]/15 px-3 py-1.5 text-xs font-semibold text-[#16263B] hover:border-[#C59B27]"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#C59B27]" />
                            <span>{c.previewBtn}</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyArticleId === art.id}
                            onClick={() => handleDelete(art.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>{c.deleteBtn}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {previewArticle && (
        <ArticleReaderModal
          article={previewArticle}
          lang={lang}
          onClose={() => setPreviewArticle(null)}
        />
      )}
    </div>
  );
};
