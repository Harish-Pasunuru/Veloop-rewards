import { useState, useRef, useEffect, lazy, Suspense } from "react";
import DashboardStates from "./components/DashboardStates/DashboardStates";
import Dashboard from "./components/Dashboard/Dashboard";
import BottomNav from "./components/BottomNav";
import LevelRoadmap from "./components/LevelRoadmap/LevelRoadmap";
import RecentActivity from "./components/RecentActivity/RecentActivity";
import { WATCH_MS } from "./utils/earning";
import useDailyMissions from "./hooks/useDailyMissions";
import { MISSIONS } from "./data/missions";
import useXPProgress from "./hooks/useXPProgress";
import useActivityHistory from "./hooks/useActivityHistory";
import { getLevelInfo, LEVELS } from "./data/levels";
import { resetLevelRewards } from "./utils/levelRewards";
import "./App.module.css";
import "./phase2.css";
import "./phase5.css";
import "./navigation.css";
import useDailySpin from "./hooks/useDailySpin";

const LevelUpModal = lazy(() => import("./components/LevelUpModal/LevelUpModal"));
const XPCatcher = lazy(() => import("./components/XPCatcher/XPCatcher"));
const WATCH_KEY = "veloop-demo-watch-until-v1";
function readWatch() {
  try { return Number(localStorage.getItem(WATCH_KEY)) || 0; }
  catch { return 0; }
}
function getWatchCooldown(currentUntil) {
  const now = Date.now();
  return currentUntil > now ? null : now + WATCH_MS;
}

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [gameTransfer, setGameTransfer] = useState(null);
  const scrollArea = useRef(null);
  const [transferring, setTransferring] = useState(false);
  useEffect(() => {
    if (!transferring) return;
    const timeout = setTimeout(() => {
      setGameTransfer(null);
      setTransferring(false);
    }, 3000);
    return () => clearTimeout(timeout);
  }, [transferring]);

  const { totalXP, levelInfo, addXP, resetXP, levelUp, closeLevelUp } = useXPProgress();
  const latestXP = useRef(totalXP);
  useEffect(() => { latestXP.current = totalXP; }, [totalXP]);
  const { activities, addActivities, clearActivities } = useActivityHistory();
  const daily = useDailyMissions();
  const dailySpin = useDailySpin();
  const [watchUntil, setWatchUntil] = useState(readWatch);
  const watchRef = useRef(watchUntil);

  // Record XP and every newly crossed milestone.
  const awardXP = (amount, source = "game", missionTitle = "Daily mission", missionId = null) => {
    if (!Number.isSafeInteger(amount) || amount <= 0) return;
    const previousXP = latestXP.current;
    const nextXP = previousXP + amount;
    if (!Number.isSafeInteger(nextXP)) return;
    const oldLevel = getLevelInfo(previousXP).current.level;
    const newLevel = getLevelInfo(nextXP).current.level;
    const entries = [{
      type: source,
      title: source === "game" ? "XP Catcher" : missionTitle,
      description: source === "game" ? "Completed XP Catcher challenge" : source === "bonus" ? "Claimed daily demo reward" : "Simulated earning reward — demo only",
      xp: amount,
      missionId
    }];
    LEVELS.filter(level => level.level > oldLevel && level.level <= newLevel).forEach(level => {
      entries.push({
        type: "level",
        level: level.level,
        title: `Level ${String(level.level).padStart(2, "0")} Unlocked`,
        description: `${level.name} milestone reached`,
        xp: 0
      });
    });
    latestXP.current = nextXP;
    addXP(amount);
    addActivities(entries);
  };

  const handleWatch = () => {
    const until = getWatchCooldown(Math.max(watchRef.current, readWatch()));
    if (until === null) return;
    try { localStorage.setItem(WATCH_KEY, String(until)); } catch { return; }
    watchRef.current = until;
    setWatchUntil(until);
    awardXP(15, "watch", "Watch & Earn Reward");
  };
  const handleRefer = () => awardXP(50, "referral", "Refer & Earn Reward");
  const navigate = target => {
    if (target !== "dashboard" && transferring) {
      setGameTransfer(null);
      setTransferring(false);
    }
    if (target === "levels") daily.mark("levels");
    setPage(target);
    scrollArea.current?.scrollTo(0, 0);
  };
  const handleGameReward = (amount, rect) => {
    setGameTransfer({ amount, rect, xp: totalXP, progress: levelInfo.progress });
    setTransferring(true);
    awardXP(amount);
    navigate("dashboard");
  };
  const handleDailyClaim = id => {
    const mission = MISSIONS.find(mission => mission.id === id);
    if (!mission || !daily.claim(id)) return false;
    awardXP(mission.xp, "bonus", mission.title, mission.id);
    return true;
  };
 const handleDailySpin = (amount) => {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return false;
  }

  if (!dailySpin.claim(amount)) return false;

  awardXP(amount, "bonus", "Daily Spin Reward");

  return true;
};
  const resetDemo = () => {
    if (!window.confirm("Reset all demo XP, missions, activity and claimed rewards?")) return;
    resetLevelRewards();
    daily.reset();
    dailySpin.reset();
    try { localStorage.removeItem(WATCH_KEY); } catch { /* Continue resetting in-memory state. */ }
    watchRef.current = 0;
    setWatchUntil(0);
    resetXP();
    clearActivities();
    setGameTransfer(null);
    setTransferring(false);
    setPage("dashboard");
  };

  return (
    <main className={`app-shell position-relative nav-shell ${page === "game" ? "nav-game" : ""}`}>
      <div className="nav-scroll-area" ref={scrollArea}>
        <div className="dashboard-layout">
          {page === "game" ? (
            <Suspense fallback={<div role="status" style={{ padding: "40px", textAlign: "center", color: "#f5c45e" }}>Loading XP Catcher...</div>}>
              <XPCatcher onBack={() => navigate("dashboard")} onReward={handleGameReward}
                onComplete={score => daily.mark("first", ...(score >= 80 ? ["score"] : []))} />
            </Suspense>
          ) : (
            <>
              {page === "dashboard" && (
                <DashboardStates>
                  {empty => (
                 
<Dashboard
  levelInfo={levelInfo}
  activities={empty ? [] : activities}
  onPlay={() => navigate("game")}
  onActivity={() => navigate("activity")}
  onLevels={() => navigate("levels")}
  missions={daily.state}
  watchUntil={watchUntil}
  onWatch={handleWatch}
  onRefer={handleRefer}
  onDailyClaim={handleDailyClaim}
  gameTransfer={gameTransfer}
  onGameTransferDone={() => {
    setGameTransfer(null);
    setTransferring(false);
  }}
  onTransferChange={setTransferring}
  onNotificationsSeen={daily.markSeen}
  spinClaimed={dailySpin.claimed}
  onDailySpin={handleDailySpin}
/>
)}
</DashboardStates>
)}

             
              
              {page === "activity" && <RecentActivity activities={activities} full onEarn={() => navigate("game")} />}
              {page === "levels" && <LevelRoadmap currentLevel={levelInfo.current.level} totalXP={totalXP} overview={true} />}
              {new URLSearchParams(window.location.search).has("demo") && (
                <div className="demo-tools">
                  <span>Demo Progress: {totalXP.toLocaleString()} XP</span>
                  <button type="button" onClick={resetDemo}>Reset Demo Progress</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      {page !== "game" && <footer className="nav-dock"><BottomNav page={page} onNavigate={navigate} /></footer>}
      {levelUp && !transferring && (
        <Suspense fallback={null}>
          <LevelUpModal key={levelUp.level} level={levelUp} onClose={closeLevelUp} />
        </Suspense>
      )}
    </main>
  );
}
