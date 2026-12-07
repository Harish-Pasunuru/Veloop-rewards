
import { useEffect, useRef, useState } from "react";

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

// Fireworks configuration
const bursts = [
  [9, 20, 0],
  [91, 19, 0.45],
  [12, 73, 0.9],
  [88, 70, 1.35],
  [5, 44, 1.8],
  [95, 43, 3.5],
  [10, 85, 5],
  [90, 85, 6],
];

// Background fireworks and confetti
function Fireworks() {
  return (
    <div
      className={styles.fireworks}
      aria-hidden="true"
    >
      {bursts.map(([x, y, delay], b) => (
        <div
          key={b}
          className={styles.burst}
          style={{
            left: `${x}%`,
            top: `${y}%`,
            "--delay": `${delay}s`,
          }}
        >
          {Array.from({ length: 24 }, (_, i) => (
            <i
              key={i}
              style={{
                "--angle": `${i * 15}deg`,
                "--distance": `${65 + (i % 4) * 24}px`,
                "--color": [
                  "#ffe2a0",
                  "#b99ae9",
                  "#f5c65a",
                  "#9ee0d3",
                ][i % 4],
              }}
            />
          ))}
        </div>
      ))}

      {Array.from({ length: 36 }, (_, i) => (
        <span
          key={i}
          className={styles.confetti}
          style={{
            left: `${(i * 37) % 100}%`,
            "--delay": `${(i % 12) * 0.13}s`,
            "--color": [
              "#ffe2a0",
              "#b99ae9",
              "#9ee0d3",
            ][i % 3],
            "--drift": `${
              (i % 2 ? 1 : -1) *
              (30 + (i % 5) * 15)
            }px`,
          }}
        />
      ))}
    </div>
  );
}

// Celebration sound
function celebrationAudio() {
  if (isRewardMuted()) return () => {};

  const sound = new Audio(
    `${import.meta.env.BASE_URL}audio/level-up-fireworks.mp3`
  );

  sound.volume = 0.45;

  let stopped = false;

  const stop = () => {
    stopped = true;
    sound.pause();
    sound.currentTime = 0;
  };

  const retry = () => {
    if (
      !stopped &&
      !isRewardMuted() &&
      sound.paused
    ) {
      sound.play().catch(() => {});
    }
  };

  sound.play().catch(() => {
    if (!stopped) {
      window.addEventListener(
        "pointerdown",
        retry,
        { once: true }
      );
    }
  });

  const timer = setTimeout(stop, 7500);

  return () => {
    clearTimeout(timer);

    window.removeEventListener(
      "pointerdown",
      retry
    );

    stop();
  };
}

// Level benefits
function Benefits() {
  return (
    <div className={styles.benefits}>
      <small>LEVEL BENEFITS · PREVIEW</small>

      <div>
        <TrendingUp size={18} />
        <span>Higher daily XP limit</span>
      </div>

      <div>
        <Target size={18} />
        <span>Access to new challenges</span>
      </div>

      <div>
        <Gift size={18} />
        <span>Better reward opportunities</span>
      </div>
    </div>
  );
}

