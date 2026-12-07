
export const LEVELS = [
  { level: 1, minXP: 0, name: "Starter", reward: "Starter Badge" },
  { level: 2, minXP: 1000, name: "Explorer", reward: "50 VEs" },
  { level: 3, minXP: 3000, name: "Achiever", reward: "100 VEs" },
  { level: 4, minXP: 5000, name: "Champion", reward: "10 Gems" },
  { level: 5, minXP: 8000, name: "Elite", reward: "500 VEs" },
  { level: 6, minXP: 12000, name: "Master", reward: "500 VEs + 25 Gems" },
  { level: 7, minXP: 17000, name: "Legend", reward: "Premium Badge" },
  { level: 8, minXP: 23000, name: "Ultimate", reward: "750 VEs" }
];

export function getLevelInfo(totalXP) {
  const xp = Math.max(0, Number(totalXP) || 0);

  let currentIndex = 0;

  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXP) {
      currentIndex = i;
    }
  }

  const current = LEVELS[currentIndex];
  const next = LEVELS[currentIndex + 1] || null;

  const earnedInLevel = xp - current.minXP;
  const levelRange = next ? next.minXP - current.minXP : 0;

  const progress = next
    ? Math.min(100, (earnedInLevel / levelRange) * 100)
    : 100;

  return {
    current,
    next,
    totalXP: xp,
    progress,
    remainingXP: next ? Math.max(0, next.minXP - xp) : 0,
    isMaxLevel: !next
  };
}
