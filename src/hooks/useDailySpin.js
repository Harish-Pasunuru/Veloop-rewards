
import { useState, useEffect } from "react";

const KEY = "veloop-daily-spin-v1";
const PENDING_KEY = "veloop-spin-pending-v1";

export const SPIN_VALUES = [
  10, 20, 25, 30, 40, 50, 75, 100
];

function today() {
  return new Date().toDateString();
}

export function getDailyReward() {
  const now = new Date();

  const dayNumber = Math.floor(
    Date.UTC(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ) / 86400000
  );

  return SPIN_VALUES[
    dayNumber % SPIN_VALUES.length
  ];
}

function readClaim() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export default function useDailySpin() {
  const [claimedDate, setClaimedDate] =
    useState(readClaim);

  const [date, setDate] = useState(today);

  useEffect(() => {
    const timer = setInterval(() => {
      setDate(today());
      setClaimedDate(readClaim());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const claim = (amount) => {
    const currentDate = today();

    if (readClaim() === currentDate) return false;

    if (amount !== getDailyReward()) return false;

    try {
      localStorage.setItem(KEY, currentDate);
      localStorage.removeItem(PENDING_KEY);

      setClaimedDate(currentDate);

      return true;
    } catch {
      return false;
    }
  };

  const reset = () => {
    try {
      localStorage.removeItem(KEY);
      localStorage.removeItem(PENDING_KEY);
      setClaimedDate(null);
    } catch {
      // Storage unavailable.
    }
  };

  return {
    claimed: claimedDate === date,
    claim,
    reset
  };
}
