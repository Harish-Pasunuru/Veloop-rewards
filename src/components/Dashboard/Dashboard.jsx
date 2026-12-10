import { rewardChime } from "../../utils/rewardSound";
import {
  useState,
  useEffect,
  useRef,
  useCallback,
  lazy,
  Suspense,
} from "react";
import useAnimatedProgress from "../../hooks/useAnimatedProgress";
import {
  Bell,
  ArrowRight,
  Zap,
  Trophy,
  History,
  LockKeyhole,
  Info,
} from "lucide-react";
import { cooldownLabel, remaining } from "../../utils/earning";
import { MISSIONS } from "../../data/missions";
import DailyCheckIn from "../DailyCheckIn/DailyCheckIn";
import LevelBadge from "../LevelBadge/LevelBadge";
import LevelRoadmap from "../LevelRoadmap/LevelRoadmap";
import RecentActivity from "../RecentActivity/RecentActivity";
import { dashboardData } from "../../data/dashboardData";
import s from "./Dashboard.module.css";
import RewardArt from "./RewardArt";
import DailySpin from "../DailySpin/DailySpin";
const LevelUpModal = lazy(
  () => import("../LevelUpModal/LevelUpModal")
);
const fmt = (n) => n.toLocaleString();
export default function Dashboard({
  levelInfo,
  activities,
  onPlay,
  onActivity,
  onLevels,
  missions,
  onDailyClaim,
  watchUntil, onWatch, onRefer,
  onTransferChange,
  onNotificationsSeen,
  gameTransfer,
  onGameTransferDone,
  spinClaimed,
  onDailySpin,
}) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const dailyDone = MISSIONS.every(m => missions.claimed.includes(m.id));
  const midnight = new Date(now); midnight.setHours(24, 0, 0, 0);
  const dailyUntil = missions.cooldownUntil || midnight.getTime();
  const watchLocked = remaining(watchUntil, now) > 0;
  const [previewLevel, setPreviewLevel] = useState(null);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [viewedNotifications, setViewedNotifications] = useState([]);
  const notificationRef = useRef(null);
  const bellRef = useRef(null);
  useEffect(() => {
    if (!notificationsOpen) return;
    const outside = (e) => {
      if (!notificationRef.current?.contains(e.target))
        setNotificationsOpen(false);
    };
    const escape = (e) => {
      if (e.key === "Escape") {
        setNotificationsOpen(false);
        bellRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [notificationsOpen]);
  const { current, next, totalXP, remainingXP, progress } = levelInfo;
  const previousLevel = useRef(current.level);
  useEffect(() => {
    if (previousLevel.current !== current.level) {
      setMissionsOpen(false);
      previousLevel.current = current.level;
    }
  }, [current.level]);
  const claimableRewards = MISSIONS.filter(
    (m) => missions.ready.includes(m.id) && !missions.claimed.includes(m.id),
  );
  const pendingRewards = claimableRewards.filter(
    (m) => !(missions.seen || []).includes(m.id),
  );
  const availableRewards = pendingRewards.length;
  const visibleNotifications = viewedNotifications.filter(
    (m) => !missions.claimed.includes(m.id),
  );
  function toggleNotifications() {
    if (notificationsOpen) {
      setNotificationsOpen(false);
      return;
    }
    setViewedNotifications(pendingRewards);
    onNotificationsSeen(pendingRewards.map((m) => m.id));
    setNotificationsOpen(true);
  }
  function openDailySpin() {
    setNotificationsOpen(false);

    const section = document.getElementById(
      "daily-spin-section"
    );

    if (!section) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    section.focus({ preventScroll: true });

    section.scrollIntoView({
      behavior: reduced ? "instant" : "smooth",
      block: "center"
    });
  }
  const [held, setHeld] = useState(() =>
    gameTransfer
      ? { xp: gameTransfer.xp, progress: gameTransfer.progress }
      : null,
  );
  const [arrival, setArrival] = useState(0);
  const xpTarget = useRef(null);
  const heroTarget = useRef(null);
  const flight = useRef(null);
  const animated = useAnimatedProgress(
    held?.xp ?? totalXP,
    held?.progress ?? progress,
    1800,
    gameTransfer
      ? { xp: gameTransfer.xp, progress: gameTransfer.progress }
      : undefined,
  );
  useEffect(
    () => () => {
      flight.current?.cancel();
      flight.current = null;
      onTransferChange(false);
    },
    [onTransferChange],
  );
  function claimWithFlight(id, rect) {
    if (flight.current || gameTransfer) return false;
    const mission = MISSIONS.find((m) => m.id === id);
    if (!mission || !onDailyClaim(id)) return false;
    rewardChime({ startDelay: 0.12 });
    return launchFlight(mission, rect);
  }
  const launchFlight = useCallback((mission, rect, previous, onDone) => {
    setMissionsOpen(false);
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof Element.prototype.animate !== "function"
    ) {
      heroTarget.current?.scrollIntoView({
        block: "start",
        behavior: "instant",
      });
      setArrival(mission.xp);
      setHeld(null);
      onTransferChange(false);
      onDone?.();
      return true;
    }
    setHeld(previous ?? { xp: totalXP, progress });
    onTransferChange(true);
    let frame, timer, layer;
    const finish = () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      layer?.remove();
      flight.current = null;
      setHeld(null);
      setArrival(mission.xp);
      onTransferChange(false);
      onDone?.();
    };
    flight.current = {
      cancel: () => {
        cancelAnimationFrame(frame);
        clearTimeout(timer);
        layer?.remove();
      },
    };
    frame = requestAnimationFrame(() => {
      heroTarget.current?.scrollIntoView({
        block: "start",
        behavior: "instant",
      });
      frame = requestAnimationFrame(() => {
        const target = xpTarget.current?.getBoundingClientRect();
        if (!target) {
          finish();
          return;
        }
        layer = document.createElement("div");
        layer.className = s.xpFlightLayer;
        layer.setAttribute("aria-hidden", "true");
        document.body.append(layer);
        const x = Math.max(
          24,
          Math.min(
            window.innerWidth - 24,
            rect ? rect.left + rect.width / 2 : window.innerWidth / 2,
          ),
        ),
          y = Math.max(
            24,
            Math.min(
              window.innerHeight - 100,
              rect ? rect.top + rect.height / 2 : window.innerHeight / 2,
            ),
          ),
          dx = target.left + target.width / 2 - x,
          dy = target.top + target.height / 2 - y;
        const compact = window.innerWidth < 600;
        const count = compact ? 6 : 12;
        const duration = 1000,
          stagger = 65;
        for (let i = 0; i < count; i++) {
          const coin = document.createElement("span");
          coin.className = s.xpFlightCoin;
          coin.textContent = "XP";
          coin.style.left = `${x}px`;
          coin.style.top = `${y}px`;
          layer.append(coin);
          const bend = (i % 2 ? 1 : -1) * (35 + i * 7);
          const path = Array.from({ length: 13 }, (_, j) => {
            const t = j / 12,
              arc = Math.sin(Math.PI * t);
            return {
              transform: `translate(calc(-50% + ${dx * t + bend * arc}px),calc(-50% + ${dy * t - 100 * arc}px)) scale(${0.65 + 0.45 * arc - 0.4 * t}) rotate(${t * 360}deg)`,
              opacity: j === 0 || j === 12 ? 0 : 1,
              offset: t,
            };
          });
          coin.animate(path, {
            duration,
            delay: i * stagger,
            fill: "both",
            easing: "cubic-bezier(.3,.1,.25,1)",
          });
          for (let k = 1; k <= (compact ? 1 : 3); k++) {
            const trail = document.createElement("i");
            trail.className = s.rewardTrail;
            trail.style.left = `${x}px`;
            trail.style.top = `${y}px`;
            layer.append(trail);
            trail.animate(
              path.map((f, j) => ({
                ...f,
                opacity: j === 0 || j === 12 ? 0 : 0.65 - k * 0.13,
              })),
              {
                duration,
                delay: i * stagger + k * 22,
                fill: "both",
                easing: "cubic-bezier(.3,.1,.25,1)",
              },
            );
          }
        }
        const end = duration + (count - 1) * stagger;
        for (let i = 0; i < (compact ? 6 : 12); i++) {
          const spark = document.createElement("i");
          spark.className = s.rewardSpark;
          spark.style.left = `${x + dx}px`;
          spark.style.top = `${y + dy}px`;
          layer.append(spark);
          const angle = (i * Math.PI) / 6,
            radius = 28 + (i % 3) * 14;
          spark.animate(
            [
              { transform: "translate(-50%,-50%) scale(.5)", opacity: 0 },
              { opacity: 1, offset: 0.15 },
              {
                transform: `translate(${Math.cos(angle) * radius}px,${Math.sin(angle) * radius}px) scale(.1)`,
                opacity: 0,
              },
            ],
            { duration: 450, delay: end - 250 + (i % 3) * 45, fill: "both" },
          );
        }
        timer = setTimeout(finish, end + 300);
      });
    });
    return true;
  }, [totalXP, progress, onTransferChange]);
  useEffect(() => {
    if (gameTransfer && !flight.current) {
      launchFlight(
        { xp: gameTransfer.amount },
        gameTransfer.rect,
        { xp: gameTransfer.xp, progress: gameTransfer.progress },
        onGameTransferDone,
      );
    }
  }, [gameTransfer, launchFlight, onGameTransferDone]);
  useEffect(() => {
    if (!arrival) return;
    const timer = setTimeout(() => setArrival(0), 1800);
    return () => clearTimeout(timer);
  }, [arrival]);
  const today = activities.filter(
    activity => new Date(activity.createdAt).toDateString() === new Date(now).toDateString()
  );
  const earned = today.reduce((sum, activity) => {
    const xp = Number(activity.xp);
    return sum + (Number.isFinite(xp) && xp > 0 ? xp : 0);
  }, 0);
  const claimedMissionIds = new Set(today
    .filter(activity => activity.type === "bonus")
    .map(activity => activity.missionId ?? MISSIONS.find(m => m.title === activity.title)?.id)
    .filter(id => MISSIONS.some(m => m.id === id)));
  const tasksDone = claimedMissionIds.size;
  const levelsUnlocked = today.filter(a => a.type === "level").length;
  const [hour] = useState(() => new Date().getHours());
  const greeting = hour < 5 ? "Good night" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return (
    <div className={s.dashboard}>
      <header
        className={`${s.top} d-flex align-items-center justify-content-between`}
      >
        <div className={`${s.brand} d-flex align-items-center`}>
          <span className={s.logo}>
            <Zap fill="currentColor" />
          </span>
          <div>
            VELOOP<span>.</span>
            <small>REWARDS EXPERIENCE</small>
          </div>
        </div>
        <div className={`${s.headerActions} d-flex align-items-center`}>
          <button
            className={s.outline}
            onClick={onActivity}
            aria-label="Activity"
          >
            <History size={18} />
            <span className={s.activityLabel}>Activity</span>
          </button>
          <div
            className={`${s.notificationWrap} position-relative`}
            ref={notificationRef}
          >
            <button
              ref={bellRef}
              type="button"
              className={s.notificationBell}
              onClick={toggleNotifications}
              aria-label={`Reward notifications: ${availableRewards} unread`}
              aria-expanded={notificationsOpen}
              aria-controls={
                notificationsOpen ? "reward-notifications" : undefined
              }
              title="Reward notifications"
            >
              <Bell size={21} />
              {availableRewards > 0 && (
                <span className={s.notificationCount} aria-hidden="true">
                  {availableRewards}
                </span>
              )}
            </button>
            {notificationsOpen && (
              <section
                id="reward-notifications"
                className={s.notificationPanel}
                aria-label="Notifications"
              >
                <div className={s.notificationHeading}>
                  <strong>Notifications</strong>
                  <small>
                    {visibleNotifications.length} notifications
                  </small>
                </div>
                
                {!spinClaimed && (
                  <button
                    type="button"
                    className={s.notificationItem}
                    onClick={openDailySpin}
                  >
                    <span className={s.notificationIcon}>
                      <Zap size={17} />
                    </span>

                    <span>
                      <strong>Your Daily Spin</strong>
                      <small>View daily spin section</small>
                    </span>

                    <ArrowRight size={16} />
                  </button>
                )}
                {visibleNotifications.length ? (
                  visibleNotifications.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={s.notificationItem}
                      onClick={() => {
                        setNotificationsOpen(false);
                        setMissionsOpen(true);
                      }}
                    >
                      <span className={s.notificationIcon}>
                        <Bell size={17} />
                      </span>
                      <span>
                        <strong>
                          {m.id === "checkin"
                            ? "Your daily reward is ready!"
                            : `${m.title} completed!`}
                        </strong>
                        <small>+{m.xp} XP available · View Daily Tasks</small>
                      </span>
                      <span className={s.notificationDot} />
                    </button>
                  ))
                ) : (
                  spinClaimed ? (
                    <p className={s.notificationEmpty}>
                      You're all caught up.
                      New reward notifications will appear here.
                    </p>
                  ) : null
                )}
              </section>
            )}
          </div>
        </div>
      </header>
      <div className={s.intro}>
        <div>
          <span className={s.kicker}>YOUR PROGRESSION CENTER</span>
          <h1>{greeting}, <em>VeLooper!</em> <span aria-hidden="true">{hour >= 5 && hour < 17 ? "☀" : "☾"}</span></h1>
          <p>Level up your journey and unlock exciting rewards every day.</p>
        </div>
        <span className={s.demo}>DEMO EXPERIENCE</span>

      </div>
      <div className={s.heroGrid}>
        <section
          ref={heroTarget}
          className={`${s.card} ${s.hero} ${s.signatureLevel} ${s.compactLevel}`}
          style={{
            "--level-accent":
              [
                "#c78b5c",
                "#b8c7dd",
                "#65cba2",
                "#83b5ff",
                "#e9c16c",
                "#b99ae9",
                "#c5d0e1",
                "#f5d77d",
              ][current.level - 1] || "#83b5ff",
          }}
        >
          <div className={s.sectionHead}>
            <span className={s.kicker}>CURRENT LEVEL</span>
            <details className={s.info}>
              <summary aria-label="About XP">
                <Info size={18} />
              </summary>
              <p>
                XP advances your demo level. Progress is measured between the
                current and next level thresholds.
              </p>
            </details>
          </div>
          <div className={s.level}>
            <div className={s.badge}>
              <LevelBadge level={current} size={160} />
            </div>
            <div className={s.levelCopy}>
              <span className={s.rank}>
                <span className={s.liveDot} /> {current.name} · Level{" "}
                {String(current.level).padStart(2, "0")}
              </span>
              <span className={s.xpCaption}>TOTAL EXPERIENCE</span>
              <h2
                ref={xpTarget}
                className={arrival ? s.xpArrival : undefined}
                aria-label={`${fmt(totalXP)} XP`}
              >
                <span aria-hidden="true">
                  {fmt(animated.xp)} <small>XP</small>
                </span>
              </h2>
              <p className={s.nextHint}>
                {next
                  ? `${fmt(remainingXP)} XP to ${next.name}`
                  : "All levels reached"}
              </p>
            </div>
          </div>
          {arrival > 0 && (
            <span className={s.xpArrivalMessage} role="status">
              +{arrival} XP added
            </span>
          )}
          <div
            className={`${s.progressPanel} ${arrival ? s.rewardProgressArrival : ""}`}
          >
            <div
              className={`${s.progressLabel} d-flex align-items-center justify-content-between`}
            >
              <span className={s.signatureJourneyTitle}>
                <Zap size={15} />
                {next
                  ? `Progress to Level ${String(next.level).padStart(2, "0")}`
                  : "Journey complete"}
              </span>
              <strong className={s.progressPercent} aria-hidden="true">
                {Math.round(animated.progress)}%
              </strong>
            </div>
            <div
              className={s.signatureMeter}
              role="progressbar"
              aria-label={next ? `XP progress towards Level ${next.level}` : "All levels completed"}
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
              style={{
                "--meter-progress": `${Math.max(0, Math.min(100, animated.progress))}%`,
              }}
            >
              <div className={s.signatureRail}>
                <span className={s.signatureFill} />
                <span className={s.signatureDiamond} aria-hidden="true" />
              </div>
              <div className={s.signatureTicks} aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
            </div>
            <div className={s.progressLabel}>
              <span>{fmt(current.minXP)} XP</span>
              <span>{next ? `${fmt(next.minXP)} XP` : "Complete"}</span>
            </div>
            <p className={s.progressExplanation}>
              {next
                ? `${fmt(totalXP - current.minXP)} of ${fmt(next.minXP - current.minXP)} XP earned towards Level ${String(next.level).padStart(2, "0")}`
                : "All level milestones completed"}
            </p>
          </div>
          <div className={s.heroActions}>
            <button className={s.primary} onClick={onPlay}>
              Earn XP <ArrowRight size={16} />
            </button>
            <button className={s.outline} onClick={onLevels}>
              View levels <ArrowRight size={16} />
            </button>
          </div>
        </section>
        <section className={`${s.card} ${s.vault}`}>
          <div
            className={`${s.sectionHead} d-flex align-items-center justify-content-between`}
          >
            <span className={s.kicker}>MYSTERY BOX · NEXT REWARD</span>
            <details className={s.info}>
              <summary aria-label="About rewards">
                <Info size={18} />
              </summary>
              <p>
                Rewards are demo configuration values, not real wallet credits.
              </p>
            </details>
          </div>
          <div className={s.vaultScene}>
            <span className={s.vaultRing} aria-hidden="true" />
            <span className={s.vaultOrbit} aria-hidden="true" />
            <img
              src="/reward-vault.svg"
              alt="Obsidian and gold mystery chest with amethyst gems"
              className={s.chest}
            />
            <span className={s.vaultSpark} aria-hidden="true">
              ✦
            </span>
            <span className={s.gemFloat} aria-hidden="true">
              ◆
            </span>
            <span className={s.gemFloatTwo} aria-hidden="true">
              ◆
            </span>
            <span className={s.vaultShine} aria-hidden="true" />
          </div>
          <div className={s.vaultDetails}>
            <span className={s.vaultEyebrow}>
              {next
                ? `LEVEL ${String(next.level).padStart(2, "0")} · ${next.name.toUpperCase()}`
                : "ALL MILESTONES REACHED"}
            </span>
            <h2>{next ? next.reward : "Journey complete"}</h2>
            <p>
              {next
                ? `${fmt(remainingXP)} XP remaining to unlock`
                : "All demo levels reached"}
            </p>
          </div>
          {next && (
            <div className={s.crystalMeter}>
              <div className={s.crystalHeader}>
                <span className={s.crystalIcon}>
                  <LockKeyhole size={18} />
                </span>
                <div>
                  <strong>Next Reward Progress</strong>
                  <small>Unlocks at {fmt(next.minXP)} XP</small>
                </div>
                <b>{Math.round(progress)}%</b>
              </div>
              <div
                className={s.crystalPath}
                role="progressbar"
                aria-label="Reward unlock progress"
                aria-valuenow={Math.round(progress)}
                aria-valuemin={0}
                aria-valuemax={100}
                style={{
                  "--meter-progress": `${Math.max(0, Math.min(100, progress))}%`,
                }}
              >
                <div className={s.crystalRail} />
                {[0, 25, 50, 75, 100].map((n) => (
                  <div
                    key={n}
                    className={`${s.crystalStep} ${progress >= n ? s.crystalReached : ""} ${n === Math.min(100, Math.floor(progress / 25) * 25) ? s.crystalActive : ""}`}
                  >
                    <span />
                    <small>{n}%</small>
                  </div>
                ))}
              </div>
              <div className={s.crystalFooter}>
                <div>
                  <small>Remaining to unlock</small>
                  <strong>{fmt(remainingXP)} XP</strong>
                </div>
                <b>{next.reward}</b>
              </div>
            </div>
          )}
          <div className={s.vaultFooter}>
            <span className={s.lock}>
              {next ? <LockKeyhole size={14} /> : <Trophy size={14} />}{" "}
              {next ? "Locked · Demo reward" : "Demo milestone"}
            </span>
            {next && (
              <button type="button" className={s.vaultLink} onClick={onLevels}>
                View milestone <ArrowRight size={14} />
              </button>
            )}
          </div>
        </section>
      </div>
      <DailyCheckIn
        open={missionsOpen}
        onClose={() => setMissionsOpen(false)}
        missions={missions}
        onClaim={claimWithFlight}
        onPlay={onPlay}
        onLevels={onLevels}
      />
      <section className={s.card}>
        <div className={s.sectionHead}>
          <h2>⚡ TODAY’S BOOST</h2>
          <span className={s.muted}>Your daily progress</span>
        </div>
        <div className={s.stats}>
          {[
            ["xp", "XP earned", `+${fmt(earned)} XP`],
            ["tasks", "Tasks claimed", `${tasksDone} / ${MISSIONS.length}`],
            ["trophy", "Levels unlocked", levelsUnlocked],
          ].map(([kind, label, value]) => (
            <div className={s.stat} data-tone={kind} key={label}>
              <RewardArt kind={kind} />
              <div>
                <small>{label}</small>
                <strong
                  key={`${label}-${value}`}
                  className={s.boostValue}
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {value}
                </strong>
              </div>
            </div>
          ))}
        </div>
      </section>
      {!spinClaimed && (
        <DailySpin
          claimed={spinClaimed}
          onClaim={onDailySpin}
        />
      )}
      <LevelRoadmap
        currentLevel={current.level}
        totalXP={totalXP}
      />
      <div className={s.heroGrid}>
        <section className={`${s.card} ${s.arcade}`}>
          <span className={s.kicker}>PLAY & EARN</span>
          <div className={s.arcadeScene} aria-hidden="true">
            <img src="/arcade-preview.svg" alt="" />
            <span className={s.arcadeTag}>SKILL CHALLENGE</span>
          </div>
          <h2>XP Catcher</h2>
          <p>
            Catch falling coins, XP orbs and emeralds to reach the target score.
          </p>
          <div className={s.arcadeStats}>
            {[
              ["20s", "Duration"],
              ["80", "Target points"],
              ["+30 XP", "Demo reward"],
            ].map(([value, label]) => (
              <div key={label}>
                <strong>{value}</strong>
                <small>{label}</small>
              </div>
            ))}
          </div>
          <button className={`${s.primary} ${s.arcadeButton}`} onClick={onPlay}>
            Play challenge <ArrowRight size={18} />
          </button>
        </section>
        <section className={s.card}>
          <div className={s.sectionHead}>
            <h2>EARN MORE</h2>
          </div>
          <p className={s.muted}>
            Explore earning opportunities. Unsupported features are marked
            Coming Soon.
          </p>
          <div className={s.earn}>
            {dashboardData.activities.map(a => {
              const daily = a.title === "Daily Tasks", watch = a.title === "Watch & Earn", refer = a.title === "Refer & Earn", game = a.title === "XP Catcher";
              const active = game || refer || (daily && !dailyDone) || (watch && !watchLocked);
              const label = daily ? dailyDone ? cooldownLabel(dailyUntil, now) : "View missions · up to 65 XP" : watch ? watchLocked ? cooldownLabel(watchUntil, now) : "+15 XP · demo" : refer ? "+50 XP · demo invite" : game ? "Play now" : "Coming soon";
              return <button type="button" key={a.id} className={s.earnCard} data-tone={daily ? "tasks" : watch ? "watch" : refer ? "referral" : game ? "xp" : "soon"} data-cooldown={(daily && dailyDone) || (watch && watchLocked) ? "true" : undefined} disabled={!active} onClick={daily ? () => setMissionsOpen(true) : watch ? () => { onWatch(); rewardChime({ startDelay: 0.12 }); } : refer ? () => { onRefer(); rewardChime({ startDelay: 0.12 }); } : game ? onPlay : undefined}>
                <span className={s.earnIcon}><RewardArt kind={a.icon} /></span><strong>{a.title}</strong><small>{label}</small>
                {daily && claimableRewards.length > 0 ? <span className={s.dailyPending} aria-hidden="true">{claimableRewards.length}</span> : active && <ArrowRight size={16} />}
              </button>;
            })}
          </div>
          <div className={s.recommendation}>
            <strong>Recommended for you</strong>
            <p>{levelInfo.isMaxLevel ? "Explore your completed milestones." : `You're ${fmt(levelInfo.remainingXP)} XP away from ${levelInfo.next.name}. ${claimableRewards.length ? "Claim your ready daily missions." : !watchLocked ? "Try Watch & Earn for 15 demo XP." : "Play XP Catcher to keep progressing."}`}</p>
            <button className={s.outline} onClick={levelInfo.isMaxLevel ? onLevels : claimableRewards.length ? () => setMissionsOpen(true) : !watchLocked ? onWatch : onPlay}>{levelInfo.isMaxLevel ? "View levels" : claimableRewards.length ? "View missions" : !watchLocked ? "Watch & Earn (demo)" : "Play challenge"} <ArrowRight size={16} /></button>
          </div>
        </section>
      </div>
      <div className={s.activity}>
        <RecentActivity activities={activities.slice(0, 3)} onEarn={onPlay} />
        <button className={s.outline} onClick={onActivity}>
          View all activity <ArrowRight size={16} />
        </button>
      </div>
      {import.meta.env.DEV && previewLevel && (
        <Suspense fallback={null}>
          <LevelUpModal
            level={previewLevel}
            onClose={() => setPreviewLevel(null)}
          />
        </Suspense>
      )}
    </div>
  );
}
