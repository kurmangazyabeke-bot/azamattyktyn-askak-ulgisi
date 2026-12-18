import crypto from 'node:crypto';
import {
  ADMIN_EMAIL,
  checkBuiltInAdmin,
  createSessionToken,
  getAuthUserFromRequest,
  getUsers,
  hashPassword,
  saveUsers,
  setCorsHeaders,
  verifyPassword,
} from './_lib/store.js';

export default async function handler(req, res) {
  setCorsHeaders(res);

  try {
    if (req.method === 'GET') {
      const user = getAuthUserFromRequest(req);
      if (!user) {
        return res.status(401).json({ error: 'UNAUTHORIZED' });
      }
      return res.status(200).json({ user });
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const action = body.action;

    if (action === 'register') {
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (name.length < 2) {
        return res.status(400).json({ error: 'NAME_TOO_SHORT' });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'INVALID_EMAIL' });
      }
      if (password.length < 6) {
        return res.status(400).json({ error: 'PASSWORD_TOO_SHORT' });
      }
      if (email === ADMIN_EMAIL) {
        return res.status(409).json({ error: 'EMAIL_EXISTS' });
      }

      const users = await getUsers();
      if (users.some((u) => u.email.toLowerCase() === email)) {
        return res.status(409).json({ error: 'EMAIL_EXISTS' });
      }

      const { salt, hash } = hashPassword(password);
      const newUser = {
        id: `usr_${crypto.randomUUID().slice(0, 12)}`,
        email,
        name,
        role: 'user',
        salt,
        passwordHash: hash,
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);
      await saveUsers(users);

      const safeUser = {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
      };
      const token = createSessionToken(safeUser);
      return res.status(201).json({ token, user: safeUser });
    }

    if (action === 'login') {
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      const adminUser = checkBuiltInAdmin(email, password);
      if (adminUser) {
        const token = createSessionToken(adminUser);
        return res.status(200).json({ token, user: adminUser });
      }

      const users = await getUsers();
      const found = users.find((u) => u.email.toLowerCase() === email);
      if (!found || !verifyPassword(password, found.salt, found.passwordHash)) {
        return res.status(401).json({ error: 'INVALID_CREDENTIALS' });
      }

      const safeUser = {
        id: found.id,
        email: found.email,
        name: found.name,
        role: found.role || 'user',
      };
      const token = createSessionToken(safeUser);
      return res.status(200).json({ token, user: safeUser });
    }

    return res.status(400).json({ error: 'INVALID_ACTION' });
  } catch (err) {
    console.error('Auth API error:', err);
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
}
