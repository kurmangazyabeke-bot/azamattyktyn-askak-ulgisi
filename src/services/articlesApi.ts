import type {
  ArticleStatus,
  AuthUser,
  CommunityArticle,
  SubmitArticlePayload,
} from '../types/articles';

const TOKEN_STORAGE_KEY = 'ibadulla_auth_token_v1';
const USER_STORAGE_KEY = 'ibadulla_auth_user_v1';
const LOCAL_USERS_KEY = 'ibadulla_local_users_v1';
const LOCAL_ARTICLES_KEY = 'ibadulla_local_articles_v1';

const FALLBACK_ADMIN_EMAIL = 'admin@ibadulla.kz';
const FALLBACK_ADMIN_PASS = 'Ibadulla2026!';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function persistSession(token: string, user: AuthUser) {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // ignore storage errors
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // ignore
  }
}

/**
 * Compresses an uploaded image file into a crisp JPEG data URL (max 720x1024)
 * so uploads are fast and stay well within serverless body size limits.
 */
export function compressCoverImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('IMAGE_READ_ERROR'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('INVALID_IMAGE_FORMAT'));
      img.onload = () => {
        const maxW = 720;
        const maxH = 1024;
        let { width, height } = img;
        const scale = Math.min(1, maxW / width, maxH / height);
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('CANVAS_UNAVAILABLE'));
          return;
        }
        ctx.fillStyle = '#FAF8F5';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string; isApiMissing?: boolean }> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      cache: 'no-store',
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: false, status: res.status, error: 'API_UNAVAILABLE', isApiMissing: true };
    }

    const json = await res.json();
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: String(json?.error || 'REQUEST_FAILED'),
      };
    }

    return { ok: true, data: json as T };
  } catch {
    return { ok: false, status: 0, error: 'NETWORK_ERROR', isApiMissing: true };
  }
}

// =========================================================================
// LOCAL FALLBACK HELPERS (used only when serverless /api is unavailable)
// =========================================================================
interface LocalUserRecord extends AuthUser {
  password: string;
}

function readLocalUsers(): LocalUserRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? (JSON.parse(raw) as LocalUserRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users: LocalUserRecord[]) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

function readLocalArticles(): CommunityArticle[] {
  try {
    const raw = localStorage.getItem(LOCAL_ARTICLES_KEY);
    return raw ? (JSON.parse(raw) as CommunityArticle[]) : [];
  } catch {
    return [];
  }
}

function writeLocalArticles(articles: CommunityArticle[]) {
  localStorage.setItem(LOCAL_ARTICLES_KEY, JSON.stringify(articles));
}

// =========================================================================
// AUTH API
// =========================================================================
export async function verifySession(): Promise<AuthUser | null> {
  const token = getStoredToken();
  if (!token) return null;

  const res = await apiRequest<{ user: AuthUser }>('/api/auth', { method: 'GET' });
  if (res.ok) {
    persistSession(token, res.data.user);
    return res.data.user;
  }
  if (res.isApiMissing) {
    return getStoredUser();
  }
  clearSession();
  return null;
}

export async function loginAccount(
  email: string,
  password: string
): Promise<{ user: AuthUser; token: string }> {
  const res = await apiRequest<{ user: AuthUser; token: string }>('/api/auth', {
    method: 'POST',
    body: JSON.stringify({ action: 'login', email, password }),
  });

  if (res.ok) {
    persistSession(res.data.token, res.data.user);
    return res.data;
  }

  if (res.isApiMissing) {
    const normalized = email.trim().toLowerCase();
    if (normalized === FALLBACK_ADMIN_EMAIL && password === FALLBACK_ADMIN_PASS) {
      const admin: AuthUser = {
        id: 'admin-root',
        email: FALLBACK_ADMIN_EMAIL,
        name: 'Әкімші (Admin)',
        role: 'admin',
      };
      const token = `local-admin-${Date.now()}`;
      persistSession(token, admin);
      return { user: admin, token };
    }
    const found = readLocalUsers().find(
      (u) => u.email.toLowerCase() === normalized && u.password === password
    );
    if (!found) throw new Error('INVALID_CREDENTIALS');
    const safeUser: AuthUser = {
      id: found.id,
      email: found.email,
      name: found.name,
      role: found.role,
    };
    const token = `local-user-${found.id}`;
    persistSession(token, safeUser);
    return { user: safeUser, token };
  }

  throw new Error(res.error);
}

