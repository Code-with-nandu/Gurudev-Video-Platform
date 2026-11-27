const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();

export function getApiBaseUrl(): string {
  if (configuredApiUrl) return configuredApiUrl.replace(/\/+$/, '');
  if (process.env.NODE_ENV === 'development') return 'http://localhost:3001';

  throw new Error('NEXT_PUBLIC_API_URL must be configured for this deployment.');
}

export function apiUrl(path: string): string {
  return `${getApiBaseUrl()}/${path.replace(/^\/+/, '')}`;
}

export function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const headers = new Headers(options.headers);
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  if (
    options.body &&
    !(typeof FormData !== 'undefined' && options.body instanceof FormData) &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json');
  }

  return fetch(apiUrl(path), {
    ...options,
    headers,
    credentials: 'include',
  });
}
