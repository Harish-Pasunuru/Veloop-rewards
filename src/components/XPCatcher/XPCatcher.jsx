
import {
  rewardChime,
  isRewardMuted,
  setRewardMuted,
  playCatchSound
} from '../../utils/rewardSound';

import { useEffect, useRef, useState } from 'react';

import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Trophy,
  Timer,
  RotateCcw,
  ShieldCheck
} from 'lucide-react';

import PremiumButton from '../PremiumButton/PremiumButton';

import {
  DURATION,
  ITEMS,
  clamp,
  rewardFor,
  newRound,
  advance
} from './engine';

import s from './XPCatcher.module.css';

const names = {
  coin: 'VE coin',
  xp: 'XP orb',
  gem: 'Emerald'
};

/* =====================================
   GAME OBJECTS
===================================== */

function Item({ type }) {
  return (
    <span
      className={`${s.item} ${s[type]}`}
      aria-hidden="true"
    >
      {type === 'coin' ? 'V' : type === 'xp' ? 'XP' : ''}
    </span>
  );
}

/* =====================================
   ANIMATED VICTORY SCORE
===================================== */

function VictoryScore({ score }) {
  const [shown, setShown] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? score
      : 0
  );

  useEffect(() => {
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return;

    let frame;
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - start) / 900);

      setShown(
        Math.round(score * (1 - Math.pow(1 - t, 3)))
      );

      if (t < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [score]);

  return (
    <strong aria-label={`${score} points`}>
      {shown}
    </strong>
  );
}

/* =====================================
   PREMIUM GOLDEN BASKET
===================================== */

function Basket() {
  return (
    <svg viewBox="0 0 180 100" aria-hidden="true">
      <defs>
        <linearGradient id="basketMetal" x2="0.8" y2="1">
          <stop stopColor="#fff2bc" />
          <stop offset=".35" stopColor="#c18a32" />
          <stop offset=".65" stopColor="#fff0a5" />
          <stop offset="1" stopColor="#92601c" />
        </linearGradient>

        <clipPath id="basketClip">
          <path d="M14 23 Q24 83 90 88 Q156 83 166 23Z" />
        </clipPath>
      </defs>

      <path
        d="M14 23 Q24 83 90 88 Q156 83 166 23Z"
        fill="#201a16"
        stroke="url(#basketMetal)"
        strokeWidth="3"
      />

      <g
        clipPath="url(#basketClip)"
        stroke="url(#basketMetal)"
        strokeWidth="1.7"
      >
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i}>
            <path d={`M${i * 22 - 90} 15 l100 85`} />
            <path d={`M${i * 22} 15 l-100 85`} />
          </g>
        ))}
      </g>

      <ellipse
        cx="90"
        cy="23"
        rx="78"
        ry="17"
        fill="#16151a"
        stroke="url(#basketMetal)"
        strokeWidth="7"
      />

      <ellipse
        cx="90"
        cy="87"
        rx="45"
        ry="8"
        fill="none"
        stroke="url(#basketMetal)"
        strokeWidth="4"
      />
    </svg>
  );
}

/* =====================================
   MAIN XP CATCHER COMPONENT
===================================== */

