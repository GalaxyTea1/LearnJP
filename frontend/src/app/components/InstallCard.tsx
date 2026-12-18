import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { install, installPrompt, isAppleMobile, isStandalone, onInstallChange } from '../services/installPrompt';

// Offers to add LearnJP to the home screen: the browser's own dialog where there is one (Android,
// desktop Chrome and Edge), short steps on iPhone and iPad. Not shown inside the installed app, nor
// for a month after "Để sau".
const DISMISS_KEY = 'learnjp_install_dismissed_v1';
const DISMISS_MS = 30 * 24 * 3600 * 1000;
const dismissed = () => {
  try {
    return Date.now() - Number(localStorage.getItem(DISMISS_KEY) || 0) < DISMISS_MS;
  } catch {
    return false;
  }
};

export function InstallCard() {
  const [canPrompt, setCanPrompt] = useState(() => !!installPrompt());
  const [hidden, setHidden] = useState(() => isStandalone() || dismissed());
  const [steps, setSteps] = useState(false);
  useEffect(() => onInstallChange(() => setCanPrompt(!!installPrompt())), []);

  const apple = isAppleMobile();
  if (hidden || (!canPrompt && !apple)) return null;

  const later = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* private mode: hide for this visit only */
    }
    setHidden(true);
  };

  return (
    <section
      className="w-full border border-border bg-card p-4 rounded-lg flex flex-col gap-3"
      aria-label="Cài LearnJP lên điện thoại"
    >
      <div className="flex items-start gap-3">
        <Download size={18} className="text-accent shrink-0 mt-0.5" />
        <div className="flex-1 flex flex-col gap-1">
          <h2 className="text-sm font-semibold">Cài LearnJP lên màn hình chính</h2>
          <p className="text-sm text-muted-foreground">
            Mở nhanh từ màn hình chính như một ứng dụng, toàn màn hình, và nhận nhắc học mỗi ngày.
          </p>
        </div>
        <button onClick={later} className="text-muted-foreground hover:text-foreground p-1 -m-1" aria-label="Để sau">
          <X size={16} />
        </button>
      </div>
      {steps ? (
        <ol className="text-sm flex flex-col gap-1 list-decimal pl-5">
          <li>
            Mở trang này bằng Safari, bấm nút Chia sẻ <Share size={14} className="inline align-[-2px]" />.
          </li>
          <li>Chọn "Thêm vào MH chính", rồi bấm "Thêm".</li>
        </ol>
      ) : (
        <div className="flex gap-2">
          <button
            onClick={() => (canPrompt ? void install().then(ok => ok && setHidden(true)) : setSteps(true))}
            className="btn-accent min-h-10 px-4 text-sm"
          >
            {canPrompt ? 'Cài ứng dụng' : 'Xem cách cài'}
          </button>
          <button onClick={later} className="min-h-10 px-3 text-sm text-muted-foreground hover:text-foreground">
            Để sau
          </button>
        </div>
      )}
    </section>
  );
}
