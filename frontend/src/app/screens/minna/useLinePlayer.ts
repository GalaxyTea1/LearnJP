import { useEffect, useRef, useState } from 'react';
import { createDialoguePlayer } from '../study/dialoguePlayer';

/** Speaks Japanese lines one after another with the device voice and reports the line being read. */
export function useLinePlayer() {
  const player = useRef<ReturnType<typeof createDialoguePlayer> | null>(null);
  const session = useRef(0);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');

  const stop = () => {
    session.current++;
    player.current?.stop();
    setPlaying(false);
    setActiveLine(null);
  };

  useEffect(() => {
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', stop);
    return () => {
      session.current++;
      player.current?.stop();
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('pagehide', stop);
    };
  }, []);

  /** offset: index of the first line, so a single line still highlights itself. */
  const play = async (texts: string[], offset = 0) => {
    stop();
    setError('');
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      setError('Trình duyệt này chưa hỗ trợ giọng đọc. Bạn vẫn có thể đọc lời thoại.');
      return false;
    }
    player.current ??= createDialoguePlayer(window.speechSynthesis, text => new SpeechSynthesisUtterance(text));
    const mine = ++session.current;
    setPlaying(true);
    try {
      return await player.current.play(texts, index => {
        if (mine === session.current) setActiveLine(offset + index);
      });
    } catch (err) {
      if (mine === session.current) setError(err instanceof Error ? err.message : 'Không phát được giọng đọc.');
      return false;
    } finally {
      if (mine === session.current) {
        setPlaying(false);
        setActiveLine(null);
      }
    }
  };

  return { play, stop, playing, activeLine, error };
}
