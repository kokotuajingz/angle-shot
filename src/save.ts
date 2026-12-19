import type { CampaignProgress, Completion } from './campaign.ts';

export const SAVE_KEY = 'angle-shot:save';
const VERSION = 1;

interface Settings {
  sound: boolean;
  reducedMotion: boolean;
}

interface SaveData {
  version: typeof VERSION;
  campaign: CampaignProgress;
  endless: { highScore: number; bestStreak: number };
  settings: Settings;
}

type SaveStorage = Pick<Storage, 'getItem' | 'setItem'>;

function object(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown> : {};
}

function isScore(value: unknown, max = Number.MAX_SAFE_INTEGER): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= max;
}

function campaignProgress(ids: string[], records: CampaignProgress['records']) {
  const firstUncleared = ids.findIndex(id => !records[id]);
  return { records, unlockedCount: firstUncleared < 0 ? ids.length : firstUncleared + 1 };
}

function validate(value: unknown, ids: string[], reducedMotion: boolean): SaveData {
  const root = object(value);
  const compatible = root.version === VERSION ? root : {};
  const saved = object(object(compatible.campaign).records);
  const records: CampaignProgress['records'] = {};
  for (const id of ids) {
    const record = object(saved[id]);
    if (isScore(record.score, 100) && typeof record.stars === 'number'
      && Number.isInteger(record.stars) && record.stars >= 1 && record.stars <= 3) {
      records[id] = { score: record.score, stars: record.stars };
    }
  }
  const endless = object(compatible.endless);
  const settings = object(compatible.settings);
  return {
    version: VERSION,
    campaign: campaignProgress(ids, records),
    endless: {
      highScore: isScore(endless.highScore) ? endless.highScore : 0,
      bestStreak: isScore(endless.bestStreak) && Number.isSafeInteger(endless.bestStreak) ? endless.bestStreak : 0,
    },
    settings: {
      sound: typeof settings.sound === 'boolean' ? settings.sound : true,
      reducedMotion: typeof settings.reducedMotion === 'boolean' ? settings.reducedMotion : reducedMotion,
    },
  };
}

export function openSave(ids: string[], reducedMotion: boolean, storageFor = () => globalThis.localStorage as SaveStorage) {
  let storage: SaveStorage | undefined;
  try { storage = storageFor(); } catch { /* The accessor itself can be blocked. */ }
  let memory = validate(undefined, ids, reducedMotion);

  function read() {
    if (!storage) return memory;
    try {
      const text = storage.getItem(SAVE_KEY);
      if (text === null) return memory;
      let value: unknown;
      try { value = JSON.parse(text); } catch { return memory; }
      const version = object(value).version;
      if (typeof version === 'number' && version > VERSION) {
        storage = undefined; // Do not overwrite a save from a newer build.
        return memory;
      }
      return validate(value, ids, reducedMotion);
    } catch {
      storage = undefined;
      return memory;
    }
  }

  memory = read();

  function update(change: (data: SaveData) => SaveData) {
    // Read the newest saved records before applying the current attempt.
    memory = change(read());
    try { storage?.setItem(SAVE_KEY, JSON.stringify(memory)); } catch { storage = undefined; }
    return memory;
  }

  return {
    data: () => memory,
    recordStage(id: string, result: Completion) {
      return update(data => {
        const before = data.campaign.records[id];
        const records = { ...data.campaign.records, [id]: {
          score: Math.max(before?.score ?? 0, result.score),
          stars: Math.max(before?.stars ?? 0, result.stars),
        } };
        return { ...data, campaign: campaignProgress(ids, records) };
      });
    },
    recordEndless(score: number, streak: number) {
      return update(data => ({ ...data, endless: {
        highScore: Math.max(data.endless.highScore, score),
        bestStreak: Math.max(data.endless.bestStreak, streak),
      } }));
    },
    settings(patch: Partial<Settings>) {
      return update(data => ({ ...data, settings: { ...data.settings, ...patch } }));
    },
    resetProgress() {
      return update(data => ({
        ...data, campaign: campaignProgress(ids, {}), endless: { highScore: 0, bestStreak: 0 },
      }));
    },
  };
}
