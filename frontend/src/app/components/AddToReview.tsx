import { useEffect, useState } from 'react';
import { Check, Layers, Loader2 } from 'lucide-react';
import { reviewApi, type ReviewItemType } from '../services/api';
import { useAuth } from './auth/AuthProvider';
import { navigateUrl } from '../services/navigation';

// Puts the word or kanji of a reference page into the learner's daily review. A guest is asked to sign
// in first; the pick is remembered for ten minutes, so it is added once they are back on this page.
const PENDING_KEY = 'learnjp_review_add_pending_v1';
const PENDING_MS = 10 * 60 * 1000;
const pendingFor = (itemType: ReviewItemType, itemId: number) => {
  try {
    const p = JSON.parse(localStorage.getItem(PENDING_KEY) || 'null');
    return !!p && p.itemType === itemType && p.itemId === itemId && Date.now() - p.at < PENDING_MS;
  } catch {
    return false;
  }
};
const setPending = (value: { itemType: ReviewItemType; itemId: number } | null) => {
  try {
    if (value) localStorage.setItem(PENDING_KEY, JSON.stringify({ ...value, at: Date.now() }));
    else localStorage.removeItem(PENDING_KEY);
  } catch {
    /* Private mode: the guest presses the button again after signing in. */
  }
};

export function AddToReview({ itemType, itemId }: { itemType: ReviewItemType; itemId: number }) {
  const { user, checking, openLogin } = useAuth();
  const [state, setState] = useState<'unknown' | 'out' | 'adding' | 'in' | 'added' | 'failed'>('unknown');

  const add = async () => {
    setState('adding');
    try {
      await reviewApi.add(itemType, itemId);
      setPending(null);
      setState('added');
    } catch {
      setState('failed');
    }
  };

  useEffect(() => {
    if (checking) return;
    if (!user) {
      setState('out');
      return;
    }
    let active = true;
    setState('unknown');
    if (pendingFor(itemType, itemId)) {
      void add();
      return;
    }
    reviewApi.item(itemType, itemId).then(
      res => active && setState(res.data?.tracked ? 'in' : 'out'),
      () => active && setState('out'),
    );
    return () => {
      active = false;
    };
  }, [user?.id, checking, itemType, itemId]);

  if (state === 'unknown') return <div className="min-h-11" />;
  if (state === 'in' || state === 'added')
    return (
      <p className="min-h-11 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm" role="status">
        <span className="flex items-center gap-1.5 text-green-700">
          <Check size={16} /> {state === 'added' ? 'Đã thêm vào ôn tập hôm nay.' : 'Đã có trong thẻ ôn tập của bạn.'}
        </span>
        <button onClick={() => navigateUrl('/review')} className="link-underline text-accent font-medium">
          Mở ôn tập
        </button>
      </p>
    );
  return (
    <div className="flex flex-col gap-1">
      <button
        onClick={() => {
          if (user) void add();
          else {
            setPending({ itemType, itemId });
            openLogin();
          }
        }}
        disabled={state === 'adding'}
        className="btn-outline self-start min-h-11 px-4 text-sm"
      >
        {state === 'adding' ? <Loader2 size={15} className="animate-spin" /> : <Layers size={15} />} Thêm vào ôn tập
      </button>
      <p className="text-xs text-muted-foreground">
        {state === 'failed'
          ? 'Chưa thêm được. Hãy thử lại.'
          : user
            ? 'Thẻ sẽ xuất hiện trong phần Ôn tập hôm nay, rồi lặp lại theo lịch ghi nhớ.'
            : 'Đăng nhập miễn phí để ôn lại mỗi ngày theo lịch ghi nhớ.'}
      </p>
    </div>
  );
}
