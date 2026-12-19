import type { Shot } from './game.ts';
import type { Level, World } from './levels.ts';

export interface Completion {
  readonly score: number;
  readonly stars: number;
}

export interface CampaignProgress {
  records: Record<string, Completion>;
  unlockedCount: number;
}

const starsFor = { PERFECT: 3, GREAT: 2, GOOD: 1 };

export function createCampaign(levels: Level[], preview = false, saved?: CampaignProgress) {
  const records: (Completion | undefined)[] = levels.map(() => undefined);
  let frontier = 0;

  function restore(progress?: CampaignProgress) {
    for (const [index, level] of levels.entries()) records[index] = progress?.records[level.id];
    frontier = (progress?.unlockedCount ?? 1) - 1;
  }

  restore(saved);

  function unlocked(index: number) {
    return index >= 0 && index < levels.length && (preview || index <= frontier);
  }

  function complete(index: number, shots: Shot[]) {
    if (!unlocked(index) || shots.length !== levels[index].targets.length) return;
    let stars = 3;
    let score = 0;
    for (const shot of shots) {
      if (shot.rating === 'MISS' || shot.rating === 'BLOCKED') return;
      stars = Math.min(stars, starsFor[shot.rating]);
      score += shot.score;
    }

    const previous = records[index];
    records[index] = {
      stars: Math.max(stars, previous?.stars ?? 0),
      score: Math.max(score / shots.length, previous?.score ?? 0),
    };
    if (index === frontier) frontier++;
    return { firstClear: previous === undefined, stars, score: score / shots.length };
  }

  function summary(world?: World) {
    const entries = levels.flatMap((level, index) => !world || level.world === world ? [records[index]] : []);
    return {
      completed: entries.filter(Boolean).length,
      total: entries.length,
      stars: entries.reduce((total, entry) => total + (entry?.stars ?? 0), 0),
      maxStars: entries.length * 3,
    };
  }

  return { unlocked, complete, restore, record: (index: number) => records[index], summary };
}

export type Campaign = ReturnType<typeof createCampaign>;
