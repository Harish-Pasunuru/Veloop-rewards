import LevelBadge from "./LevelBadge/LevelBadge";

import { LockKeyhole, Trophy } from "lucide-react";

export default function RewardPreview({ levelInfo }) {
  const { current, next, isMaxLevel } = levelInfo;

  return (
    <section className="panel reward-preview">
      <div>
        <h3>
          {isMaxLevel
            ? "Maximum Level Reached"
            : `Level ${String(next.level).padStart(2, "0")} Rewards`}
        </h3>

        <p>
          {isMaxLevel
            ? "You've reached the highest demo level!"
            : "Amazing rewards await you!"}
        </p>

        <strong>
          {isMaxLevel ? current.name : next.reward}
        </strong>

        <div className="reward-status">
          {isMaxLevel ? (
            <Trophy size={14} />
          ) : (
            <LockKeyhole size={14} />
          )}

          <span>
            {isMaxLevel
              ? "Demo progression complete"
              : "Demo reward — Locked"}
          </span>
        </div>
      </div>

      <LevelBadge level={next || current} state={isMaxLevel ? "completed" : "next"} size={100} />
    </section>
  );
}