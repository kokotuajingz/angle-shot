import type { Shot } from './game.ts';
import type { Point } from './math.ts';

export const throwDuration = (reduced: boolean) => reduced ? 0 : 180;

export function flightDuration(origin: Point, shot: Shot) {
  const distance = Math.hypot(shot.point.x - origin.x, shot.point.y - origin.y);
  return Math.min(1500, 600 + distance * 1.15);
}

export function flightPoint(origin: Point, impact: Point, progress: number): Point {
  if (progress >= 1) return impact;
  return { x: origin.x + (impact.x - origin.x) * progress,
    y: origin.y + (impact.y - origin.y) * progress };
}

export function targetPass(origin: Point, shot: Shot, target: Point) {
  const x = target.x - origin.x;
  const y = target.y - origin.y;
  const distance = Math.hypot(shot.point.x - origin.x, shot.point.y - origin.y);
  const progress = (x * shot.ray.x + y * shot.ray.y) / distance;
  return { progress, clearance: Math.abs(x * shot.ray.y - y * shot.ray.x) };
}
