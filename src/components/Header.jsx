import LevelBadge from "./LevelBadge/LevelBadge";
import {
  ArrowRight,
  Bell,
  Gamepad2,
  Sparkles,
  Zap
} from "lucide-react";

export default function Header({ levelInfo, onPlay, onActivity }) {
  const { current, next, totalXP, remainingXP, progress } = levelInfo;

  return (
    <header className="premium-hero">

      <div className="hero-toolbar d-flex align-items-center justify-content-between">

        <div className="brand-lockup d-flex align-items-center">
          <span className="brand-symbol">
            <Zap size={23} fill="currentColor" />
          </span>

          <span>
            VELOOP<span className="brand-dot">.</span>
            <small>REWARDS EXPERIENCE</small>
          </span>
        </div>

        <button
          type="button"
          className="hero-icon-button"
          onClick={onActivity}
          aria-label="View recent activity"
        >
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

      </div>

      <div className="hero-layout">

        <div className="hero-copy">

          <span className="eyebrow">
            <Sparkles size={14} />
            YOUR JOURNEY, REIMAGINED
          </span>

          <h1>
            Every XP brings you <em>closer to greatness.</em>
          </h1>

          <p>
            Turn small wins into big milestones. Play, progress
            and unlock your next achievement.
          </p>

          <div className="hero-actions">

            <button
              type="button"
              className="premium-action"
              onClick={onPlay}
            >
              <Gamepad2 size={19} />
              Play XP Catcher
              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              className="premium-action secondary-action"
              onClick={onActivity}
            >
              View activity
              <ArrowRight size={16} />
            </button>

          </div>

        </div>

        <div
          className="hero-highlight"
          aria-label={`Level ${current.level} progress`}
        >
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />

          <LevelBadge level={current} size={176} />

          <span className="hero-seal-caption">
            KEEP THE STREAK ALIVE
          </span>
        </div>

      </div>

      <div className="hero-progress">

        <div className="hero-progress-top d-flex align-items-center justify-content-between">

          <span>
            <Zap size={15} />
            TOTAL EXPERIENCE
          </span>

          <strong>
            {totalXP.toLocaleString()} <small>XP</small>
          </strong>

        </div>

        <div className="hero-progress-track">
          <div
            className="hero-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="hero-progress-bottom d-flex justify-content-between">

          <span>
            Level {String(current.level).padStart(2, "0")}
          </span>

          <span>
            {next
              ? `${remainingXP.toLocaleString()} XP to Level ${String(next.level).padStart(2, "0")}`
              : "Maximum demo level achieved"}
          </span>

        </div>

      </div>

    </header>
  );
}