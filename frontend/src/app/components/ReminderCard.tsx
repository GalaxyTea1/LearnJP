import { useEffect, useState } from 'react';
import { Bell, BellOff, Loader2, X } from 'lucide-react';
import { pushApi } from '../services/api';

// Turns the daily study reminder on or off for this browser. Hidden when the browser cannot
// receive push or the site has no reminder keys. No account is needed.
const HOUR_KEY = 'learnjp_reminder_hour_v1';
const HOURS = [7, 12, 18, 20, 21, 22];
// "Để sau" on an invitation hides every invitation for two weeks; the review page card always shows.
const DISMISS_KEY = 'learnjp_reminder_invite_dismissed_v1';
const DISMISS_MS = 14 * 24 * 3600 * 1000;
const dismissedRecently = () => {
  try {
    return Date.now() - Number(localStorage.getItem(DISMISS_KEY) || 0) < DISMISS_MS;
  } catch {
    return false;
  }
};
// One key request per page load, shared by every card on screen.
let keyRequest: Promise<string | null> | undefined;
const loadKey = () =>
  (keyRequest ??= pushApi.key().then(
    res => res.data?.publicKey ?? null,
    () => {
      keyRequest = undefined;
      return null;
    },
  ));

const supported = () =>
  typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
// iPhone and iPad only deliver web push to a site added to the home screen.
const needsInstall = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) &&
  !window.matchMedia('(display-mode: standalone)').matches &&
  !(navigator as Navigator & { standalone?: boolean }).standalone;

const keyBytes = (key: string) =>
  Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