export async function registerAccount(
  name: string,
  email: string,
  password: string
): Promise<{ user: AuthUser; token: string }> {
  const res = await apiRequest<{ user: AuthUser; token: string }>('/api/auth', {
    method: 'POST',
    body: JSON.stringify({ action: 'register', name, email, password }),
  });

  if (res.ok) {
    persistSession(res.data.token, res.data.user);
    return res.data;
  }

  if (res.isApiMissing) {
    const normalized = email.trim().toLowerCase();
    if (name.trim().length < 2) throw new Error('NAME_TOO_SHORT');
    if (password.length < 6) throw new Error('PASSWORD_TOO_SHORT');
    const users = readLocalUsers();
    if (normalized === FALLBACK_ADMIN_EMAIL || users.some((u) => u.email === normalized)) {
      throw new Error('EMAIL_EXISTS');
    }
    const created: LocalUserRecord = {
      id: `usr_${Date.now().toString(36)}`,
      email: normalized,
      name: name.trim(),
      role: 'user',
      password,
    };
    users.push(created);
    writeLocalUsers(users);
    const safeUser: AuthUser = {
      id: created.id,
      email: created.email,
      name: created.name,
      role: 'user',
    };
    const token = `local-user-${created.id}`;
    persistSession(token, safeUser);
    return { user: safeUser, token };
  }

  throw new Error(res.error);
}

// =========================================================================
// ARTICLES API
// =========================================================================
export async function fetchPublicArticles(): Promise<CommunityArticle[]> {
  const res = await apiRequest<{ articles: CommunityArticle[] }>(
    '/api/articles?scope=public',
    { method: 'GET' }
  );
  if (res.ok) return res.data.articles;
  if (res.isApiMissing) {
    return readLocalArticles()
      .filter((a) => a.status === 'approved')
      .sort(
        (a, b) =>
          new Date(b.publishedAt || b.createdAt).getTime() -
          new Date(a.publishedAt || a.createdAt).getTime()
      );
  }
  return [];
}

export async function fetchMyArticles(): Promise<CommunityArticle[]> {
  const res = await apiRequest<{ articles: CommunityArticle[] }>(
    '/api/articles?scope=mine',
    { method: 'GET' }
  );
  if (res.ok) return res.data.articles;
  if (res.isApiMissing) {
    const user = getStoredUser();
    if (!user) return [];
    return readLocalArticles().filter((a) => a.submittedByUserId === user.id);
  }
  throw new Error(res.error);
}

export async function fetchAdminArticles(): Promise<CommunityArticle[]> {
  const res = await apiRequest<{ articles: CommunityArticle[] }>(
    '/api/articles?scope=admin',
    { method: 'GET' }
  );
  if (res.ok) return res.data.articles;
  if (res.isApiMissing) {
    return readLocalArticles();
  }
  throw new Error(res.error);
}

export async function submitArticle(
  payload: SubmitArticlePayload
): Promise<CommunityArticle> {
  const res = await apiRequest<{ article: CommunityArticle }>('/api/articles', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (res.ok) return res.data.article;
  if (res.isApiMissing) {
    const user = getStoredUser();
    if (!user) throw new Error('UNAUTHORIZED');
    const now = new Date().toISOString();
    const created: CommunityArticle = {
      id: `art_${Date.now().toString(36)}`,
      title: payload.title.trim(),
      authorName: payload.authorName.trim(),
      authorRole: payload.authorRole.trim(),
      summary: payload.summary.trim(),
      content: payload.content.trim(),
      coverUrl: payload.coverDataUrl,
      status: 'pending',
      moderationNote: '',
      submittedByUserId: user.id,
      submittedByName: user.name,
      submittedByEmail: user.email,
      createdAt: now,
      updatedAt: now,
      publishedAt: null,
    };
    const list = readLocalArticles();
    list.unshift(created);
    writeLocalArticles(list);
    return created;
  }
  throw new Error(res.error);
}

export async function moderateArticle(
  id: string,
  status: ArticleStatus,
  moderationNote = ''
): Promise<CommunityArticle> {
  const res = await apiRequest<{ article: CommunityArticle }>('/api/articles', {
    method: 'PATCH',
    body: JSON.stringify({ id, status, moderationNote }),
  });
  if (res.ok) return res.data.article;
  if (res.isApiMissing) {
    const list = readLocalArticles();
    const idx = list.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error('NOT_FOUND');
    const now = new Date().toISOString();
    list[idx] = {
      ...list[idx],
      status,
      moderationNote,
      updatedAt: now,
      publishedAt: status === 'approved' ? list[idx].publishedAt || now : list[idx].publishedAt,
    };
    writeLocalArticles(list);
    return list[idx];
  }
  throw new Error(res.error);
}

export async function deleteArticle(id: string): Promise<void> {
  const res = await apiRequest<{ deleted: boolean }>(
    `/api/articles?id=${encodeURIComponent(id)}`,
    { method: 'DELETE' }
  );
  if (res.ok) return;
  if (res.isApiMissing) {
    const next = readLocalArticles().filter((a) => a.id !== id);
    writeLocalArticles(next);
    return;
  }
  throw new Error(res.error);
}
