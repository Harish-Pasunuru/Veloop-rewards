
import {
  Play, ClipboardList, Users,
  Magnet, Gamepad2, Flame
} from "lucide-react";

const icons = {
  video: Play,
  tasks: ClipboardList,
  users: Users,
  game: Magnet,
  controller: Gamepad2,
  flame: Flame
};

export default function EarnGrid({ activities, onPlay }) {
  return (
    <section className="panel">
      <h3 className="section-title">EARN MORE</h3>
      <p className="section-description">
        Explore activities and earn demo rewards.
      </p>

      <div className="earn-grid">
        {activities.map((activity) => {
          const Icon = icons[activity.icon];
          const isGame = activity.title === "XP Catcher";

          return (
            <button
              type="button"
              key={activity.id}
              className="earn-card"
              onClick={isGame ? onPlay : undefined}
              disabled={!isGame}
              style={{
                cursor: isGame ? "pointer" : "not-allowed"
              }}
            >
              <Icon size={28} className="gold-icon" />
              <span>{activity.title}</span>
              <small>{isGame ? "Play Now" : "Coming Soon"}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}
