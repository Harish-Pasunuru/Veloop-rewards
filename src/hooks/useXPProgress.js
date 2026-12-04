
import { useCallback, useEffect, useRef, useState } from "react";
import { getLevelInfo } from "../data/levels";

const STORAGE_KEY = "veloop-demo-xp-v1";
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

export default function useXPProgress() {
  const [totalXP, setTotalXP] = useState(readSavedXP);
  const [levelUp, setLevelUp] = useState(null);
  const xpRef = useRef(totalXP);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(totalXP));
    } catch {
      // Storage is optional for this demo.
    }
  }, [totalXP]);

  const addXP = useCallback((amount) => {
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return;
    }

    const previous = xpRef.current;
    const next = previous + amount;

    if (!Number.isSafeInteger(next)) return;

    const oldLevel = getLevelInfo(previous).current.level;
    const newLevel = getLevelInfo(next).current;

    xpRef.current = next;
    setTotalXP(next);

    if (newLevel.level > oldLevel) {
      setLevelUp(newLevel);
    }
  }, []);

  const resetXP = useCallback(() => {
    xpRef.current = INITIAL_XP;
    setTotalXP(INITIAL_XP);
    setLevelUp(null);
  }, []);

  const closeLevelUp = useCallback(() => {
    setLevelUp(null);
  }, []);

  return {
    totalXP,
    levelInfo: getLevelInfo(totalXP),
    addXP,
    resetXP,
    levelUp,
    closeLevelUp
  };
}