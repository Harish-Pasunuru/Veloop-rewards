
import { Star, ClipboardList, Flame } from "lucide-react";

const icons = {
  star: Star,
  tasks: ClipboardList,
  flame: Flame
};

export default function BoostCards({ boosts }) {
  return (
    <section className="panel">
      <h3 className="section-title">⚡ TODAY'S BOOST</h3>

      <div className="boost-grid">
        {boosts.map((boost) => {
          const Icon = icons[boost.icon];

          return (
            <div className="boost-card" key={boost.id}>
              <Icon size={25} className="gold-icon" />
              <small>{boost.title}</small>
              <strong>{boost.value}</strong>
            </div>
          );
        })}
      </div>
    </section>
  );
}
