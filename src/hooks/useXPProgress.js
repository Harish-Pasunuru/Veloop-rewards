
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { getLevelInfo, LEVELS } from "../data/levels";
import { isLevelRewardClaimed } from "../utils/levelRewards";

const STORAGE_KEY = "veloop-demo-xp-v1";
const PENDING_KEY = "veloop-pending-levels-v1";
const INITIAL_XP = 6420;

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

function saveXP(xp) {
  try {
    localStorage.setItem(STORAGE_KEY, String(xp));
  } catch {
    // Storage may be unavailable.
  }
}

function readPendingLevels() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(PENDING_KEY) || "[]"
    );

    return Array.isArray(saved)
      ? saved.filter(Number.isSafeInteger)
      : [];
  } catch {
    return [];
  }
}

function savePendingLevels(levels) {
  try {
    localStorage.setItem(
      PENDING_KEY,
      JSON.stringify(levels)
    );
  } catch {
    // Storage may be unavailable.
  }
}

function getPendingRewards(xp, pendingLevels) {
  const currentLevel = getLevelInfo(xp).current.level;

  return LEVELS.filter(
    (level) =>
      level.level > 1 &&
      level.level <= currentLevel &&
      pendingLevels.includes(level.level) &&
      !isLevelRewardClaimed(level.level)
  ).sort((a, b) => a.level - b.level);
}

export default function useXPProgress() {
  const [initial] = useState(() => ({
    xp: readSavedXP(),
    pending: readPendingLevels(),
  }));

  const [totalXP, setTotalXP] = useState(initial.xp);

  const xpRef = useRef(initial.xp);
  const pendingRef = useRef(initial.pending);

  const [levelUp, setLevelUp] = useState(
    () =>
      getPendingRewards(
        initial.xp,
        initial.pending
      )[0] || null
  );

  useEffect(() => {
    saveXP(totalXP);
  }, [totalXP]);

  const addXP = useCallback((amount) => {
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return;
    }

    const previousXP = xpRef.current;
    const nextXP = previousXP + amount;

    if (!Number.isSafeInteger(nextXP)) return;

    const previousLevel =
      getLevelInfo(previousXP).current.level;

    const nextLevel =
      getLevelInfo(nextXP).current.level;

    const unlockedLevels = LEVELS.filter(
      (level) =>
        level.level > previousLevel &&
        level.level <= nextLevel &&
        !isLevelRewardClaimed(level.level)
    ).map((level) => level.level);

    pendingRef.current = [
      ...new Set([
        ...pendingRef.current,
        ...unlockedLevels,
      ]),
    ].sort((a, b) => a - b);

    savePendingLevels(pendingRef.current);

    xpRef.current = nextXP;

    saveXP(nextXP);
    setTotalXP(nextXP);

    const pending = getPendingRewards(
      nextXP,
      pendingRef.current
    );

    setLevelUp(pending[0] || null);
  }, []);

  const resetXP = useCallback(() => {
    xpRef.current = INITIAL_XP;
    pendingRef.current = [];

    savePendingLevels([]);
    saveXP(INITIAL_XP);

    setTotalXP(INITIAL_XP);
    setLevelUp(null);
  }, []);

  const closeLevelUp = useCallback(() => {
    pendingRef.current = pendingRef.current.filter(
      (level) => !isLevelRewardClaimed(level)
    );

    savePendingLevels(pendingRef.current);

    const pending = getPendingRewards(
      xpRef.current,
      pendingRef.current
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
