/**
 * Resolves a public asset path (e.g. "/images/cover/front.jpg" or "/book.pdf")
 * safely against Vite's BASE_URL so it works both at "/" (localhost) and
 * at subpath deployments like GitHub Pages ("/azamattyktyn-askak-ulgisi/").
 */
export function assetUrl(path: string): string {
  if (!path) return path;
  if (/^https?:\/\//i.test(path) || path.startsWith('data:')) return path;
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}
