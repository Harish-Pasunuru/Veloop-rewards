
const KEY = "veloop-level-rewards-v1";

export function getClaimedRewards() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(KEY) || "{}"
    );

    return saved && typeof saved === "object"
      && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

export function isLevelRewardClaimed(levelNumber) {
  return Object.hasOwn(
    getClaimedRewards(),
    String(levelNumber)
  );
}

export function claimLevelReward(level) {
 if (
  !level ||
  !Number.isInteger(level.level) ||
  level.level < 1 ||
  typeof level.reward !== "string" ||
  !level.reward.trim()
) {
  return false;
}

  const rewards = getClaimedRewards();
  const id = String(level.level);

  if (Object.hasOwn(rewards, id)) {
    return false;
  }

  const reward = level.reward;

  const coins = Number(
    reward.match(/(\d+)\s*VEs/i)?.[1] || 0
  );

  const gems = Number(
    reward.match(/(\d+)\s*Gems/i)?.[1] || 0
  );

  rewards[id] = {
    level: level.level,
    name: level.name,
    reward,
    coins,
    gems,
    claimedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(
      KEY,
      JSON.stringify(rewards)
    );

    return true;
  } catch {
    return false;
  }
}

export function getRewardBalance() {
  return Object.values(getClaimedRewards()).reduce(
    (total, reward) => ({
      coins: total.coins + (Number(reward.coins) || 0),
      gems: total.gems + (Number(reward.gems) || 0),
    }),
    { coins: 0, gems: 0 }
  );
}

export function resetLevelRewards() {
  localStorage.removeItem(KEY);
}
