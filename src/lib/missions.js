const KEY = "nuaura_missions";

function todayKey() {
  return new Date().toISOString().split("T")[0];
}

function getData() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY)) || {};
    if (data.date !== todayKey()) {
      return { date: todayKey(), claimed: [] };
    }
    return data;
  } catch {
    return { date: todayKey(), claimed: [] };
  }
}

function saveData(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function getMissionProgress() {
  return getData();
}

export function trackMission(trackKey, value = 1) {
  const data = getData();
  if (trackKey === "gamesPlayed") {
    data[trackKey] = (data[trackKey] || 0) + 1;
  } else {
    data[trackKey] = Math.max(data[trackKey] || 0, value);
  }
  saveData(data);
  return data;
}

export function claimMission(missionId) {
  const data = getData();
  if (!data.claimed.includes(missionId)) {
    data.claimed.push(missionId);
    saveData(data);
  }
  return data;
}

export function getClaimedCount() {
  return getData().claimed?.length || 0;
}