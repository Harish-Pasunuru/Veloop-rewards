
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  getLevelInfo,
  LEVELS,
} from "../data/levels";

import {
  isLevelRewardClaimed,
} from "../utils/levelRewards";

const STORAGE_KEY = "veloop-demo-xp-v1";
const INITIAL_XP = 6420;

const INITIAL_LEVEL =
  getLevelInfo(INITIAL_XP).current.level;

// Read saved XP
function readSavedXP() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === null) return INITIAL_XP;

    const xp = Number(saved);

    return Number.isSafeInteger(xp) && xp >= 0
      ? xp
      : INITIAL_XP;
  } catch {
    return INITIAL_XP;
  }
}

// Find unlocked but unclaimed rewards
function getPendingRewards(xp) {
  const currentLevel = getLevelInfo(xp).current.level;

  return LEVELS.filter(
    (level) =>
      level.level > INITIAL_LEVEL &&
      level.level <= currentLevel &&
      !isLevelRewardClaimed(level.level)
  ).sort((a, b) => a.level - b.level);
}

// Save XP immediately
function saveXP(xp) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      String(xp)
    );
  } catch {
    // Storage is optional for this demo.
  }
}

export default function useXPProgress() {
  const [totalXP, setTotalXP] =
    useState(readSavedXP);

  const [levelUp, setLevelUp] = useState(
    () => getPendingRewards(readSavedXP())[0] || null
  );

  const xpRef = useRef(totalXP);

  // Maintain persistent XP
  useEffect(() => {
    saveXP(totalXP);
  }, [totalXP]);

  // Award XP and detect new milestones
  const addXP = useCallback((amount) => {
    if (
      !Number.isSafeInteger(amount) ||
      amount <= 0
    ) {
      return;
    }

    const previous = xpRef.current;
    const next = previous + amount;

    if (!Number.isSafeInteger(next)) return;

    const oldLevel =
      getLevelInfo(previous).current.level;

    const newLevel =
      getLevelInfo(next).current.level;

    xpRef.current = next;

    // Save before updating the interface
    saveXP(next);

    setTotalXP(next);

    // Detect newly unlocked rewards
    if (newLevel > oldLevel) {
      const pending = getPendingRewards(next);

      setLevelUp(pending[0] || null);
    }
  }, []);

  // Reset demo progress
  const resetXP = useCallback(() => {
    xpRef.current = INITIAL_XP;

    saveXP(INITIAL_XP);

    setTotalXP(INITIAL_XP);
    setLevelUp(null);
  }, []);

  // Close celebration and check remaining rewards
  const closeLevelUp = useCallback(() => {
    const pending = getPendingRewards(
      xpRef.current
    );

    setLevelUp(pending[0] || null);
  }, []);

  return {
    totalXP,
    levelInfo: getLevelInfo(totalXP),
    addXP,
    resetXP,
    levelUp,
    closeLevelUp,
  };
}
