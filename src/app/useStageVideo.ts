'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// One YouTube player steered from our own buttons: it plays a stretch of the
// recording, reports how far along it is, and says when the stretch is over.

const YOUTUBE = 'https://www.youtube-nocookie.com';
/** How long a video may sit unstarted before we say the browser wants a tap on it. */
const REFUSED = 5000;
/** How long the player has to answer at all before the page offers YouTube instead. */
const SILENT = 9000;

type Stretch = { start: number; end: number };
export type StageStatus = 'idle' | 'getting' | 'on' | 'paused' | 'refused' | 'silent';

export function useStageVideo(id: string, onOver: () => void, onProgress: (share: number) => void) {
  const frame = useRef<HTMLIFrameElement>(null);
  // Asked for only on a press. A new `n` is a fresh player.
  const [boot, setBoot] = useState<{ n: number; start: number } | null>(null);
  const [status, setStatus] = useState<StageStatus>('idle');
  // True from a press until that act is really moving. Until then YouTube shows its own
  // cover picture, or the act before, so the page keeps the right still on top.
  const [covered, setCovered] = useState(false);
  const v = useRef({ stretch: null as Stretch | null, inside: false, answered: false, begun: false, state: null as unknown, since: 0 });
  const calls = useRef({ onOver, onProgress });
  useEffect(() => {
    calls.current = { onOver, onProgress };
  });

  const tell = useCallback((message: object) => {
    frame.current?.contentWindow?.postMessage(JSON.stringify({ id: 1, channel: 'widget', ...message }), YOUTUBE);
  }, []);
  const command = useCallback((func: string, ...args: unknown[]) => tell({ event: 'command', func, args }), [tell]);

  const play = useCallback(
    (stretch: Stretch) => {
      const now = v.current;
      now.stretch = stretch;
      now.inside = false;
      now.since = performance.now();
      calls.current.onProgress(0);
      setStatus('getting');
      setCovered(true);
      if (now.begun) {
        command('seekTo', stretch.start, true);
        command('playVideo');
      } else {
        // A player that has never played gets stuck on a jump, so it opens at the right second instead.
        Object.assign(now, { answered: false, state: null });
        setBoot((was) => ({ n: (was?.n ?? 0) + 1, start: stretch.start }));
      }
    },
    [command]
  );
  const pause = useCallback(() => command('pauseVideo'), [command]);
  const resume = useCallback(() => command('playVideo'), [command]);
  const close = useCallback(() => {
    Object.assign(v.current, { stretch: null, inside: false, answered: false, begun: false, state: null });
    setBoot(null);
    setStatus('idle');
  }, []);

  useEffect(() => {
    if (!boot) return;
    const now = v.current;

    function heardState(state: unknown) {
      if (state === now.state) return;
      now.state = state;
      now.since = performance.now();
      if (state === 1) {
        now.begun = true;
        setStatus('on');
      } else if (state === 3) setStatus('getting');
      else if (now.begun && (state === 0 || state === 2)) setStatus('paused');
    }

    function heardTime(at: number) {
      const s = now.stretch;
      if (!s) return;
      // Until the jump lands, the player still reports the act before.
      if (!now.inside && at >= s.start - 2 && at < s.end) now.inside = true;
      if (!now.inside) return;
      if (at > s.start + 0.3) setCovered(false);
      calls.current.onProgress(Math.min(1, Math.max(0, (at - s.start) / (s.end - s.start))));
      if (at >= s.end) {
        now.inside = false;
        calls.current.onOver();
      }
    }

    function hear(message: MessageEvent) {
      if (message.origin !== YOUTUBE || message.source !== frame.current?.contentWindow) return;
      let data: { event?: string; info?: unknown };
      try {
        data = JSON.parse(String(message.data));
      } catch {
        return;
      }
      if (!now.answered) {
        now.answered = true;
        command('addEventListener', 'onStateChange');
        command('playVideo');
      }
      // YouTube's own captions are its guess at the words, over the band. Off to begin with.
      if (!now.begun) command('unloadModule', 'captions');
      if (data.event === 'onStateChange') heardState(data.info);
      if (typeof data.info !== 'object' || data.info === null) return;
      const { currentTime, playerState } = data.info as Record<string, unknown>;
      if (playerState !== undefined) heardState(playerState);
      if (typeof currentTime === 'number') heardTime(currentTime);
    }

    const tick = setInterval(() => {
      const waited = performance.now() - now.since;
      if (!now.answered) {
        if (waited > SILENT) setStatus('silent');
        else tell({ event: 'listening' });
        return;
      }
      // Some browsers, phones above all, start a video only when it is tapped itself.
      if (!now.begun && waited > REFUSED && (now.state === -1 || now.state === 5 || now.state === 2 || now.state === null)) setStatus('refused');
    }, 400);
    window.addEventListener('message', hear);
    return () => {
      clearInterval(tick);
      window.removeEventListener('message', hear);
    };
  }, [boot, command, tell]);

  return {
    frame,
    frameKey: boot?.n,
    src: boot ? `${YOUTUBE}/embed/${id}?enablejsapi=1&playsinline=1&controls=0&rel=0&cc_load_policy=0&autoplay=1&start=${boot.start}` : null,
    status,
    covered,
    play,
    pause,
    resume,
    close,
  };
}
