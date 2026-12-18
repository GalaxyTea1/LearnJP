import { recordingType } from './practice';

/** Whether this browser can record from the microphone at all. */
export const canRecord = () =>
  typeof navigator !== 'undefined' &&
  !!navigator.mediaDevices?.getUserMedia &&
  typeof window !== 'undefined' &&
  typeof window.MediaRecorder !== 'undefined';

/** Why recording failed, in words for the learner. */
export function micError(error: unknown) {
  const name = error instanceof Error ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError')
    return 'Trình duyệt chưa cho dùng micro. Hãy cho phép micro cho trang này rồi thử lại.';
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'Không tìm thấy micro trên thiết bị này.';
  if (name === 'NotReadableError') return 'Micro đang bận vì một ứng dụng khác. Hãy đóng ứng dụng đó rồi thử lại.';
  return 'Không ghi âm được. Hãy thử lại.';
}

/**
 * Records the learner's voice one take at a time. The microphone stays open for the whole session
 * so the browser asks only once; close() releases it. Takes never leave the device.
 */
export function createRecorder() {
  let stream: MediaStream | null = null;
  let recorder: MediaRecorder | null = null;
  // Each take keeps its own pieces: a stopped take may still deliver data after the next one starts.
  const pieces = new WeakMap<MediaRecorder, Blob[]>();
  const open = async () =>
    (stream ??= await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    }));
  return {
    get recording() {
      return recorder?.state === 'recording';
    },
    async start() {
      const source = await open();
      if (recorder?.state === 'recording') return;
      const mimeType = recordingType(type => MediaRecorder.isTypeSupported(type));
      const next = new MediaRecorder(source, mimeType ? { mimeType } : undefined);
      const chunks: Blob[] = [];
      pieces.set(next, chunks);
      next.ondataavailable = event => {
        if (event.data.size) chunks.push(event.data);
      };
      next.start();
      recorder = next;
    },
    /** Ends the take; null when nothing was recorded. */
    stop(): Promise<Blob | null> {
      const current = recorder;
      if (!current || current.state === 'inactive') return Promise.resolve(null);
      return new Promise(resolve => {
        const chunks = pieces.get(current) ?? [];
        current.onstop = () =>
          resolve(chunks.length ? new Blob(chunks, { type: current.mimeType || chunks[0].type }) : null);
        current.stop();
      });
    },
    close() {
      if (recorder?.state === 'recording') recorder.stop();
      stream?.getTracks().forEach(track => track.stop());
      stream = null;
      recorder = null;
    },
  };
}
export type Recorder = ReturnType<typeof createRecorder>;
