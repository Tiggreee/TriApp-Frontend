import { useCallback, useEffect, useRef, useState } from 'react';

// One preview at a time: starting a new song stops the previous one.
export function usePreviewPlayer() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(
    () => () => {
      audio.current?.pause();
    },
    [],
  );

  const toggle = useCallback(
    (id: number, url: string) => {
      setProgress(0);
      if (audio.current && playingId === id) {
        audio.current.pause();
        setPlayingId(null);
        return;
      }
      audio.current?.pause();
      const next = new Audio(url);
      next.ontimeupdate = () => {
        if (next.duration) setProgress((next.currentTime / next.duration) * 100);
      };
      next.onended = () => setPlayingId((current) => (current === id ? null : current));
      next.onerror = () => setPlayingId(null);
      audio.current = next;
      setPlayingId(id);
      next.play().catch(() => setPlayingId(null));
    },
    [playingId],
  );

  return { playingId, progress, toggle };
}
