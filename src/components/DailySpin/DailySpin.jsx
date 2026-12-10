
import { useState, useEffect, useRef } from "react";

import {
  Sparkles,
  Zap,
  CheckCircle2,
  Gift,
  X
} from "lucide-react";

import { playSpinSound } from "../../utils/spinSound";

import {
  SPIN_VALUES,
  getDailyReward
} from "../../hooks/useDailySpin";

import s from "./DailySpin.module.css";

const PENDING_KEY = "veloop-spin-pending-v1";

const COLORS = [
  "#7046aa",
  "#285d91",
  "#28765d",
  "#a16b27",
  "#6246a5",
  "#24758b",
  "#347b62",
  "#996226"
];

function readPending() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(PENDING_KEY)
    );

    return saved?.date === new Date().toDateString()
      && saved.amount === getDailyReward()
      ? saved.amount
      : null;
  } catch {
    return null;
  }
}

function isSoundEnabled() {
  try {
    return localStorage.getItem(
      "veloop-sound-enabled"
    ) === "true";
  } catch {
    return false;
  }
}

export default function DailySpin({
  claimed,
  onClaim
}) {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [pending, setPending] = useState(readPending);
  const [popup, setPopup] = useState(false);
  const [message, setMessage] = useState("");
  const [reward, setReward] = useState(getDailyReward);

  const soundStop = useRef(null);
  const timer = useRef(null);
  const lock = useRef(false);
  const dialog = useRef(null);

  // Daily reward synchronization and cleanup
  useEffect(() => {
    const clock = setInterval(() => {
      setReward(getDailyReward());
      setPending(readPending());
    }, 1000);

    return () => {
      clearInterval(clock);
      clearTimeout(timer.current);

      soundStop.current?.();
      soundStop.current = null;
    };
  }, []);

  // Reward popup
  useEffect(() => {
    const element = dialog.current;

    if (popup && !claimed && element && !element.open) {
      element.showModal();
    }

    if ((!popup || claimed) && element?.open) {
      element.close();
    }
  }, [popup, claimed]);

  function stopSound() {
    soundStop.current?.();
    soundStop.current = null;
  }

  // Wheel rotation
  function spin() {
    if (claimed || lock.current) return;

    if (pending) {
      setPopup(true);
      return;
    }

    const amount = getDailyReward();
    const index = SPIN_VALUES.indexOf(amount);

    if (index === -1) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    lock.current = true;

    setSpinning(true);
    setMessage("");

    stopSound();

    // Audio diagnostics
    const soundEnabled = isSoundEnabled();

    console.log("Sound enabled:", soundEnabled);
    console.log("Reduced motion:", reduced);

    // Respect shared sound preference
    if (soundEnabled && !reduced) {
      soundStop.current = playSpinSound() ?? null;
    }

    setRotation(previous => {
      const base = Math.ceil(previous / 360) * 360;

      return base + 1440 - index * 45;
    });

    timer.current = setTimeout(() => {
      setSpinning(false);
      lock.current = false;

      stopSound();

      if (amount !== getDailyReward()) {
        setMessage("A new daily bonus is available.");
        return;
      }

      try {
        localStorage.setItem(
          PENDING_KEY,
          JSON.stringify({
            date: new Date().toDateString(),
            amount
          })
        );

        setPending(amount);
        setPopup(true);
      } catch {
        setMessage("Unable to save reward. Try again.");
      }
    }, reduced ? 0 : 2500);
  }

  // Claim daily reward
  function claimReward() {
    if (claimed || !pending || lock.current) return;

    lock.current = true;

    if (onClaim(pending)) {
      setMessage(`+${pending} XP added successfully!`);
      setPending(null);
      setPopup(false);
    } else {
      setMessage("Reward unavailable.");
      setPopup(false);
    }

    lock.current = false;
  }

  return (
    <section
      id="daily-spin-section"
      tabIndex={-1}
      className={s.card}
    >
      {/* XP WHEEL */}

      <div className={s.art} aria-hidden="true">

        <div className={s.pointer} />

        <svg
          viewBox="0 0 300 300"
          className={s.wheel}
          style={{
            transform: `rotate(${rotation}deg)`
          }}
        >
          <circle
            cx="150"
            cy="150"
            r="147"
            fill="#d9b15e"
          />

          {SPIN_VALUES.map((xp, i) => {
            const start = (i - 0.5) * Math.PI / 4;
            const end = (i + 0.5) * Math.PI / 4;
            const angle = i * Math.PI / 4;

            const x1 = 150 + 137 * Math.sin(start);
            const y1 = 150 - 137 * Math.cos(start);

            const x2 = 150 + 137 * Math.sin(end);
            const y2 = 150 - 137 * Math.cos(end);

            const tx = 150 + 94 * Math.sin(angle);
            const ty = 150 - 94 * Math.cos(angle);

            return (
              <g key={xp}>

                <path
                  d={`M150 150 L${x1} ${y1}
                      A137 137 0 0 1 ${x2} ${y2} Z`}
                  fill={COLORS[i]}
                  stroke="#ffe5a0"
                  strokeWidth="1.5"
                />

                <g transform={`translate(${tx} ${ty})`}>

                  <text
                    textAnchor="middle"
                    y="-2"
                    fill="#fff4cc"
                    fontSize="23"
                    fontWeight="900"
                  >
                    {xp}
                  </text>

                  <text
                    textAnchor="middle"
                    y="15"
                    fill="#ffffff"
                    fontSize="12"
                    fontWeight="700"
                  >
                    XP
                  </text>

                </g>
              </g>
            );
          })}

          {Array.from({ length: 32 }, (_, i) => (
            <circle
              key={i}
              cx={150 + 142 * Math.sin(i * Math.PI / 16)}
              cy={150 - 142 * Math.cos(i * Math.PI / 16)}
              r="2.5"
              fill="#fff0b5"
            />
          ))}

          <circle
            cx="150"
            cy="150"
            r="33"
            fill="#e9be65"
            stroke="#fff0b5"
            strokeWidth="4"
          />

          <path
            d="M155 126 L132 153 H147
               L141 175 L169 143 H154 Z"
            fill="#241a13"
          />

        </svg>
      </div>

      {/* REWARD INFORMATION */}

      <div className={s.content}>

        <span className={s.kicker}>
          <Sparkles size={14} />
          DAILY BONUS
        </span>

        <h2>Daily Spin Reward</h2>

        <p>Collect your daily experience bonus.</p>

        <strong className={s.reward}>
          {claimed ? "Reward Collected" : "Daily Bonus"}
        </strong>

        <span className={s.note}>
          Today's guaranteed demo reward
        </span>

      </div>

      {/* SPIN BUTTON */}

      <div className={s.actions}>

        <button
          type="button"
          className={s.button}
          disabled={claimed || spinning}
          onClick={spin}
        >
          {claimed ? (
            <>
              <CheckCircle2 size={18} />
              Claimed
            </>
          ) : spinning ? (
            "Spinning..."
          ) : pending ? (
            <>
              <Gift size={18} />
              View Reward
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Spin Now
            </>
          )}
        </button>

        <small role="status">
          {spinning
            ? "Preparing your daily bonus..."
            : claimed
            ? message || "Today's bonus collected"
            : pending
            ? "Your reward is ready to claim"
            : message || `Today's bonus: +${reward} demo XP`}
        </small>

      </div>

      {/* REWARD POPUP */}

      <dialog
        ref={dialog}
        className={s.dialog}
        aria-label="Daily spin reward"
        onCancel={event => {
          event.preventDefault();
          setPopup(false);
        }}
        onClick={event => {
          if (event.target === event.currentTarget) {
            setPopup(false);
          }
        }}
      >
        <div className={s.popup}>

          <button
            type="button"
            className={s.close}
            onClick={() => setPopup(false)}
            aria-label="Close reward popup"
          >
            <X size={20} />
          </button>

          <div className={s.rewardIcon}>
            <Gift size={38} />
          </div>

          <span className={s.popupLabel}>
            DAILY BONUS UNLOCKED
          </span>

          <h2>Congratulations!</h2>

          <p>You've unlocked your daily reward.</p>

          <div className={s.rewardAmount}>
            <Zap size={30} fill="currentColor" />
            +{pending ?? reward} XP
          </div>

          <p className={s.popupNote}>
            Claim your reward to boost your experience.
          </p>

          <button
            type="button"
            className={s.button}
            onClick={claimReward}
            disabled={claimed || !pending}
          >
            <CheckCircle2 size={19} />
            Claim Reward
          </button>

          <small className={s.footer}>
            Daily demo reward · No monetary value
          </small>

        </div>
      </dialog>

    </section>
  );
}