// Subscribing can hang (a browser that cannot reach its push service): give up rather than spin.
const within = <T,>(promise: Promise<T>, ms = 20000) =>
  Promise.race([promise, new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);
/** The local hour as a UTC hour, for the server's hourly send. */
export const utcHour = (localHour: number, offsetMinutes = new Date().getTimezoneOffset()) =>
  ((Math.floor((localHour * 60 + offsetMinutes) / 60) % 24) + 24) % 24;

/**
 * Without `invite`: the settings card of the review page. With it: an offer shown at a good moment
 * (a passed quiz, a finished mock test, the home page of a returning learner). An offer only shows to
 * a browser that can turn reminders on and has not yet, was not refused, and was not put off lately.
 */
export function ReminderCard({ invite }: { invite?: { title: string; text: string } } = {}) {
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [offer, setOffer] = useState(false);
  const [hour, setHour] = useState(() => Number(localStorage.getItem(HOUR_KEY)) || 20);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!supported()) return;
    if (invite && (Notification.permission === 'denied' || needsInstall() || dismissedRecently())) return;
    let active = true;
    loadKey()
      .then(async key => {
        if (!active || !key) return;
        const registration = await navigator.serviceWorker.getRegistration();
        const current = (await registration?.pushManager.getSubscription()) ?? null;
        if (!active) return;
        setSubscription(current);
        setPublicKey(key);
        setOffer(!current);
      })
      .catch(() => {
        /* Reminders are not set up on this site: show nothing. */
      });
    return () => {
      active = false;
    };
  }, []);

  if (!publicKey || (invite && !offer)) return null;

  const turnOn = async (at = hour) => {
    setBusy(true);
    setMessage('');
    try {
      if ((await Notification.requestPermission()) !== 'granted') {
        setMessage('Trình duyệt đang chặn thông báo. Hãy cho phép thông báo cho LearnJP trong cài đặt trình duyệt.');
        return;
      }
      const registration = await within(navigator.serviceWorker.ready);
      const current =
        (await registration.pushManager.getSubscription()) ??
        (await within(
          registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: keyBytes(publicKey),
          }),
        ));
      await pushApi.subscribe(current.endpoint, utcHour(at));
      localStorage.setItem(HOUR_KEY, String(at));
      setSubscription(current);
      setMessage(`Đã bật. LearnJP sẽ nhắc bạn lúc ${at}:00 mỗi ngày.`);
    } catch {
      setMessage('Chưa bật được nhắc học: trình duyệt không kết nối được dịch vụ thông báo. Hãy thử lại sau.');
    } finally {
      setBusy(false);
    }
  };
  const turnOff = async () => {
    if (!subscription) return;
    setBusy(true);
    setMessage('');
    try {
      await pushApi.unsubscribe(subscription.endpoint).catch(() => undefined);
      await subscription.unsubscribe();
      setSubscription(null);
      setMessage('Đã tắt nhắc học.');
    } finally {
      setBusy(false);
    }
  };

  if (invite)
    return (
      <section
        className="w-full border border-accent/30 bg-accent/5 p-4 rounded-lg flex flex-col gap-3 text-left"
        aria-label="Nhắc học mỗi ngày"
      >
        <div className="flex items-start gap-3">
          <Bell size={18} className="text-accent shrink-0 mt-0.5" />
          <div className="flex-1 flex flex-col gap-1">
            <h2 className="text-sm font-semibold">{invite.title}</h2>
            <p className="text-sm text-muted-foreground">{invite.text}</p>
          </div>
          {!subscription && (
            <button
              onClick={() => {
                try {
                  localStorage.setItem(DISMISS_KEY, String(Date.now()));
                } catch {
                  /* Private mode: it just shows again next time. */
                }
                setOffer(false);
              }}
              className="w-9 h-9 -mt-1 -mr-1 flex items-center justify-center text-muted-foreground hover:text-foreground shrink-0"
              aria-label="Để sau"
              title="Để sau"
            >
              <X size={16} />
            </button>
          )}
        </div>
        {!subscription && (
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              Nhắc lúc
              <select
                value={hour}
                disabled={busy}
                onChange={e => setHour(Number(e.target.value))}
                className="border border-border bg-background min-h-11 px-2"
              >
                {HOURS.map(h => (
                  <option key={h} value={h}>
                    {h}:00
                  </option>
                ))}
              </select>
            </label>
            <button onClick={() => turnOn()} disabled={busy} className="btn-accent min-h-11 px-4 text-sm">
              {busy ? <Loader2 size={15} className="animate-spin" /> : <Bell size={15} />} Bật nhắc học
            </button>
          </div>
        )}
        {message && (
          <p className="text-sm" role="status">
            {message}
          </p>
        )}
      </section>
    );

  return (
    <section className="border border-border bg-card p-5 rounded-lg flex flex-col gap-3" aria-label="Nhắc học mỗi ngày">
      <div className="flex items-start gap-3">
        <Bell size={18} className="text-accent shrink-0 mt-0.5" />
        <div className="flex flex-col gap-1">
          <h2 className="text-sm font-semibold">Nhắc học mỗi ngày</h2>
          <p className="text-sm text-muted-foreground">
            {subscription
              ? `Đang bật: LearnJP nhắc bạn lúc ${hour}:00 mỗi ngày trên thiết bị này.`
              : 'Nhận một thông báo mỗi ngày vào giờ bạn chọn để giữ thói quen học. Không cần tài khoản.'}
          </p>
        </div>
      </div>
      {needsInstall() && !subscription ? (
        <p className="text-sm text-muted-foreground">
          Trên iPhone và iPad, hãy thêm LearnJP vào Màn hình chính (nút Chia sẻ → Thêm vào MH chính) rồi mở từ đó để bật
          nhắc học.
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm">
            Giờ nhắc
            <select
              value={hour}
              disabled={busy}
              onChange={e => {
                const next = Number(e.target.value);
                setHour(next);
                if (subscription) void turnOn(next);
              }}
              className="border border-border bg-background min-h-11 px-2"
            >
              {HOURS.map(h => (
                <option key={h} value={h}>
                  {h}:00
                </option>
              ))}
            </select>
          </label>
          {subscription ? (
            <button onClick={turnOff} disabled={busy} className="btn-outline min-h-11 px-4 text-sm">
              {busy ? <Loader2 size={15} className="animate-spin" /> : <BellOff size={15} />} Tắt nhắc học
            </button>
          ) : (
            <button onClick={() => turnOn()} disabled={busy} className="btn-accent min-h-11 px-4 text-sm">
              {busy ? <Loader2 size={15} className="animate-spin" /> : <Bell size={15} />} Bật nhắc học
            </button>
          )}
        </div>
      )}
      {message && (
        <p className="text-sm" role="status">
          {message}
        </p>
      )}
    </section>
  );
}
