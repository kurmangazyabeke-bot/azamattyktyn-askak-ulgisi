export type UserRole = 'user' | 'admin';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export type ArticleStatus = 'pending' | 'approved' | 'rejected';

export interface CommunityArticle {
  id: string;
  title: string;
  authorName: string;
  authorRole: string;
  summary: string;
  content: string;
  coverUrl: string;
  status: ArticleStatus;
  moderationNote: string;
  submittedByUserId: string;
  submittedByName: string;
  submittedByEmail: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface SubmitArticlePayload {
  title: string;
  authorName: string;
  authorRole: string;
  summary: string;
  content: string;
  coverDataUrl: string;
}
