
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

/* =========================================
   LAZY LOADED COMPONENTS
   ========================================= */

const LevelUpModal = lazy(
  () => import("./components/LevelUpModal/LevelUpModal")
);

const XPCatcher = lazy(
  () => import("./components/XPCatcher/XPCatcher")
);

/* =========================================
   WATCH & EARN UTILITIES
   ========================================= */

const WATCH_KEY = "veloop-demo-watch-until-v1";

function readWatch() {
  try {
    return Number(localStorage.getItem(WATCH_KEY)) || 0;
  } catch {
    return 0;
  }
}

function getWatchCooldown(currentUntil) {
  const now = Date.now();

  if (currentUntil > now) return null;

  return now + WATCH_MS;
}

/* =========================================
   MAIN APPLICATION
   ========================================= */

export default function App() {
  const [page, setPage] = useState("dashboard");

  const [gameTransfer, setGameTransfer] = useState(null);

  const scrollArea = useRef(null);

  const [transferring, setTransferring] = useState(false);

  const [dockHidden, setDockHidden] = useState(false);

  const lastScroll = useRef(0);

  /* XP transfer safety timeout */

  useEffect(() => {
    if (!transferring) return;

    const timeout = setTimeout(() => {
      setGameTransfer(null);
      setTransferring(false);
    }, 3000);

    return () => clearTimeout(timeout);
  }, [transferring]);

  /* Scroll-aware navigation */

  const handleScroll = (event) => {
    const y = event.currentTarget.scrollTop;
    const delta = y - lastScroll.current;

    if (y < 24 || delta < -8) {
      setDockHidden(false);
      lastScroll.current = y;
    } else if (delta > 12) {
      setDockHidden(true);
      lastScroll.current = y;
    }
  };

  /* XP progression */

  const {
    totalXP,
    levelInfo,
    addXP,
    resetXP,
    levelUp,
    closeLevelUp
  } = useXPProgress();

  /* Activity history */

  const {
    activities,
    addActivities,
    clearActivities
  } = useActivityHistory();

  /* Daily missions */

  const daily = useDailyMissions();

  /* Watch & Earn state */

  const [watchUntil, setWatchUntil] = useState(readWatch);

  const watchRef = useRef(watchUntil);

  /* =========================================
     XP REWARD SYSTEM
     ========================================= */

  const awardXP = (
    amount,
    source = "game",
    missionTitle = "Daily mission"
  ) => {
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return;
    }

    const oldLevel = getLevelInfo(totalXP).current.level;

    const newLevel = getLevelInfo(
      totalXP + amount
    ).current.level;

    const entries = [
      {
        type: source,

        title:
          source === "game"
            ? "XP Catcher"
            : missionTitle,

        description:
          source === "game"
            ? "Completed XP Catcher challenge"
            : source === "bonus"
              ? "Claimed daily demo reward"
              : "Simulated earning reward — demo only",

        xp: amount
      }
    ];

    /* Record newly unlocked levels */

    if (newLevel > oldLevel) {
      LEVELS.filter(
        (level) =>
          level.level > oldLevel &&
          level.level <= newLevel
      ).forEach((level) => {
        entries.push({
          type: "level",

          title: `Level ${String(
            level.level
          ).padStart(2, "0")} Unlocked`,

          description: `${level.name} milestone reached`,

          xp: 0
        });
      });
    }

    addXP(amount);
    addActivities(entries);
  };

  /* =========================================
     WATCH & EARN
     ========================================= */

  const handleWatch = () => {
    const until = getWatchCooldown(
      Math.max(watchRef.current, readWatch())
    );

    if (until === null) return;

    try {
      localStorage.setItem(
        WATCH_KEY,
        String(until)
      );
    } catch {
      return;
    }

    watchRef.current = until;

    setWatchUntil(until);

    awardXP(
      15,
      "watch",
      "Watch & Earn Reward"
    );
  };

  /* =========================================
     REFER & EARN
     ========================================= */

  const handleRefer = () => {
    awardXP(
      50,
      "referral",
      "Refer & Earn Reward"
    );
  };

  /* =========================================
     PAGE NAVIGATION
     ========================================= */

  const navigate = (target) => {
    if (target !== "dashboard" && transferring) {
      setGameTransfer(null);
      setTransferring(false);
    }

    if (target === "levels") {
      daily.mark("levels");
    }

    setDockHidden(false);

    lastScroll.current = 0;

    setPage(target);

    scrollArea.current?.scrollTo(0, 0);
  };

  /* =========================================
     GAME REWARD TRANSFER
     ========================================= */

  const handleGameReward = (amount, rect) => {
    setGameTransfer({
      amount,
      rect,
      xp: totalXP,
      progress: levelInfo.progress
    });

    setTransferring(true);

    awardXP(amount);

    navigate("dashboard");
  };

  /* =========================================
     DAILY MISSION REWARDS
     ========================================= */

  const handleDailyClaim = (id) => {
    const mission = MISSIONS.find(
      (mission) => mission.id === id
    );

    if (!mission || !daily.claim(id)) {
      return false;
    }

    awardXP(
      mission.xp,
      "bonus",
      mission.title
    );

    return true;
  };

  /* =========================================
     RESET DEMO PROGRESS
     ========================================= */

  const resetDemo = () => {
    if (
      !window.confirm(
        "Reset all demo XP, missions, activity and claimed rewards?"
      )
    ) {
      return;
    }

    resetLevelRewards();

    daily.reset();

    try {
      localStorage.removeItem(WATCH_KEY);
    } catch {
      // Continue resetting in-memory state.
    }

    watchRef.current = 0;

    setWatchUntil(0);

    resetXP();

    clearActivities();

    setGameTransfer(null);

    setTransferring(false);

    setPage("dashboard");
  };

  /* =========================================
     APPLICATION INTERFACE
     ========================================= */

  return (
    <main
      className={`app-shell position-relative nav-shell ${
        page === "game" ? "nav-game" : ""
      }`}
    >
      <div
        className="nav-scroll-area"
        ref={scrollArea}
        onScroll={handleScroll}
      >
        <div className="dashboard-layout">

          {/* XP CATCHER GAME */}

          {page === "game" ? (
            <Suspense
              fallback={
                <div
                  role="status"
                  style={{
                    padding: "40px",
                    textAlign: "center",
                    color: "#f5c45e"
                  }}
                >
                  Loading XP Catcher...
                </div>
              }
            >
              <XPCatcher
                onBack={() => navigate("dashboard")}
                onReward={handleGameReward}
                onComplete={(score) =>
                  daily.mark(
                    "first",
                    ...(score >= 80 ? ["score"] : [])
                  )
                }
              />
            </Suspense>
          ) : (
            <>

              {/* MAIN DASHBOARD */}

              {page === "dashboard" && (
                <DashboardStates>
                  {(empty) => (
                    <Dashboard
                      levelInfo={levelInfo}

                      activities={
                        empty ? [] : activities
                      }

                      onPlay={() => navigate("game")}

                      onActivity={() =>
                        navigate("activity")
                      }

                      onLevels={() =>
                        navigate("levels")
                      }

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
                    />
                  )}
                </DashboardStates>
              )}

              {/* RECENT ACTIVITY */}

              {page === "activity" && (
                <RecentActivity
                  activities={activities}
                  full
                  onEarn={() => navigate("game")}
                />
              )}

              {/* LEVEL ROADMAP */}

              {page === "levels" && (
                <LevelRoadmap
                  currentLevel={levelInfo.current.level}
                  totalXP={totalXP}
                />
              )}

              {/* DEMO TOOLS */}

              {new URLSearchParams(
                window.location.search
              ).has("demo") && (
                <div className="demo-tools">
                  <span>
                    Demo Progress:{" "}
                    {totalXP.toLocaleString()} XP
                  </span>

                  <button
                    type="button"
                    onClick={resetDemo}
                  >
                    Reset Demo Progress
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* BOTTOM NAVIGATION */}

      {page !== "game" && (
        <footer
          className={`nav-dock ${
            dockHidden ? "dock-hidden" : ""
          }`}
          onFocusCapture={() => setDockHidden(false)}
        >
          <BottomNav
            page={page}
            onNavigate={navigate}
          />
        </footer>
      )}

      {/* LEVEL-UP CELEBRATION */}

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
