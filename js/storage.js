// localStorage-თან მუშაობის მოდული
const STORAGE_KEYS = {
  PROFILE: 'nightdrive_player_profile',
  SETUP: 'nightdrive_selected_setup',
  SCORES: 'nightdrive_user_scores'
};

function readStorage(key, fallbackValue) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallbackValue;
  } catch (err) {
    console.error('localStorage წაკითხვის შეცდომა:', err);
    return fallbackValue;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error('localStorage შენახვის შეცდომა:', err);
    return false;
  }
}

function getSavedProfile() {
  return readStorage(STORAGE_KEYS.PROFILE, null);
}

function savePlayerProfile(profile) {
  return writeStorage(STORAGE_KEYS.PROFILE, profile);
}

function getSavedSetup() {
  return readStorage(STORAGE_KEYS.SETUP, {
    carId: 'subaru-wrx',
    difficultyId: 'medium'
  });
}

function saveSelectedSetup(carId, difficultyId) {
  return writeStorage(STORAGE_KEYS.SETUP, { carId, difficultyId });
}

function getUserScores() {
  const scores = readStorage(STORAGE_KEYS.SCORES, []);
  return Array.isArray(scores) ? scores : [];
}

function saveRaceResult(entry) {
  const current = getUserScores();
  const updated = [...current, entry];
  writeStorage(STORAGE_KEYS.SCORES, updated);
  return updated;
}

function clearUserScores() {
  try {
    localStorage.removeItem(STORAGE_KEYS.SCORES);
    return true;
  } catch (err) {
    console.error('შედეგების წაშლის შეცდომა:', err);
    return false;
  }
}

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return `${mm}:${ss}`;
}