export default function XPCatcher({
  onBack,
  onReward,
  onComplete
}) {
  const [phase, setPhase] = useState('start');
  const [view, setView] = useState(newRound);
  const [muted, setMuted] = useState(isRewardMuted);
  const [claimed, setClaimed] = useState(false);
  const [flash, setFlash] = useState(0);
  const [basketEdge, setBasketEdge] = useState(11);

  const game = useRef(newRound());
  const arena = useRef(null);
  const audio = useRef(null);
  const mute = useRef(muted);
  const claim = useRef(false);
  const keys = useRef(new Set());

  /* GAME GEOMETRY */

  const geometry = () => {
    const r = arena.current?.getBoundingClientRect();

    const b = arena.current
      ?.querySelector(`.${s.basket}`)
      ?.getBoundingClientRect();

    return r &&
      b &&
      r.width > 0 &&
      r.height > 0 &&
      b.width > 0
      ? {
          rim: 78 + ((b.height * 0.23) / r.height) * 100,
          halfWidth: ((b.width * 0.43) / r.width) * 100,
          edge: (b.width / 2 / r.width) * 100
        }
      : {
          rim: 88,
          halfWidth: 8,
          edge: 11
        };
  };

  /* BASKET MOVEMENT */

  const move = (x) => {
    const edge = geometry().edge;

    game.current.basket = clamp(
      x,
      edge,
      100 - edge
    );

    const basket = game.current.basket;

    setView((v) => ({
      ...v,
      basket
    }));
  };

  /* AUDIO INITIALIZATION */

  function unlock() {
    try {
      const A =
        window.AudioContext ||
        window.webkitAudioContext;

      if (A) {
        audio.current ??= new A();
        audio.current.resume().catch(() => {});
      }
    } catch {
      /* Audio may be unavailable. */
    }
  }

  /* START NEW ROUND */

  function start() {
    unlock();

    game.current = newRound();
    claim.current = false;

    keys.current.clear();

    setClaimed(false);
    setFlash(0);
    setBasketEdge(11);
    setView({ ...game.current });
    setPhase('playing');
  }

  /* CLAIM XP REWARD */

  function collect(e) {
    if (
      claim.current ||
      phase !== 'result' ||
      !rewardFor(game.current.score)
    ) return;

    claim.current = true;
    setClaimed(true);

    if (!mute.current) {
      rewardChime();
    }

    const r = e.currentTarget.getBoundingClientRect();

    onReward?.(
      rewardFor(game.current.score),
      {
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height
      }
    );
  }

  /* AUDIO CLEANUP */

  useEffect(() => {
    return () => {
      const context = audio.current;

      audio.current = null;

      if (context && context.state !== 'closed') {
        context.close().catch(() => {});
      }
    };
  }, []);

  /* GAME ENGINE */

  useEffect(() => {
    if (phase !== 'playing') return;

    const pressedKeys = keys.current;

    let frame;
    let last = null;

    const down = (e) => {
      if (
        ['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(e.key)
      ) {
        e.preventDefault();
        pressedKeys.add(e.key);
      }
    };

    const up = (e) => {
      pressedKeys.delete(e.key);
    };

    const pause = () => {
      pressedKeys.clear();
      setPhase('paused');
    };

    const hidden = () => {
      if (document.hidden) pause();
    };

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', pause);

    document.addEventListener(
      'visibilitychange',
      hidden
    );

    function tick(now) {
      const dt =
        last === null
          ? 0
          : Math.min(0.05, (now - last) / 1000);

      last = now;

      const g = game.current;

      const direction =
        Number(
          pressedKeys.has('ArrowRight') ||
          pressedKeys.has('d')
        ) -
        Number(
          pressedKeys.has('ArrowLeft') ||
          pressedKeys.has('a')
        );

      const geo = geometry();

      setBasketEdge(geo.edge);

      g.basket = clamp(
        g.basket + direction * 85 * dt,
        geo.edge,
        100 - geo.edge
      );

      const previouslyCaught = new Set(
        g.objects
          .filter((o) => o.sink !== undefined)
          .map((o) => o.id)
      );

      const gain = advance(g, dt, Math.random, geo);

      if (gain) {
        if (!mute.current && audio.current) {
          const newlyCaught = g.objects.filter(
            (o) =>
              o.sink !== undefined &&
              !previouslyCaught.has(o.id)
          );

          if (newlyCaught.length) {
            newlyCaught.forEach((o) =>
              playCatchSound(audio.current, o.type)
            );
          } else {
            playCatchSound(audio.current, 'coin');
          }
        }

        setFlash(gain);
      }

      setView({
        ...g,
        objects: g.objects.map((o) => ({ ...o }))
      });

      if (g.elapsed >= DURATION) {
        onComplete?.(g.score);
        setPhase('result');
        return;
      }

      frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      pressedKeys.clear();

      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', pause);

      document.removeEventListener(
        'visibilitychange',
        hidden
      );
    };
  }, [phase, onComplete]);

  /* POINTER CONTROLS */

  function pointer(e) {
    if (
      phase !== 'playing' ||
      !arena.current
    ) return;

    const r = arena.current.getBoundingClientRect();

    if (r.width <= 0) return;

    move(
      ((e.clientX - r.left) / r.width) * 100
    );
  }

  const remaining = Math.ceil(
    DURATION - view.elapsed
  );

  const reward = rewardFor(view.score);

  /* =====================================
     USER INTERFACE
  ===================================== */

  return (
    <section
      className={`${s.page} ${
        phase === 'start'
          ? s.startPage
          : phase === 'result'
          ? s.resultPage
          : s.playPage
      }`}
    >

      {/* HEADER */}

      <header className={s.header}>
        <button
          className={s.icon}
          onClick={onBack}
          aria-label="Back to dashboard"
        >
          <ArrowLeft />
        </button>

        <div>
          <small>VELOOP / PLAY &amp; EARN</small>
          <h1>XP Catcher</h1>
        </div>

        <button
          className={s.icon}
          aria-label={
            muted ? 'Unmute sound' : 'Mute sound'
          }
          onClick={() => {
            mute.current = !mute.current;

            setMuted(mute.current);
            setRewardMuted(mute.current);

            unlock();
          }}
        >
          {muted ? <VolumeX /> : <Volume2 />}
        </button>
      </header>

      {/* CHALLENGE ENTRANCE */}

      {phase === 'start' ? (
        <div className={s.panel}>

          <div className={s.art}>
            <Item type="coin" />
            <Item type="xp" />
            <Item type="gem" />
            <Basket />
          </div>

          <small className={s.eyebrow}>
            20 SECOND SKILL CHALLENGE
          </small>

          <h2>Catch. Score. Level up.</h2>

          <p>
            Collect falling objects and reach 80 points
            to earn 30 demo XP.
          </p>

          <div className={s.legend}>
            {ITEMS.map((i) => (
              <div key={i.type}>
                <Item type={i.type} />
                <strong>+{i.points}</strong>
                <small>{names[i.type]}</small>
              </div>
            ))}
          </div>

          <p>
            Move with your mouse, drag on touch,
            or use the arrow keys. Unlimited demo rounds.
            Claim once per qualifying round.
          </p>

          <PremiumButton onClick={start}>
            Start challenge
            <ArrowRight size={18} />
          </PremiumButton>

        </div>

      ) : phase === 'result' ? (

        /* VICTORY SCREEN */

        <div className={s.victory}>

          <div className={s.victoryHero}>

            <div
              className={s.stardust}
              aria-hidden="true"
            >
              {Array.from({ length: 18 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: `${(i * 37 + 9) % 100}%`,
                    top: `${(i * 23 + 7) % 100}%`,
                    animationDelay: `-${i * 0.43}s`
                  }}
                />
              ))}
            </div>

            <div className={s.victoryLabel}>
              <span />
              ROUND COMPLETE
              <span />
            </div>

            <div className={s.emblemStage}>
              <div
                className={s.halo}
                aria-hidden="true"
              />

              <img
                src="/victory-emblem.svg"
                alt="Faceted gold and violet VELOOP achievement emblem"
              />
            </div>

            <div className={s.victoryCopy}>
              <small>XP CATCHER / RESULTS</small>

              <h2>
                {reward
                  ? 'Victory achieved'
                  : 'Keep practicing'}
              </h2>

              <p>
                {reward
                  ? 'Challenge target conquered'
                  : 'Reach 80 points to unlock your reward'}
              </p>
            </div>

          </div>

          <div className={s.performance}>

            <div className={s.scoreTile}>
              <small>FINAL SCORE</small>

              <VictoryScore
                key={view.score}
                score={view.score}
              />

              <div className={s.goalTrack}>
                <i
                  style={{
                    width: `${Math.min(
                      100,
                      (view.score / 80) * 100
                    )}%`
                  }}
                />
              </div>

              <span>
                {reward
                  ? 'Target achieved'
                  : `${Math.max(
                      0,
                      80 - view.score
                    )} points to target`}
                {' · 80 pts'}
              </span>
            </div>

            <div className={s.statTiles}>

              <div>
                <Trophy size={20} />
                <strong>{view.caught}</strong>
                <small>Objects caught</small>
              </div>

              <div>
                <ShieldCheck size={20} />
                <strong>+{reward} XP</strong>
                <small>Demo reward</small>
              </div>

            </div>
          </div>

          <div className={s.victoryActions}>

            {reward > 0 && !claimed && (
              <PremiumButton onClick={collect}>
                Claim +{reward} XP &amp; return
                <ArrowRight size={18} />
              </PremiumButton>
            )}

            <PremiumButton
              variant={
                reward > 0 && !claimed
                  ? 'outline'
                  : undefined
              }
              onClick={start}
            >
              <RotateCcw size={18} />
              Play Again
            </PremiumButton>

          </div>
        </div>

      ) : (

        /* GAMEPLAY SCREEN */

        <>

          {/* SCORE AND TIMER */}

          <div
            className={`${s.hud} ${
              remaining <= 5 ? s.urgent : ''
            }`}
          >
            <div>
              <small>SCORE</small>
              <strong>{view.score}</strong>
            </div>

            <div>
              <small>GOAL</small>
              <strong>80</strong>
            </div>

            <div>
              <small>
                <Timer size={12} /> TIME
              </small>

              <strong
                key={remaining}
                className={s.timerNumber}
              >
                {remaining}s
              </strong>
            </div>

            <button
              className={s.icon}
              aria-label={
                phase === 'paused' ? 'Resume' : 'Pause'
              }
              onClick={() =>
                setPhase(
                  phase === 'paused'
                    ? 'playing'
                    : 'paused'
                )
              }
            >
              {phase === 'paused'
                ? <Play />
                : <Pause />}
            </button>
          </div>

          {/* TIMER PROGRESS */}

          <div className={s.track}>
            <div
              style={{
                width: `${(remaining / DURATION) * 100}%`
              }}
            />
          </div>

          {/* GAME ARENA */}

          <div
            ref={arena}
            className={`${s.arena} ${
              phase === 'paused' ? s.frozen : ''
            } ${
              remaining <= 5 ? s.finalSeconds : ''
            }`}
            onPointerDown={(e) => {
              if (phase !== 'playing') return;

              e.currentTarget.setPointerCapture(
                e.pointerId
              );

              pointer(e);
            }}
            onPointerMove={pointer}
            aria-label="Game arena"
          >

            {/* PREMIUM ARENA BACKGROUND */}

            <div
              className={s.arenaAtmosphere}
              aria-hidden="true"
            >
              <div className={s.nebula} />
              <div className={s.floorGrid} />

              {Array.from({ length: 12 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: `${(i * 37 + 11) % 100}%`,
                    top: `${(i * 19 + 7) % 85}%`,
                    animationDelay: `-${i * 0.67}s`
                  }}
                />
              ))}
            </div>

            {/* FALLING OBJECTS */}

            {view.objects
              .filter((o) => o.sink === undefined)
              .map((o) => (
                <div
                  key={o.id}
                  className={s.falling}
                  style={{
                    left: `${o.x}%`,
                    top: `${o.y}%`
                  }}
                >
                  <Item type={o.type} />
                </div>
              ))}

            {/* PLAYER BASKET */}

            <div
              className={s.basket}
              style={{
                left: `${view.basket}%`
              }}
            >
              <Basket />

              {view.objects
                .filter((o) => o.sink !== undefined)
                .map((o) => (
                  <div
                    key={o.id}
                    className={s.sinking}
                    style={{
                      left: `${
                        50 +
                        (o.offset / (basketEdge * 2)) *
                        100 *
                        (1 - o.sink)
                      }%`,

                      top: `${23 + o.sink * 53}%`,

                      transform: `translate(-50%,-50%)
                        scale(${1 - o.sink * 0.8})`,

                      opacity: 1 - o.sink
                    }}
                  >
                    <Item type={o.type} />
                  </div>
                ))}

              {/* CATCH PARTICLE EFFECT */}

              {flash > 0 && (
                <span
                  key={view.score}
                  className={s.flash}
                >
                  +{flash}

                  {Array.from({ length: 8 }, (_, i) => (
                    <i
                      key={i}
                      style={{
                        '--dx': `${
                          Math.cos((i * Math.PI) / 4) * 35
                        }px`,

                        '--dy': `${
                          Math.sin((i * Math.PI) / 4) * 25
                        }px`
                      }}
                    />
                  ))}
                </span>
              )}

            </div>

            {/* =====================================
                NEW PREMIUM PAUSE SCREEN
            ===================================== */}

            {phase === 'paused' && (
              <div className={s.overlay}>

                <div className={s.pauseCard}>

                  <div
                    className={s.pauseEmblem}
                    aria-hidden="true"
                  >
                    <Pause size={32} />
                  </div>

                  <small className={s.pauseLabel}>
                    VELOOP • XP CATCHER
                  </small>

                  <h2>Game Paused</h2>

                  <p>
                    Your progress is safe.
                    Ready to continue?
                  </p>

                  <div className={s.pauseStats}>

                    <div>
                      <small>Current Score</small>
                      <strong>{view.score}</strong>
                    </div>

                    <div>
                      <small>Time Remaining</small>
                      <strong>{remaining}s</strong>
                    </div>

                  </div>

                  <PremiumButton
                    onClick={() => {
                      unlock();
                      setPhase('playing');
                    }}
                  >
                    <Play size={18} />
                    Resume Challenge
                  </PremiumButton>

                </div>

              </div>
            )}

          </div>

          {/* GAME CONTROLS */}

          <div className={s.controls}>

            <button
              disabled={phase !== 'playing'}
              onClick={() =>
                move(game.current.basket - 12)
              }
            >
              <ArrowLeft /> Left
            </button>

            <span>{view.caught} caught</span>

            <button
              disabled={phase !== 'playing'}
              onClick={() =>
                move(game.current.basket + 12)
              }
            >
              Right <ArrowRight />
            </button>

          </div>

        </>
      )}

      {/* DEMO DISCLAIMER */}

      <p className={s.note}>
        Demo experience only.
        No real rewards or wallet transactions.
      </p>

    </section>
  );
}
