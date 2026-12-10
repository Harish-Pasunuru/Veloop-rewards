
import { useState, useEffect, useRef } from "react";
import {
  Check,
  LockKeyhole,
  ArrowRight,
  Zap,
  Target
} from "lucide-react";

import LevelBadge from "../LevelBadge/LevelBadge";
import { LEVELS } from "../../data/levels";
import styles from "./LevelRoadmap.module.css";

const fmt = n => n.toLocaleString();

export default function LevelRoadmap({
  currentLevel,
  totalXP,
  overview = false
}) {
  const [selected, setSelected] = useState(null);

  const rail = useRef(null);
  const scrollTimer = useRef(null);
  const target = useRef(null);

  useEffect(
    () => () => clearTimeout(scrollTimer.current),
    []
  );

  const active =
    LEVELS.find(
      l => l.level === (selected ?? currentLevel)
    ) || LEVELS[0];

  // Center the selected milestone
  const center = (level, smooth = true) => {
    const el = rail.current;

    const card = el?.querySelector(
      `[data-level="${level}"]`
    );

    if (!card) return;

    if (
      overview ||
      !window.matchMedia("(max-width: 768px)").matches
    ) return;

    const left =
      el.scrollLeft +
      card.getBoundingClientRect().left -
      el.getBoundingClientRect().left -
      (el.clientWidth - card.offsetWidth) / 2;

    el.scrollTo({
      left,
      behavior:
        smooth &&
        !window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches
          ? "smooth"
          : "instant"
    });
  };

  // Automatically display the current level
  useEffect(() => {
    const el = rail.current;

    const card = el?.querySelector(
      '[data-current="true"]'
    );

    if (card && !overview) {
      el.scrollLeft =
        el.scrollLeft +
        card.getBoundingClientRect().left -
        el.getBoundingClientRect().left -
        (el.clientWidth - card.offsetWidth) / 2;
    }
  }, [currentLevel, overview]);

  // Select a milestone
  const select = level => {
    target.current = level;
    setSelected(level);
    center(level);
  };

  // Synchronize swipe gestures with pagination
  const syncSwipe = () => {
    const el = rail.current;

    if (
      overview ||
      !el ||
      !window.matchMedia("(max-width: 768px)").matches
    ) return;

    const middle =
      el.getBoundingClientRect().left +
      el.clientWidth / 2;

    const cards = [
      ...el.querySelectorAll("[data-level]")
    ];

    const distance = card =>
      Math.abs(
        card.getBoundingClientRect().left +
        card.offsetWidth / 2 -
        middle
      );

    const closest = cards.reduce(
      (best, card) =>
        !best || distance(card) < distance(best)
          ? card
          : best,
      null
    );

    if (closest) {
      const level = Number(closest.dataset.level);

      if (
        target.current !== null &&
        target.current !== level
      ) return;

      target.current = null;
      setSelected(level);
    }
  };

  // Level status labels
  const status = l =>
    l.level < currentLevel
      ? "Completed"
      : l.level === currentLevel
      ? "Current level"
      : l.level === currentLevel + 1
      ? "Next goal"
      : "Locked";

  // Level visual states
  const state = l =>
    l.level < currentLevel
      ? "completed"
      : l.level === currentLevel
      ? "current"
      : l.level === currentLevel + 1
      ? "next"
      : "locked";

  const milestoneProgress =
    (currentLevel / LEVELS.length) * 100;

  return (
    <section
      className={`${styles.section} ${
        overview ? styles.overview : ""
      }`}
    >
      {/* Section heading */}
      <div className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>
            YOUR ACHIEVEMENT COLLECTION
          </span>

          <h2>Level journey</h2>

          <p>
            Explore every milestone and its demo reward.
          </p>
        </div>
      </div>

      {/* Milestone progress */}
      <div className={styles.journeySummary}>
        <span>Milestones reached</span>

        <strong>
          {currentLevel} of {LEVELS.length}
          {" · "}
          {Math.round(milestoneProgress)}%
        </strong>

        <div
          className={styles.track}
          role="progressbar"
          aria-label="Milestones reached"
          aria-valuenow={currentLevel}
          aria-valuemin={0}
          aria-valuemax={LEVELS.length}
        >
          <span
            style={{
              width: `${milestoneProgress}%`
            }}
          />
        </div>
      </div>

      {/* Level carousel */}
      <div
        ref={rail}
        className={styles.roadmap}
        onPointerDown={() => {
          target.current = null;
        }}
        onTouchStart={() => {
          target.current = null;
        }}
        onScroll={() => {
          if (overview) return;

          clearTimeout(scrollTimer.current);

          scrollTimer.current = setTimeout(
            syncSwipe,
            160
          );
        }}
      >
        {LEVELS.map(l => (
          <button
            type="button"
            key={l.level}
            data-level={l.level}
            data-current={l.level === currentLevel}
            onClick={() => select(l.level)}
            aria-pressed={active.level === l.level}
            className={`
              ${styles.levelCard}
              ${styles[state(l)]}
              ${
                active.level === l.level
                  ? styles.selected
                  : ""
              }
            `}
          >
            <span
              className={styles.node}
              aria-hidden="true"
            />

            {/* Premium status icons */}
            <span className={styles.status}>
              {l.level < currentLevel ? (
                <Check size={14} />
              ) : l.level === currentLevel ? (
                <Zap size={14} />
              ) : l.level === currentLevel + 1 ? (
                <Target size={14} />
              ) : (
                <LockKeyhole size={14} />
              )}

              {status(l)}
            </span>

            {/* Achievement badge */}
            <LevelBadge
              level={l}
              size={overview ? 100 : 170}
              state={state(l)}
            />

            <strong>{l.name}</strong>

            <small>{fmt(l.minXP)} XP</small>

            <span className={styles.cardReward}>
              {l.reward}
            </span>
          </button>
        ))}
      </div>

      {/* Clickable pagination dots */}
      {!overview && (
        <div
          className={styles.pagination}
          aria-label="Choose milestone"
        >
          {LEVELS.map(l => (
            <button
              key={l.level}
              type="button"
              aria-label={`View level ${l.level}`}
              aria-pressed={active.level === l.level}
              onClick={() => select(l.level)}
            >
              <span />
            </button>
          ))}
        </div>
      )}

      {/* Premium level status legend */}
      <div className={styles.legend}>
        <span className={styles.legendCompleted}>
          <Check size={14} />
          Completed
        </span>

        <span className={styles.legendCurrent}>
          <Zap size={14} />
          Current
        </span>

        <span className={styles.legendNext}>
          <Target size={14} />
          Next goal
        </span>

        <span className={styles.legendLocked}>
          <LockKeyhole size={14} />
          Locked
        </span>
      </div>

      {/* Selected milestone details */}
      <div
        className={styles.detail}
        key={active.level}
        aria-live="polite"
      >
        <div className={styles.copy}>
          <span className={styles.eyebrow}>
            {status(active)}
          </span>

          <h3>
            Level{" "}
            {String(active.level).padStart(2, "0")}
            {" · "}
            {active.name}
          </h3>

          <p>
            {Number.isFinite(totalXP)
              ? totalXP >= active.minXP
                ? "XP milestone reached"
                : `${fmt(
                    active.minXP - totalXP
                  )} XP remaining to this milestone`
              : `${fmt(
                  active.minXP
                )} total XP required`}
          </p>
        </div>

        <div className={styles.reward}>
          <span>DEMO REWARD</span>

          <strong>{active.reward}</strong>

          <small>
            {active.level <= currentLevel
              ? "Milestone reached"
              : "Unlock at this level"}

            <ArrowRight size={12} />
          </small>
        </div>
      </div>
    </section>
  );
}
