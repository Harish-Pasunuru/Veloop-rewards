import { useState } from "react";

import {
  Gamepad2,
  Trophy,
  Clock3,
  Sparkles, LayoutGrid, Target, ArrowRight, Zap, Play, Users
} from "lucide-react";
import styles from "./RecentActivity.module.css";

export default function RecentActivity({ activities, full = false, onEarn }) {
  const [filter, setFilter] = useState("all");
  const visible = full && filter !== "all" ? activities.filter(a => a.type === filter) : activities;
  const icons = {
    game: Gamepad2,
    level: Trophy,
    bonus: Sparkles, watch: Play, referral: Users
  };

  const filters = [["all","All",LayoutGrid],["game","Games",Gamepad2],["bonus","Missions",Target],["level","Levels",Trophy]];
  const emptyCopy = {all:["Your adventure awaits","Earn demo XP to build your activity history."],game:["Ready for your first round?","Play XP Catcher to record a game reward."],bonus:["Your mission awaits","Claim a completed daily mission to see it here."],level:["Your next milestone awaits","Earn XP to unlock a new level."]};
  const EmptyIcon = filters.find(([id])=>id===filter)[2];
  const formatDate = (date) => {
    const parsed = new Date(date);

    return Number.isNaN(parsed.getTime())
      ? "Unknown date"
      : parsed.toLocaleString();
  };

  return (
    <section className={`${styles.section} ${full ? styles.full : styles.preview}`}>
      <div className={styles.header}>
        <div>
          <h2>Recent XP Activity</h2>
          <p>Your latest demo achievements</p>
        </div>
        <span className={styles.headerIcon}><Clock3 size={23} /></span>
      </div>

      {full && <div className={styles.summary}><div><Zap size={17}/><small>Recorded XP</small><strong>{activities.reduce((sum,a)=>sum+(a.xp||0),0).toLocaleString()}</strong></div><div><Trophy size={17}/><small>Activity entries</small><strong>{activities.length}</strong></div></div>}
      {full && <div className={styles.filterDeck}>
        <div className={styles.filterHeading}><span>ACTIVITY CHANNELS</span><span aria-live="polite">{visible.length} {visible.length === 1 ? "entry" : "entries"}</span></div>
        <div className={styles.filters} role="group" aria-label="Filter activity" data-selected={filter} style={{ "--selected": filters.findIndex(([id]) => id === filter) }}>
          
          {filters.map(([id,label,Icon]) => <button key={id} type="button" data-channel={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>
            <span className={styles.filterGlyph}><Icon size={19} aria-hidden="true" /></span>
            <span className={styles.filterLabel}>{label}</span>
            <span className={styles.filterCount}>{id === "all" ? activities.length : activities.filter(a => a.type === id).length}</span>
          </button>)}
        </div>
      </div>}
      {visible.length === 0 ? (
        <div className={styles.empty} key={filter} data-kind={filter}>
          <div className={styles.questScene} aria-hidden="true">
            <span className={styles.orbit}/><span className={styles.orbitTwo}/>
            <span className={styles.questPlatform}/>
            <div className={styles.questEmblem}><EmptyIcon size={30}/></div>
            <Sparkles className={styles.questSpark} size={18}/><span className={styles.questDot}/>
          </div>
          <div className={styles.emptyCopy}><span className={styles.emptyEyebrow}>{visible.length === 0 && activities.length > 0 ? "NO MATCHING ACTIVITY" : "YOUR NEXT CHAPTER"}</span><h3>{emptyCopy[filter][0]}</h3><p>{emptyCopy[filter][1]}</p></div>
          {onEarn && <button type="button" className={styles.emptyAction} onClick={onEarn}>{filter === "all" || filter === "game" ? "Play XP Catcher" : "Earn XP in XP Catcher"} <ArrowRight size={16}/></button>}
        </div>
      ) : (
        <div className={styles.list} key={filter}>
          {visible.map((activity, index) => {
            const Icon = icons[activity.type] || Sparkles;

            return (
              <article
                key={activity.id}
                className={`${styles.activity} ${styles[activity.type] || ""}`}
                style={{ "--delay": `${Math.min(index, 7) * 45}ms` }}
              >
                <div className={`${styles.iconBox} ${styles[activity.type] || ""}`}>
                  <Icon size={22} />
                </div>

                <div className={styles.details}>
                  <span className={styles.category}>{activity.type === "game" ? "Game reward" : activity.type === "bonus" ? "Daily mission" : activity.type === "level" ? "Level milestone" : activity.type === "watch" ? "Watch & Earn" : activity.type === "referral" ? "Refer & Earn" : "XP activity"}</span>
                  <h3>{activity.title}</h3>
                  <p>{activity.description}</p>
                  <small>{formatDate(activity.createdAt)}</small>
                </div>

                <div className={styles.amount}><Zap size={14} aria-hidden="true"/>
                  {activity.type === "level"
                    ? "Unlocked"
                    : `+${activity.xp || 0} XP`}
                </div>
              </article>
            );
          })}
        </div>
      )}
      <p className={`${styles.disclaimer} text-break`}>
        Demo activity only. No official VELOOP rewards
        or wallet transactions are recorded.
      </p>
    </section>
  );
}
