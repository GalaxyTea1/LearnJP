import { useEffect, useState } from 'react';
import { Bell, BellOff, Loader2 } from 'lucide-react';
import { pushApi } from '../services/api';

// Turns the daily study reminder on or off for this browser. Hidden when the browser cannot
// receive push or the site has no reminder keys. No account is needed.
const HOUR_KEY = 'learnjp_reminder_hour_v1';
const HOURS = [7, 12, 18, 20, 21, 22];

const supported = () =>
  typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
// iPhone and iPad only deliver web push to a site added to the home screen.
const needsInstall = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) &&
  !window.matchMedia('(display-mode: standalone)').matches &&
  !(navigator as Navigator & { standalone?: boolean }).standalone;

const keyBytes = (key: string) =>
  Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
/** The local hour as a UTC hour, for the server's hourly send. */
export const utcHour = (localHour: number, offsetMinutes = new Date().getTimezoneOffset()) =>
  ((Math.floor((localHour * 60 + offsetMinutes) / 60) % 24) + 24) % 24;

export function ReminderCard() {
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [hour, setHour] = useState(() => Number(localStorage.getItem(HOUR_KEY)) || 20);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!supported()) return;
    let active = true;
    pushApi
      .key()
      .then(async res => {
        if (!active || !res.data?.publicKey) return;
        setPublicKey(res.data.publicKey);
        const registration = await navigator.serviceWorker.getRegistration();
        const current = await registration?.pushManager.getSubscription();
        if (active) setSubscription(current ?? null);
      })
      .catch(() => {
        /* Reminders are not set up on this site: show nothing. */
      });
    return () => {
      active = false;
    };
  }, []);

  if (!publicKey) return null;

  const turnOn = async (at = hour) => {
    setBusy(true);
    setMessage('');
    try {
      if ((await Notification.requestPermission()) !== 'granted') {
        setMessage('Trình duyệt đang chặn thông báo. Hãy cho phép thông báo cho LearnJP trong cài đặt trình duyệt.');
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      const current =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: keyBytes(publicKey),
        }));
      await pushApi.subscribe(current.endpoint, utcHour(at));
      localStorage.setItem(HOUR_KEY, String(at));
      setSubscription(current);
      setMessage(`Đã bật. LearnJP sẽ nhắc bạn lúc ${at}:00 mỗi ngày.`);
    } catch {
      setMessage('Chưa bật được nhắc học. Hãy thử lại sau.');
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
