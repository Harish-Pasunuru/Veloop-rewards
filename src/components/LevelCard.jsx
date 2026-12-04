import LevelBadge from "./LevelBadge/LevelBadge";

export default function LevelCard({ levelInfo }) {
  const {
    current,
    next,
    totalXP,
    progress,
    remainingXP,
    isMaxLevel
  } = levelInfo;

  return (
    <section className="panel level-card">
      <div className="level-top">
        <LevelBadge level={current} size={104} />

        <div className="level-stats">
          <strong>{totalXP.toLocaleString()} XP</strong>
          <small>
            {isMaxLevel
              ? "Maximum demo level reached"
              : `to reach Level ${String(next.level).padStart(2, "0")}`}
          </small>
        </div>
      </div>

      <div
        className="xp-track"
        role="progressbar"
        aria-label="Current level progress"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="xp-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="xp-details">
        <span>
          {isMaxLevel
            ? `${totalXP.toLocaleString()} total XP`
            : `${totalXP.toLocaleString()} / ${next.minXP.toLocaleString()} total XP`}
        </span>

        <span>
          {isMaxLevel
            ? "Max Level"
            : `${remainingXP.toLocaleString()} XP left`}
        </span>
      </div>
    </section>
  );
}