import crypto from 'node:crypto';
import { list, put } from '@vercel/blob';

const USERS_PATH = 'data/users.json';
const ARTICLES_PATH = 'data/articles.json';

export const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@ibadulla.kz').toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Ibadulla2026!';
const ADMIN_NAME = process.env.ADMIN_NAME || 'Әкімші (Admin)';

function getTokenSecret() {
  return (
    process.env.AUTH_SECRET ||
    process.env.BLOB_READ_WRITE_TOKEN ||
    'ibadulla-kz-local-fallback-secret'
  );
}

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password, salt, expectedHash) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(expectedHash, 'hex'));
}

export function createSessionToken(user) {
  const payload = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Date.now() + 14 * 24 * 60 * 60 * 1000, // 14 days
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getTokenSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', getTokenSecret())
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload || !payload.exp || Date.now() > payload.exp) return null;
    return {
      id: payload.id,
      email: payload.email,
      name: payload.name,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export function getAuthUserFromRequest(req) {
  const authHeader = req.headers?.authorization || req.headers?.Authorization || '';
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return verifySessionToken(token);
}

async function readJsonBlob(pathname, fallbackValue) {
  const { blobs } = await list({ prefix: pathname, limit: 10 });
  const exact = blobs.find((b) => b.pathname === pathname);
  if (!exact) return fallbackValue;
  const res = await fetch(`${exact.url}?t=${Date.now()}`, {
    cache: 'no-store',
  });
  if (!res.ok) return fallbackValue;
  return await res.json();
}

async function writeJsonBlob(pathname, data) {
  await put(pathname, JSON.stringify(data, null, 2), {
    access: 'public',
    contentType: 'application/json; charset=utf-8',
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
  });
}

export async function getUsers() {
  const users = await readJsonBlob(USERS_PATH, []);
  return Array.isArray(users) ? users : [];
}

export async function saveUsers(users) {
  await writeJsonBlob(USERS_PATH, users);
}

export function checkBuiltInAdmin(email, password) {
  if (email.toLowerCase() !== ADMIN_EMAIL) return null;
  if (password !== ADMIN_PASSWORD) return null;
  return {
    id: 'admin-root',
    email: ADMIN_EMAIL,
    name: ADMIN_NAME,
    role: 'admin',
  };
}

export async function getArticles() {
  const articles = await readJsonBlob(ARTICLES_PATH, []);
  return Array.isArray(articles) ? articles : [];
}

export async function saveArticles(articles) {
  await writeJsonBlob(ARTICLES_PATH, articles);
}

export async function uploadCoverImage(dataUrl, articleId) {
  const match = /^data:(image\/(jpeg|jpg|png|webp));base64,(.+)$/i.exec(dataUrl || '');
  if (!match) {
    throw new Error('INVALID_IMAGE_FORMAT');
  }
  const contentType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  const ext = contentType === 'image/png' ? 'png' : contentType === 'image/webp' ? 'webp' : 'jpg';
  const buffer = Buffer.from(match[3], 'base64');
  if (buffer.length > 3.5 * 1024 * 1024) {
    throw new Error('IMAGE_TOO_LARGE');
  }
  const blob = await put(`covers/${articleId}.${ext}`, buffer, {
    access: 'public',
    contentType,
    addRandomSuffix: true,
  });
  return blob.url;
}

export function setCorsHeaders(res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
}
