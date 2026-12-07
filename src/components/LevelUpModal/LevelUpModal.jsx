
import {
  Component,
  useEffect,
  useRef,
  useState,
  lazy,
  Suspense,
} from "react";

import {
  Sparkles,
  ArrowRight,
  Check,
  TrendingUp,
  Target,
  Gift,
} from "lucide-react";

import LevelBadge from "../LevelBadge/LevelBadge";

import { isRewardMuted } from "../../utils/rewardSound";

import {
  isLevelRewardClaimed,
  claimLevelReward,
} from "../../utils/levelRewards";

import styles from "./LevelUpModal.module.css";

// Load the 3D scene only when required.
const MysteryChest3D = lazy(
  () => import("./MysteryChest3D")
);

// Prevent 3D rendering errors from breaking rewards.
class SceneBoundary extends Component {
  state = {
    failed: false,
  };

  static getDerivedStateFromError() {
    return {
      failed: true,
    };
  }

  render() {
    return this.state.failed ? (
      <p>
        3D unavailable. Your rewards are still ready to claim.
      </p>
    ) : (
      this.props.children
    );
  }
}

function Celebration({ level, onClose }) {
  const dialog = useRef(null);
  const claimLock = useRef(false);

  const [stage, setStage] = useState(0);

  const [claimed, setClaimed] = useState(
    () => isLevelRewardClaimed(level.level)
  );

  const [error, setError] = useState("");

  const rewards = level.reward.split(" + ");

  // Celebration animation and audio.
  useEffect(() => {
    const el = dialog.current;

    el.showModal();

    const reduced = matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const timers = reduced
      ? [setTimeout(() => setStage(3), 0)]
      : [2400, 6200, 13200].map((ms, i) =>
          setTimeout(
            () => setStage((s) => Math.max(s, i + 1)),
            ms
          )
        );

    let audio;

    if (!reduced && !isRewardMuted()) {
      audio = new Audio(
        `${import.meta.env.BASE_URL}audio/level-up-fireworks.mp3`
      );

      audio.volume = 0.45;

      audio.play().catch(() => {});
    }

    return () => {
      timers.forEach(clearTimeout);

      audio?.pause();

      if (el.open) {
        el.close();
      }
    };
  }, []);

  // Claim rewards safely and prevent duplicate claims.
  function claim() {
    if (claimLock.current || claimed) return;

    claimLock.current = true;

    try {
      if (
        isLevelRewardClaimed(level.level) ||
        claimLevelReward(level)
      ) {
        setClaimed(true);
        setError("");
      } else {
        setError(
          "Unable to save reward. Please try again."
        );
      }
    } catch {
      setError(
        "Unable to save reward. Please try again."
      );
    } finally {
      claimLock.current = false;
    }
  }

  // Handle Escape key without losing pending rewards.
  function handleCancel(e) {
    e.preventDefault();

    if (claimed && stage === 3) {
      onClose();
    } else {
      setStage(3);
    }
  }

  return (
    <dialog
      ref={dialog}
      className={styles.overlay}
      aria-labelledby="level-up-title"
      onCancel={handleCancel}
    >
      {/* Celebration confetti */}
      <div
        className={styles.confetti}
        aria-hidden="true"
      >
        {Array.from({ length: 36 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${(i * 37) % 100}%`,
              "--delay": `${(i % 12) * 0.16}s`,
              "--color": [
                "#ffe2a0",
                "#b99ae9",
                "#9ee0d3",
              ][i % 3],
            }}
          />
        ))}
      </div>

      {/* Premium fireworks */}
      <div
        className={styles.fireworks}
        aria-hidden="true"
      >
        {[
          [12, 22, 0],
          [86, 19, 0.65],
          [18, 73, 1.3],
          [83, 70, 1.95],
          [7, 48, 2.6],
          [94, 43, 3.25],
        ].map(([x, y, d], b) => (
          <div
            key={b}
            className={styles.burst}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              "--delay": `${d}s`,
            }}
          >
            {Array.from({ length: 28 }, (_, i) => (
              <i
                key={i}
                style={{
                  "--angle": `${(i * 360) / 28}deg`,
                  "--distance": `${65 + (i % 4) * 24}px`,
                  "--spark": [
                    "#ffe2a0",
                    "#b99ae9",
                    "#9ee0d3",
                    "#ffcf65",
                  ][i % 4],
                }}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Main celebration panel */}
      <section
        className={`${styles.panel} ${
          stage === 2
            ? styles.full
            : stage < 2
            ? styles.hero
            : ""
        }`}
      >
        <header>
          <div className={styles.eyebrow}>
            <Sparkles size={16} />
            MILESTONE UNLOCKED
          </div>

          <h2 id="level-up-title">
            {stage === 0
              ? "CONGRATULATIONS!"
              : stage === 3
              ? "REWARDS UNLOCKED"
              : "LEVEL UP!"}
          </h2>
        </header>

        {/* Stage 0: Congratulations */}
        {stage === 0 ? (
          <div className={styles.intro}>
            <Sparkles size={112} />

            <h3>Congratulations, VeLooper!</h3>

            <p>
              A new level, a new achievement. Keep shining!
            </p>
          </div>
        ) : stage === 1 ? (

          /* Stage 1: Premium level badge */
          <div className={styles.rank}>
            <div className={styles.badge}>
              <div className={styles.halo} />

              <div className={styles.badgeSpin}>
                <LevelBadge
                  level={level}
                  size={280}
                />
              </div>
            </div>

            <h3>
              {level.name} · Level{" "}
              {String(level.level).padStart(2, "0")}
            </h3>
          </div>
        ) : stage === 2 ? (

          /* Stage 2: Lazy-loaded 3D mystery chest */
          <>
            <p className={styles.rankName}>
              {level.name} unlocked
            </p>

            <div className={styles.canvas}>
              <SceneBoundary>
                <Suspense
                  fallback={
                    <p role="status">
                      Preparing your mystery reward...
                    </p>
                  }
                >
                  <MysteryChest3D rewards={rewards} />
                </Suspense>
              </SceneBoundary>
            </div>
          </>
        ) : (

          /* Stage 3: Reward results */
          <div className={styles.result}>
            <div className={styles.mini}>
              <LevelBadge
                level={level}
                size={48}
              />

              <strong>
                {level.name} unlocked
              </strong>
            </div>

            {/* Reward cards */}
            <div className={styles.rewards}>
              {rewards.map((r) => (
                <div
                  className={styles.reward}
                  key={r}
                >
                  <svg
                    className={styles.rewardArt}
                    viewBox="0 0 100 90"
                    aria-hidden="true"
                  >
                    {/gem/i.test(r) ? (

                      /* Premium gem artwork */
                      <g
                        stroke="#ead4ff"
                        strokeWidth="1.5"
                      >
                        <path
                          fill="#a16be8"
                          d="M50 5 88 34 74 65 50 85 12 34Z"
                        />

                        <path
                          fill="#e0baff"
                          d="M50 5 50 36 12 34Z"
                        />

                        <path
                          fill="#6330a3"
                          d="M12 34 50 36 50 85Z"
                        />

                        <path
                          fill="#c99aff"
                          d="M50 36 88 34 50 85Z"
                        />
                      </g>
                    ) : /VE/i.test(r) ? (

                      /* Premium gold coin artwork */
                      <g
                        stroke="#ffe5a0"
                        strokeWidth="2"
                      >
                        {[0, 1, 2].map((n) => (
                          <g
                            key={n}
                            transform={`translate(${n * 12} ${-n * 12})`}
                          >
                            <ellipse
                              cx="36"
                              cy="65"
                              rx="27"
                              ry="13"
                              fill="#9a5e19"
                            />

                            <ellipse
                              cx="36"
                              cy="59"
                              rx="27"
                              ry="13"
                              fill="#e9b94f"
                            />

                            <ellipse
                              cx="36"
                              cy="59"
                              rx="21"
                              ry="9"
                              fill="#bd812d"
                            />

                            <text
                              x="36"
                              y="64"
                              fill="#fff1bc"
                              stroke="none"
                              textAnchor="middle"
                              fontWeight="bold"
                            >
                              V
                            </text>
                          </g>
                        ))}
                      </g>
                    ) : (

                      /* Premium star artwork */
                      <path
                        fill="#efc76b"
                        d="M50 5 63 30 91 35 70 55 76 82 50 68 24 82 30 55 9 35 37 30Z"
                      />
                    )}
                  </svg>

                  <strong>{r}</strong>

                  <small>DEMO REWARD</small>
                </div>
              ))}
            </div>

            {/* Level benefits */}
            <div className={styles.benefits}>
              {[
                [TrendingUp, "XP Boost"],
                [Target, "Challenges"],
                [Gift, "Rewards"],
              ].map(([Icon, label]) => (
                <div key={label}>
                  <Icon size={20} />
                  {label}
                </div>
              ))}
            </div>

            <small>Level benefits · preview</small>
          </div>
        )}

        {/* Celebration footer */}
        <footer>
          <p className={styles.note}>
            Demo reward only — no real reward or wallet credit.
          </p>

          {stage < 3 ? (
            <button
              className={styles.skip}
              onClick={() => setStage(3)}
            >
              Skip animation
            </button>
          ) : (
            <button
              className={styles.button}
              onClick={claimed ? onClose : claim}
            >
              {claimed
                ? "Continue"
                : "Claim demo rewards"}

              {claimed ? (
                <ArrowRight size={19} />
              ) : (
                <Check size={19} />
              )}
            </button>
          )}

          {/* Successful reward claim */}
          {stage === 3 && claimed && (
            <p
              role="status"
              className={styles.note}
            >
              ✓ Demo rewards claimed and saved successfully.
            </p>
          )}

          {/* Reward claim error */}
          {error && (
            <p role="alert">{error}</p>
          )}
        </footer>
      </section>
    </dialog>
  );
}

export default function LevelUpModal({
  level,
  onClose,
}) {
  return level ? (
    <Celebration
      key={level.level}
      level={level}
      onClose={onClose}
    />
  ) : null;
}
