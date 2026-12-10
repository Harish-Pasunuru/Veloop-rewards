
import { useEffect, useState } from "react";

const STORAGE_KEY = "veloop-demo-activity-v1";
const MAX_ENTRIES = 100;

function isToday(timestamp) {
  return (
    new Date(timestamp).toDateString() ===
    new Date().toDateString()
  );
}

// Prevent duplicate level milestones
function removeDuplicateLevels(entries) {
  const seenLevels = new Set();

  return entries.filter(entry => {
    if (entry.type !== "level") return true;

    const match = entry.title.match(
      /^Level\s+(\d+)\s+Unlocked$/i
    );

    const level = entry.level ?? (
      match ? Number(match[1]) : null
    );

    if (level === null) return true;

    if (seenLevels.has(level)) return false;

    seenLevels.add(level);

    return true;
  });
}

// Preserve every activity from today.
// Limit older activity history.
function limitHistory(entries) {
  return entries.filter((entry, index) => {
    if (isToday(entry.createdAt)) return true;

    return index < MAX_ENTRIES;
  });
}

function readActivities() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(saved)) return [];

    const validEntries = saved.filter(
      entry =>
        entry &&
        typeof entry === "object" &&
        typeof entry.createdAt === "string" &&
        typeof entry.title === "string" &&
        Number.isFinite(
          new Date(entry.createdAt).getTime()
        )
    );

    return limitHistory(
      removeDuplicateLevels(validEntries)
    );
  } catch {
    return [];
  }
}

export default function useActivityHistory() {
  const [activities, setActivities] =
    useState(readActivities);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(activities)
      );
    } catch {
      // Continue using in-memory activity state.
    }
  }, [activities]);

  const addActivities = entries => {
    const timestamp = new Date().toISOString();

    const newEntries = entries.map(entry => ({
      ...entry,

      id:
        globalThis.crypto?.randomUUID?.() ??
        `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}`,

      createdAt: timestamp
    }));

    setActivities(previous =>
      limitHistory(
        removeDuplicateLevels([
          ...newEntries,
          ...previous
        ])
      )
    );
  };

  const clearActivities = () => {
    setActivities([]);
  };

  return {
    activities,
    addActivities,
    clearActivities
  };
}
