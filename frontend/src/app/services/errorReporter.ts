// Tells the server about errors in the learner's browser, where nobody would otherwise see them.
// Three sources: an uncaught error, a rejected promise nobody handled, and a screen that crashed
// (ErrorBoundary). Reporting must never cause a problem itself: it is fire-and-forget and limited.

export interface ErrorReport {
  message: string;
  stack?: string;
  path: string;
}

const MAX_REPORTS = 5; // per page load

// Not our bugs: the connection dropped, a request was cancelled, or a harmless browser notice.
const ignored = /^(Failed to fetch|Load failed|NetworkError\b.*|Script error\.?|ResizeObserver loop.*)$/i;

/** What to send for this error, or null when it says nothing about a bug in the app. */
export function reportFor(error: unknown, path: string): ErrorReport | null {
  const { name, message, stack, status } = (
    error && typeof error === 'object' ? error : { message: String(error) }
  ) as { name?: string; message?: string; stack?: string; status?: number };
  // API errors carry a status: the server has already logged its own failures.
  if (typeof status === 'number' || name === 'AbortError' || name === 'TimeoutError') return null;
  const text = String(message || 'Unknown error');
  // Browser extensions run in the page too; their files are not ours.
  if (ignored.test(text) || /(chrome|moz|safari-web)-extension:\/\//.test(stack ?? '')) return null;
  return {
    message: (name && name !== 'Error' ? `${name}: ${text}` : text).slice(0, 500),
    // The server refuses bodies over 8 KB; the first lines of a stack are the useful ones.
    ...(stack ? { stack: stack.slice(0, 3000) } : {}),
    path,
  };
}

export function createReporter(send: (report: ErrorReport) => Promise<unknown>) {
  const sent = new Set<string>();
  return (error: unknown, path: string) => {
    const report = reportFor(error, path);
    if (!report || sent.has(report.message) || sent.size >= MAX_REPORTS) return;
    sent.add(report.message);
    // A failed report is dropped: reporting the failure could loop.
    send(report).catch(() => {});
  };
}

const report = createReporter(async body =>
  fetch(`${(import.meta.env.VITE_API_URL || '').replace(/\/$/, '')}/api/v1/client-errors`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'SumaryJP' },
    body: JSON.stringify(body),
    // No cookie or token: the log does not need to know who it was.
    credentials: 'omit',
    // Lets the request finish when the learner reloads or leaves right after the error.
    keepalive: true,
  }),
);

/** Production builds only; in development the console already shows everything. The query is left out. */
export function reportError(error: unknown) {
  if (import.meta.env.PROD) report(error, window.location.pathname);
}

export function installErrorReporter() {
  window.addEventListener('error', event => reportError(event.error ?? event.message));
  window.addEventListener('unhandledrejection', event => reportError(event.reason));
}
