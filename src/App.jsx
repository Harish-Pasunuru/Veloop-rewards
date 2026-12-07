
import {
  useState,
  useRef,
  useEffect,
  lazy,
  Suspense
} from "react";

import DashboardStates from "./components/DashboardStates/DashboardStates";
import Dashboard from "./components/Dashboard/Dashboard";
import BottomNav from "./components/BottomNav";
import XPCatcher from "./components/XPCatcher/XPCatcher";
import LevelRoadmap from "./components/LevelRoadmap/LevelRoadmap";

import RecentActivity from "./components/RecentActivity/RecentActivity";

import useDailyMissions from "./hooks/useDailyMissions";
import { MISSIONS } from "./data/missions";
import useXPProgress from "./hooks/useXPProgress";
import useActivityHistory from "./hooks/useActivityHistory";
import { getLevelInfo, LEVELS } from "./data/levels";
import {
  resetLevelRewards,
} from "./utils/levelRewards";

import "./App.module.css";
import "./phase2.css";
import "./phase5.css";
import "./navigation.css";
const LevelUpModal = lazy(
  () => import("./components/LevelUpModal/LevelUpModal")
);
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [gameTransfer,setGameTransfer]=useState(null);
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
  const [dockHidden, setDockHidden] = useState(false);
  const lastScroll = useRef(0);
  const handleScroll = (event) => {
    const y = event.currentTarget.scrollTop;
    const delta = y - lastScroll.current;
    if (y < 24 || delta < -8) { setDockHidden(false); lastScroll.current = y; }
    else if (delta > 12) { setDockHidden(true); lastScroll.current = y; }
  };

  const {
    totalXP,
    levelInfo,
    addXP,
    resetXP,
    levelUp,
    closeLevelUp
  } = useXPProgress();

  const {
    activities,
    addActivities,
    clearActivities
  } = useActivityHistory();

  const daily = useDailyMissions();
  const awardXP = (amount, source = "game", missionTitle = "Daily mission") => {
    if (!Number.isSafeInteger(amount) || amount <= 0) return;

    const oldLevel = getLevelInfo(totalXP).current.level;
    const newLevel = getLevelInfo(totalXP + amount).current.level;

    const entries = [
      {
        type: source,
        title: source === "bonus" ? missionTitle : "XP Catcher",
        description: source === "bonus" ? "Claimed daily demo reward" : "Completed XP Catcher challenge",
        xp: amount
      }
    ];

    if (newLevel > oldLevel) {
      LEVELS.filter(
        (level) =>
          level.level > oldLevel &&
          level.level <= newLevel
      ).forEach((level) => {
        entries.push({
          type: "level",
          title: `Level ${String(level.level).padStart(2, "0")} Unlocked`,
          description: `${level.name} milestone reached`,
          xp: 0
        });
      });
    }

    addXP(amount);
    addActivities(entries);
  };

  const handleGameReward = (amount,rect) => { setGameTransfer({amount,rect,xp:totalXP,progress:levelInfo.progress}); setTransferring(true); awardXP(amount); navigate("dashboard"); };
  const handleDailyClaim = id => { const m = MISSIONS.find(m=>m.id===id); if (!m || !daily.claim(id)) return false; awardXP(m.xp, "bonus", m.title); return true; };

  const navigate = (target) => { if (target !== "dashboard" && transferring) { setGameTransfer(null); setTransferring(false); } if(target === "levels") daily.mark("levels"); setDockHidden(false); lastScroll.current = 0; setPage(target); scrollArea.current?.scrollTo(0, 0); };

  const resetDemo = () => {
  if (
    !window.confirm(
      "Reset all demo XP, missions, activity and claimed rewards?"
    )
  ) return;

  resetLevelRewards();
  daily.reset();
  resetXP();
  clearActivities();

  setGameTransfer(null);
  setTransferring(false);
  setPage("dashboard");
};
  return (
    <main className={`app-shell position-relative nav-shell ${page === "game" ? "nav-game" : ""}`}>
      <div className="nav-scroll-area" ref={scrollArea} onScroll={handleScroll}>
      <div className="dashboard-layout">
        {page === "game" ? (
          <XPCatcher
            onBack={() => navigate("dashboard")}
            onReward={handleGameReward}
            onComplete={score => daily.mark("first", ...(score >= 80 ? ["score"] : []))}
          />
        ) : (
          <>
            {page === "dashboard" && (
              <DashboardStates>{empty => <Dashboard levelInfo={levelInfo} activities={empty ? [] : activities}
                onPlay={() => navigate("game")} onActivity={() => navigate("activity")}
                onLevels={() => navigate("levels")} missions={daily.state} onDailyClaim={handleDailyClaim} gameTransfer={gameTransfer} onGameTransferDone={() => {
  setGameTransfer(null);
  setTransferring(false);
}} onTransferChange={setTransferring} onNotificationsSeen={daily.markSeen} />}</DashboardStates>
            )}

            {page === "activity" && (
              <RecentActivity activities={activities} full onEarn={() => navigate("game")} />
            )}

            {page === "levels" && (
              <LevelRoadmap
                currentLevel={levelInfo.current.level}
                totalXP={totalXP}
              />
            )}

            {new URLSearchParams(window.location.search).has("demo") && <div className="demo-tools">
              <span>
                Demo Progress: {totalXP.toLocaleString()} XP
              </span>

              <button type="button" onClick={resetDemo}>
                Reset Demo Progress
              </button>
            </div>}


          </>
        )}
      </div>

      </div>
      {page !== "game" && <footer className={`nav-dock ${dockHidden ? "dock-hidden" : ""}`} onFocusCapture={() => setDockHidden(false)}><BottomNav page={page} onNavigate={navigate} /></footer>}
{levelUp && !transferring && (
  <Suspense fallback={null}>
    <LevelUpModal
      key={levelUp.level}
      level={levelUp}
      onClose={closeLevelUp}
    />
  </Suspense>
)}
    </main>
  );
}
