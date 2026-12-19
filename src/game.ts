import { angleError, cast, direction } from './math.ts';
import type { ShotField } from './levels.ts';

export function fire(level: ShotField, angle: number) {
  const ray = direction(level.reference + angle);
  const impact = cast(level.origin, ray, level.target, level.walls);
  const error = angleError(angle, level.targetAngle, level.limit);
  const score = impact.outcome === 'HIT' ? Math.max(0, 100 - error * 5) : 0;
  const rating = impact.outcome !== 'HIT' ? impact.outcome
    : error <= 1 ? 'PERFECT' : error <= 5 ? 'GREAT' : 'GOOD';
  return { ...impact, angle, ray, error, score, rating } as const;
}

export type Shot = ReturnType<typeof fire>;
