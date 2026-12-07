
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { getLevelInfo, LEVELS } from "../data/levels";
import { isLevelRewardClaimed } from "../utils/levelRewards";

const STORAGE_KEY = "veloop-demo-xp-v1";
const INITIAL_XP = 6420;

const INITIAL_LEVEL =
  getLevelInfo(INITIAL_XP).current.level;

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

function getPendingRewards(xp) {
  const currentLevel = getLevelInfo(xp).current.level;

  return LEVELS.filter(
    (level) =>
      level.level > INITIAL_LEVEL &&
      level.level <= currentLevel &&
      !isLevelRewardClaimed(level.level)
  ).sort((a, b) => a.level - b.level);
}

function saveXP(xp) {
  try {
    localStorage.setItem(STORAGE_KEY, String(xp));
  } catch {
    // Storage may be unavailable.
  }
}

export default function useXPProgress() {
  const [totalXP, setTotalXP] = useState(readSavedXP);

  const [levelUp, setLevelUp] = useState(
    () => getPendingRewards(readSavedXP())[0] || null
  );

  const xpRef = useRef(totalXP);

  useEffect(() => {
    saveXP(totalXP);
  }, [totalXP]);

  const addXP = useCallback((amount) => {
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return;
    }

    const next = xpRef.current + amount;

    if (!Number.isSafeInteger(next)) return;

    xpRef.current = next;

    saveXP(next);
    setTotalXP(next);

    const pending = getPendingRewards(next);

    setLevelUp(pending[0] || null);
  }, []);

  const resetXP = useCallback(() => {
    xpRef.current = INITIAL_XP;

    saveXP(INITIAL_XP);
    setTotalXP(INITIAL_XP);
    setLevelUp(null);
  }, []);

  const closeLevelUp = useCallback(() => {
    const pending = getPendingRewards(xpRef.current);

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
