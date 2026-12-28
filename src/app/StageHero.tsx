'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { ActClip } from '@/content/act-clips';
import { useStageVideo } from './useStageVideo';
import s from './stage-hero.module.css';

// THE FIRST SCREEN AFTER THE FESTIVAL. The day is over, so the page opens on the
// day itself: the bill on one side, the stage on the other. One press runs the
// seven acts in the order they played; pressing a name plays that act; the full
// day is one button away. Nothing with sound starts without a press.

/** null: nothing pressed yet. A number: that act. 'full': the whole recording. */
type Showing = number | 'full' | null;

type Props = {
  acts: readonly ActClip[];
  /** The YouTube recording the acts' seconds belong to. */
  recording: string;
  full: { src: string; fromZero?: string; title: string; length: string };
  day: string;
  place: string;
};

export function StageHero({ acts, recording, full, day, place }: Props) {
  const [showing, setShowing] = useState<Showing>(null);
  const [fromZero, setFromZero] = useState(false);
  /** Which act's picture is up before anyone presses play. */
  const [peek, setPeek] = useState(0);
  const [moving, setMoving] = useState(false);
  /** The act has run its half minute, so a press starts it over. */
  const over = useRef(false);
  const fill = useRef<HTMLSpanElement>(null);

  const { frame, frameKey, src, status, covered, play: playStretch, pause, resume, close } = useStageVideo(
    recording,
    () => {
      if (typeof showing !== 'number') return;
      if (showing < acts.length - 1) return play(showing + 1);
      over.current = true;
      pause();
    },
    (share) => {
      if (fill.current) fill.current.style.transform = `scaleX(${share})`;
    }
  );
  const playing = status === 'on' || status === 'getting';

  // Before a press the seven acts pass by as pictures, each with its name lit on the
  // bill. Never for reduced motion, Save-Data or a slow line.
  useEffect(() => {
    if (showing !== null) return;
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || net?.saveData || /2g/.test(net?.effectiveType ?? '')) return;
    const id = window.setInterval(() => {
      setMoving(true);
      setPeek((was) => (was + 1) % acts.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [showing, acts.length]);

  function play(i: number) {
    over.current = false;
    setShowing(i);
    playStretch(acts[i]);
  }

  function press(i: number) {
    if (showing !== i || over.current || status === 'refused' || status === 'silent') play(i);
    else if (playing) pause();
    else resume();
  }

  function wholeDay() {
    close();
    setFromZero(false);
    setShowing('full');
  }

  const act = typeof showing === 'number' ? acts[showing] : null;

  return (
    <section className={s.hero} id="hero" aria-label="Watch ZAOstock 2026">
      <div className={s.inner}>
        <div className={s.intro}>
          <h1 className={s.title}>
            ZAOstock <em>2026</em>
          </h1>
          <p className={s.what}>
            A free music festival on a closed-off street in {place}. {acts.length} acts played on {day}. Missed it? Watch it here.
          </p>
        </div>

        <div className={s.stageCol}>
          <div className={s.stage}>
            {showing === 'full' ? (
              <iframe
                className={s.fill}
                key={String(fromZero)}
                src={fromZero && full.fromZero ? full.fromZero : full.src}
                title={full.title}
                allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : null}
            {/* One player for every act: once it has been allowed to play, it stays allowed. */}
            {act && src ? (
              <iframe
                ref={frame}
                key={frameKey}
                className={s.fill}
                src={src}
                title={`${act.name} at ZAOstock 2026`}
                allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : null}
            {/* The acts' pictures: passing by before a press, then over the player until the
                act really moves. All loaded once wanted, so a change never shows a gap. Taps
                go through them to the video. */}
            {showing === 'full'
              ? null
              : acts.map((c, i) => {
                  if (i > 0 && !moving && !act) return null;
                  const on = act ? covered && status !== 'silent' && i === showing : i === peek;
                  return (
                    <Image
                      key={c.slug}
                      className={`${s.fill} ${s.still} ${act ? s.stillNow : ''} ${on ? s.stillOn : ''}`}
                      src={c.still}
                      alt=""
                      fill
                      sizes="(max-width: 959px) 100vw, 62vw"
                      priority={i === 0}
                      loading={i === 0 ? undefined : 'eager'}
                    />
                  );
                })}
            {act && status === 'refused' ? (
              <span className={s.tap} aria-hidden="true">
                <span className={s.disc}>
                  <svg viewBox="0 0 24 24"><path d="M8 4.8v14.4L19.5 12z" /></svg>
                </span>
              </span>
            ) : null}
            {showing === null ? (
              <button type="button" className={s.press} onClick={() => play(0)}>
                <span className={s.disc} aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M8 4.8v14.4L19.5 12z" /></svg>
                </span>
                <span className={s.pressText}>Play all {acts.length} acts</span>
              </button>
            ) : null}
          </div>
          <div className={s.under}>
            <p className={s.now} aria-live="polite">
              {act && status === 'silent' ? (
                <>
                  The video did not load here.{' '}
                  <a className={s.text} href={`https://www.youtube.com/watch?v=${recording}&t=${act.start}s`} target="_blank" rel="noopener noreferrer">
                    Watch {act.name} on YouTube
                  </a>
                </>
              ) : act && status === 'refused' ? (
                <>
                  <b>{act.name}</b> Tap the video to start it.
                </>
              ) : showing === 'full' ? (
                <>
                  <b>The full day, {full.length}</b>{' '}
                  {full.fromZero ? (
                    <button type="button" className={s.text} onClick={() => setFromZero(!fromZero)}>
                      {fromZero ? 'Go to the first act' : 'From the very beginning'}
                    </button>
                  ) : null}
                </>
              ) : act ? (
                <>
                  <b>{act.name}</b> {act.note ?? (status === 'getting' ? 'Loading the video' : act.genre)}
                </>
              ) : (
                'Half a minute of every act, back to back.'
              )}
            </p>
            {showing === 'full' ? (
              <button type="button" className={s.full} onClick={() => setShowing(null)}>
                Back to the acts
              </button>
            ) : (
              <button type="button" className={s.full} onClick={wholeDay}>
                Watch the full day
              </button>
            )}
          </div>
        </div>

        <ol className={s.bill} aria-label="Press an act to watch it">
          {acts.map((c, i) => (
            <li key={c.slug}>
              <button type="button" className={`${s.name} ${showing === null && moving && peek === i ? s.nameLit : ''}`} aria-pressed={showing === i} onClick={() => press(i)}>
                <svg className={s.mark} viewBox="0 0 24 24" aria-hidden="true">
                  {showing === i && playing ? <path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" /> : <path d="M8 4.8v14.4L19.5 12z" />}
                </svg>
                <span>{c.name}</span>
                {showing === i ? <span ref={fill} className={s.line} aria-hidden="true" /> : null}
              </button>
            </li>
          ))}
        </ol>

        <p className={s.next}>
          <Link href="#next">ZAOstock 2027 is next. See what is set so far.</Link>
        </p>
      </div>
    </section>
  );
}
