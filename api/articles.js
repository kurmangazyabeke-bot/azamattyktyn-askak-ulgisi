import crypto from 'node:crypto';
import {
  getArticles,
  getAuthUserFromRequest,
  saveArticles,
  setCorsHeaders,
  uploadCoverImage,
} from './_lib/store.js';

export default async function handler(req, res) {
  setCorsHeaders(res);

  try {
    if (req.method === 'GET') {
      const scope = String(req.query?.scope || 'public');
      const articles = await getArticles();

      if (scope === 'public') {
        const approved = articles
          .filter((a) => a.status === 'approved')
          .sort(
            (a, b) =>
              new Date(b.publishedAt || b.createdAt).getTime() -
              new Date(a.publishedAt || a.createdAt).getTime()
          );
        return res.status(200).json({ articles: approved });
      }

      const user = getAuthUserFromRequest(req);
      if (!user) {
        return res.status(401).json({ error: 'UNAUTHORIZED' });
      }

      if (scope === 'mine') {
        const mine = articles
          .filter((a) => a.submittedByUserId === user.id)
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        return res.status(200).json({ articles: mine });
      }

      if (scope === 'admin') {
        if (user.role !== 'admin') {
          return res.status(403).json({ error: 'FORBIDDEN' });
        }
        const all = [...articles].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        return res.status(200).json({ articles: all });
      }

      return res.status(400).json({ error: 'INVALID_SCOPE' });
    }

    if (req.method === 'POST') {
      const user = getAuthUserFromRequest(req);
      if (!user) {
        return res.status(401).json({ error: 'UNAUTHORIZED' });
      }

      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const title = String(body.title || '').trim();
      const authorName = String(body.authorName || user.name || '').trim();
      const authorRole = String(body.authorRole || '').trim();
      const summary = String(body.summary || '').trim();
      const content = String(body.content || '').trim();
      const coverDataUrl = String(body.coverDataUrl || '').trim();

      if (title.length < 3) {
        return res.status(400).json({ error: 'TITLE_TOO_SHORT' });
      }
      if (authorName.length < 2) {
        return res.status(400).json({ error: 'AUTHOR_REQUIRED' });
      }
      if (summary.length < 10) {
        return res.status(400).json({ error: 'SUMMARY_TOO_SHORT' });
      }
      if (content.length < 30) {
        return res.status(400).json({ error: 'CONTENT_TOO_SHORT' });
      }

      const id = `art_${crypto.randomUUID().slice(0, 12)}`;
      let coverUrl = '';
      if (coverDataUrl) {
        coverUrl = await uploadCoverImage(coverDataUrl, id);
      }

      const now = new Date().toISOString();
      const newArticle = {
        id,
        title,
        authorName,
        authorRole,
        summary,
        content,
        coverUrl,
        status: 'pending',
        moderationNote: '',
        submittedByUserId: user.id,
        submittedByName: user.name,
        submittedByEmail: user.email,
        createdAt: now,
        updatedAt: now,
        publishedAt: null,
      };

      const articles = await getArticles();
      articles.unshift(newArticle);
      await saveArticles(articles);

      return res.status(201).json({ article: newArticle });
    }

    if (req.method === 'PATCH') {
      const user = getAuthUserFromRequest(req);
      if (!user) {
        return res.status(401).json({ error: 'UNAUTHORIZED' });
      }
      if (user.role !== 'admin') {
        return res.status(403).json({ error: 'FORBIDDEN' });
      }

      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const id = String(body.id || '').trim();
      const status = String(body.status || '').trim();
      const moderationNote = String(body.moderationNote || '').trim();

      if (!id || !['pending', 'approved', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'INVALID_PAYLOAD' });
      }

      const articles = await getArticles();
      const idx = articles.findIndex((a) => a.id === id);
      if (idx === -1) {
        return res.status(404).json({ error: 'NOT_FOUND' });
      }

      const now = new Date().toISOString();
      articles[idx] = {
        ...articles[idx],
        status,
        moderationNote,
        updatedAt: now,
        publishedAt:
          status === 'approved'
            ? articles[idx].publishedAt || now
            : articles[idx].publishedAt,
      };

      await saveArticles(articles);
      return res.status(200).json({ article: articles[idx] });
    }

    if (req.method === 'DELETE') {
      const user = getAuthUserFromRequest(req);
      if (!user) {
        return res.status(401).json({ error: 'UNAUTHORIZED' });
      }

      const id = String(req.query?.id || '').trim();
      if (!id) {
        return res.status(400).json({ error: 'ID_REQUIRED' });
      }

      const articles = await getArticles();
      const target = articles.find((a) => a.id === id);
      if (!target) {
        return res.status(404).json({ error: 'NOT_FOUND' });
      }

      const isOwner = target.submittedByUserId === user.id;
      if (user.role !== 'admin' && !isOwner) {
        return res.status(403).json({ error: 'FORBIDDEN' });
      }

      const next = articles.filter((a) => a.id !== id);
      await saveArticles(next);
      return res.status(200).json({ deleted: true, id });
    }

    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  } catch (err) {
    console.error('Articles API error:', err);
    if (err?.message === 'INVALID_IMAGE_FORMAT') {
      return res.status(400).json({ error: 'INVALID_IMAGE_FORMAT' });
    }
    if (err?.message === 'IMAGE_TOO_LARGE') {
      return res.status(400).json({ error: 'IMAGE_TOO_LARGE' });
    }
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
}
