import { useEffect, useState } from "react";

const STORAGE_KEY = "veloop-demo-activity-v1";
const MAX_ENTRIES = 100;

// Prevent duplicate level milestones
function removeDuplicateLevels(entries) {
  const seenLevels = new Set();

  return entries.filter((entry) => {
    if (entry.type !== "level") return true;

    const match = entry.title.match(
      /^Level\s+(\d+)\s+Unlocked$/i
    );

    if (!match) return true;

    const level = Number(match[1]);

    if (seenLevels.has(level)) return false;

    seenLevels.add(level);
    return true;
  });
}

function readActivities() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(saved)) return [];

    const validEntries = saved.filter(
      (entry) =>
        entry &&
        typeof entry === "object" &&
        typeof entry.createdAt === "string" &&
        typeof entry.title === "string"
    );

    return removeDuplicateLevels(validEntries)
      .slice(0, MAX_ENTRIES);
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
      // The demo works even if storage is unavailable.
    }
  }, [activities]);

  const addActivities = (entries) => {
    const timestamp = new Date().toISOString();

    const newEntries = entries.map((entry) => ({
      ...entry,
      id:
        globalThis.crypto?.randomUUID?.() ??
        `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}`,
      createdAt: timestamp
    }));

    setActivities((previous) =>
      removeDuplicateLevels([
        ...newEntries,
        ...previous
      ]).slice(0, MAX_ENTRIES)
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