// Premium reward cards
function RewardCards({ level }) {
  const rewards = level.reward.split(" + ");

  return (
    <div className={styles.rewardCards}>
      {rewards.map((reward, i) => (
        <div
          key={reward}
          className={styles.rewardCard}
          style={{
            "--reveal": `${i * 0.18}s`,
          }}
        >
          <svg
            viewBox="0 0 100 76"
            aria-hidden="true"
            className={styles.rewardIcon}
          >
            {reward.includes("Gems") ? (
              <g
                stroke="#e4c7ff"
                strokeWidth="1.5"
              >
                <path
                  d="M50 5 83 27 72 57 50 72 18 47 17 27Z"
                  fill="#8752d4"
                />

                <path
                  d="M50 5 50 30 17 27Z"
                  fill="#e4c7ff"
                />

                <path
                  d="M50 30 83 27 50 72Z"
                  fill="#ad79ef"
                />

                <path
                  d="M17 27 50 30 50 72 18 47Z"
                  fill="#573197"
                />
              </g>
            ) : reward.includes("VEs") ? (
              <g
                stroke="#ffe5a0"
                strokeWidth="2"
              >
                {[0, 1, 2].map((n) => (
                  <g
                    key={n}
                    transform={`translate(${n * 13} ${-n * 10})`}
                  >
                    <ellipse
                      cx="35"
                      cy="58"
                      rx="25"
                      ry="12"
                      fill="#a76a20"
                    />

                    <ellipse
                      cx="35"
                      cy="51"
                      rx="25"
                      ry="12"
                      fill="#eab64f"
                    />

                    <ellipse
                      cx="35"
                      cy="51"
                      rx="19"
                      ry="8"
                      fill="#bd8028"
                    />
                  </g>
                ))}

                <text
                  x="61"
                  y="35"
                  textAnchor="middle"
                  fill="#fff0bd"
                  stroke="none"
                  fontSize="14"
                  fontWeight="bold"
                >
                  V
                </text>
              </g>
            ) : (
              <path
                d="M50 6 62 30 89 34 69 53 74 72 50 61 26 72 31 53 11 34 38 30Z"
                fill="#efc76b"
              />
            )}
          </svg>

          <strong>{reward}</strong>
          <span>DEMO REWARD</span>
        </div>
      ))}
    </div>
  );
}

// Animated mystery chest
function Chest({ open }) {
  return (
    <svg
      className={`${styles.chest} ${
        open ? styles.openChest : ""
      }`}
      viewBox="0 0 320 210"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="chestGold"
          x2=".8"
          y2="1"
        >
          <stop stopColor="#fff2b5" />
          <stop
            offset=".45"
            stopColor="#a66b24"
          />
          <stop
            offset=".7"
            stopColor="#ffe5a0"
          />
          <stop
            offset="1"
            stopColor="#80501b"
          />
        </linearGradient>

        <linearGradient
          id="chestFace"
          x2="0"
          y2="1"
        >
          <stop stopColor="#43335c" />
          <stop
            offset="1"
            stopColor="#131321"
          />
        </linearGradient>
      </defs>

      <ellipse
        cx="160"
        cy="190"
        rx="115"
        ry="13"
        fill="#d9a745"
        opacity=".22"
      />

      <path
        d="M48 90 L80 65 H245 L273 90 L250 116 H65Z"
        fill="#100e1d"
        stroke="url(#chestGold)"
        strokeWidth="5"
      />

      <g className={styles.lid}>
        <path
          d="M48 90 Q48 35 80 27 H240 Q273 35 273 90Z"
          fill="url(#chestFace)"
          stroke="url(#chestGold)"
          strokeWidth="6"
        />

        <path
          d="M82 30 V90 M238 30 V90"
          stroke="url(#chestGold)"
          strokeWidth="12"
        />

        <path
          d="M160 38 L179 58 L160 79 L141 58Z"
          fill="#b99ae9"
          stroke="url(#chestGold)"
          strokeWidth="4"
        />
      </g>

      <path
        d="M48 94 H273 L260 174 Q260 184 248 184 H73 Q60 184 60 174Z"
        fill="url(#chestFace)"
        stroke="url(#chestGold)"
        strokeWidth="6"
      />

      <path
        d="M85 97 L92 180 M236 97 L229 180 M62 163 H260"
        stroke="url(#chestGold)"
        strokeWidth="10"
      />

      <path
        d="M139 98 H181 V135 L160 149 L139 135Z"
        fill="url(#chestGold)"
      />

      <circle
        cx="160"
        cy="119"
        r="6"
        fill="#21182e"
      />
    </svg>
  );
}

