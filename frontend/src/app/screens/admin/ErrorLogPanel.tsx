import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Loader2, RefreshCw, RotateCcw } from 'lucide-react';
import { adminApi } from '../../services/api';
import type { ErrorLog, ErrorLogPage, ErrorLogSource, ErrorLogStatus } from './types';

const statuses: { value: ErrorLogStatus; label: string }[] = [
  { value: 'open', label: 'Chưa xử lý' },
  { value: 'resolved', label: 'Đã xử lý' },
  { value: 'all', label: 'Tất cả' },
];
const sources: Record<ErrorLogSource, string> = { worker: 'Máy chủ', browser: 'Trình duyệt', cron: 'Tác vụ định kỳ' };
const time = (iso: string) => new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'medium' });

export function ErrorLogPanel() {
  const [status, setStatus] = useState<ErrorLogStatus>('open');
  const [source, setSource] = useState<ErrorLogSource | ''>('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ErrorLogPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [failure, setFailure] = useState<string | null>(null);
  const [saving, setSaving] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const reload = useCallback(() => setAttempt(n => n + 1), []);

  useEffect(() => {
    // A slow answer for the previous filter must not replace the current one.
    let current = true;
    setLoading(true);
    setFailure(null);
    adminApi
      .getErrors({ status, source, page })
      .then(res => {
        if (!current) return;
        // The last item of a page may just have been resolved: step back rather than show an empty page.
        if (!res.data.errors.length && page > 1) setPage(page - 1);
        else setData(res.data);
      })
      .catch(err => current && setFailure(err.message || 'Không tải được nhật ký lỗi.'))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [status, source, page, attempt]);

  const resolve = async (log: ErrorLog) => {
    setSaving(log.id);
    try {
      await adminApi.resolveError(log.id, !log.resolvedAt);
      reload();
    } catch (err: any) {
      setFailure(err.message || 'Không lưu được thay đổi.');
    } finally {
      setSaving(null);
    }
  };

  const pagination = data?.pagination;
  return (
    <section className="flex flex-col gap-4" aria-label="Nhật ký lỗi">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-xl border border-border bg-card p-1" role="group" aria-label="Trạng thái">
          {statuses.map(option => (
            <button
              key={option.value}
              onClick={() => {
                setStatus(option.value);
                setPage(1);
              }}
              aria-pressed={status === option.value}
              className={`min-h-9 px-3 rounded-lg text-sm ${status === option.value ? 'bg-accent text-accent-foreground font-semibold' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <select
          aria-label="Nguồn lỗi"
          value={source}
          onChange={e => {
            setSource(e.target.value as ErrorLogSource | '');
            setPage(1);
          }}
          className="min-h-11 border border-border rounded-xl px-3 bg-card text-sm"
        >
          <option value="">Mọi nguồn</option>
          {Object.entries(sources).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button
          onClick={reload}
          disabled={loading}
          className="min-h-11 px-3 flex items-center gap-2 text-sm text-accent font-semibold"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Tải lại
        </button>
        {pagination && <span className="text-sm text-muted-foreground sm:ml-auto">{pagination.total} lỗi</span>}
      </div>

      {failure && (
        <p role="alert" className="rounded-xl border border-destructive/40 p-4 text-sm text-destructive">
          {failure}
        </p>
      )}

      {!data ? (
        loading && (
          <p className="flex items-center gap-2 py-10 justify-center text-muted-foreground">
            <Loader2 size={20} className="animate-spin" /> Đang tải nhật ký…
          </p>
        )
      ) : data.errors.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
          {status === 'open' ? 'Không có lỗi nào đang chờ xử lý.' : 'Không có lỗi nào khớp bộ lọc.'}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.errors.map(log => (
            <li key={log.id} className="rounded-2xl border border-border bg-card p-4 flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <p className="font-semibold break-words">{log.message}</p>
                  <p className="text-sm text-muted-foreground break-words">
                    {sources[log.source]} ·{' '}
                    <code>
                      {log.method} {log.route}
                    </code>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <strong className="text-foreground">{log.occurrences} lần</strong> · gần nhất {time(log.lastSeenAt)}
                    {log.occurrences > 1 && <> · lần đầu {time(log.firstSeenAt)}</>}
                  </p>
                </div>
                <button
                  onClick={() => resolve(log)}
                  disabled={saving !== null}
                  className="btn-outline px-4 text-sm shrink-0 self-start disabled:opacity-50"
                >
                  {log.resolvedAt ? <RotateCcw size={16} /> : <CheckCircle2 size={16} />}
                  {log.resolvedAt ? 'Mở lại' : 'Đánh dấu đã xử lý'}
                </button>
              </div>
              <details className="text-sm">
                <summary className="cursor-pointer text-accent font-semibold py-1">Chi tiết kỹ thuật</summary>
                <div className="flex flex-col gap-2 pt-2">
                  {log.stack && (
                    <pre className="rounded-xl bg-muted p-3 text-xs overflow-x-auto whitespace-pre">{log.stack}</pre>
                  )}
                  {[
                    ['Mã request', log.requestId],
                    ['Bản deploy', log.deployment],
                    ['Trình duyệt', log.userAgent],
                  ].map(
                    ([label, value]) =>
                      value && (
                        <p key={label} className="text-xs text-muted-foreground break-all">
                          {label}: <code className="text-foreground">{value}</code>
                        </p>
                      ),
                  )}
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <button
            onClick={() => setPage(page - 1)}
            disabled={loading || page <= 1}
            className="btn-outline px-4 disabled:opacity-50"
          >
            Trước
          </button>
          <span>
            Trang {pagination.page}/{pagination.totalPages}
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={loading || page >= pagination.totalPages}
            className="btn-outline px-4 disabled:opacity-50"
          >
            Sau
          </button>
        </div>
      )}
    </section>
  );
}