// Main level-up celebration
export default function LevelUpModal({
  level,
  onClose,
}) {
  const dialog = useRef(null);

  const [stage, setStage] = useState(0);

  const [claimed, setClaimed] = useState(
    () => isLevelRewardClaimed(level?.level)
  );

  const [claimError, setClaimError] =
    useState("");

  // Persistent reward claim
  function handleClaim() {
    if (!level || claimed) return;

    // Prevent duplicate reward claims
    if (isLevelRewardClaimed(level.level)) {
      setClaimed(true);
      setClaimError("");
      return;
    }

    const success = claimLevelReward(level);

    if (success) {
      setClaimed(true);
      setClaimError("");
    } else {
      setClaimError(
        "Unable to save reward. Please try again."
      );
    }
  }

  // Celebration animation timeline
  useEffect(() => {
    if (!level) return;

    const el = dialog.current;

    if (!el.open) {
      el.showModal();
    }

    const stop = celebrationAudio();

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const delays = reduced
      ? [0, 0, 0, 0]
      : [1500, 3500, 5000, 7000];

    const timers = delays.map((delay, i) =>
      setTimeout(
        () =>
          setStage((previous) =>
            Math.max(previous, i + 1)
          ),
        delay
      )
    );

    return () => {
      timers.forEach(clearTimeout);
      stop();

      if (el.open) {
        el.close();
      }
    };
  }, [level]);

  if (!level) return null;

  return (
    <dialog
      ref={dialog}
      className={styles.overlay}
      aria-labelledby="level-up-title"
      onCancel={(e) => {
        e.preventDefault();

        // Prevent accidental dismissal
        // before the reward is claimed.
        if (claimed) {
          onClose();
        } else {
          setStage(4);
        }
      }}
    >
      {/* Background celebration */}
      <Fireworks />

      <section
        className={`${styles.modal} ${styles.cinematic}`}
      >
        <div className={styles.eyebrow}>
          <Sparkles size={16} />
          MILESTONE UNLOCKED
        </div>

        <h2
          id="level-up-title"
          key={stage === 0 ? 0 : 1}
        >
          {stage === 0
            ? "CONGRATULATIONS!"
            : "LEVEL UP!"}
        </h2>

        <div
          className={styles.scene}
          aria-live="polite"
        >
          {/* Stage 1: Congratulations */}
          {stage === 0 ? (
            <div className={styles.intro}>
              <Sparkles size={76} />

              <p>
                Congratulations, VeLooper!
              </p>

              <p>
                A new level, a new achievement.
                Keep shining!
              </p>
            </div>
          ) : stage === 1 ? (
            /* Stage 2: Premium badge reveal */
            <div className={styles.rankReveal}>
              <div className={styles.halo} />

              <LevelBadge
                level={level}
                size={176}
              />

              <h3>
                {level.name} · Level{" "}
                {String(level.level).padStart(
                  2,
                  "0"
                )}
              </h3>
            </div>
          ) : (
            /* Stage 3: Mystery box unboxing */
            <div className={styles.unboxing}>
              <div className={styles.miniRank}>
                <LevelBadge
                  level={level}
                  size={54}
                />

                <strong>
                  {level.name} unlocked
                </strong>
              </div>

              <div className={styles.chestStage}>
                {stage >= 3 && (
                  <div className={styles.rays} />
                )}

                <Chest open={stage >= 3} />

                {stage >= 3 && (
                  <RewardCards level={level} />
                )}
              </div>

              <p>
                {stage === 2
                  ? "Your milestone reward is arriving…"
                  : stage === 3
                    ? "Reward revealed!"
                    : claimed
                      ? "Your milestone reward has been claimed"
                      : "Your milestone reward is ready"}
              </p>
            </div>
          )}
        </div>

        {/* Level benefits */}
        {stage >= 3 && <Benefits />}

        <p className={styles.note}>
          Demo reward only — no real reward
          or wallet credit.
        </p>

        {/* Claim and continue actions */}
        {stage < 4 ? (
          <button
            type="button"
            className={styles.skip}
            onClick={() => setStage(4)}
          >
            Skip animation
          </button>
        ) : claimed ? (
          <button
            type="button"
            className={styles.button}
            onClick={onClose}
          >
            Continue
            <ArrowRight size={19} />
          </button>
        ) : (
          <button
            type="button"
            className={styles.button}
            onClick={handleClaim}
          >
            Claim demo rewards
            <Check size={19} />
          </button>
        )}

        {/* Successful persistent claim */}
        {claimed && (
          <p
            role="status"
            className={styles.note}
          >
            ✓ Demo rewards claimed and saved
            successfully.
          </p>
        )}

        {/* Storage error */}
        {claimError && (
          <p
            role="alert"
            className={styles.note}
          >
            {claimError}
          </p>
        )}
      </section>
    </dialog>
  );
}
