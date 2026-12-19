import { fire } from './game.ts';
import type { Shot } from './game.ts';
import { fieldFor, levels } from './levels.ts';
import type { ShotField } from './levels.ts';
import { along, direction, HEIGHT, normalize, WIDTH } from './math.ts';
import type { Wall } from './math.ts';

export const ENDLESS_LIVES = 3;
export const GENERATION_ATTEMPTS = 8;

const fromStage = (number: number, target = 0) => fieldFor(levels[number - 1], target);
const early = [2, 3, 4, 5].map(number => fromStage(number));
const intermediate = [13, 14, 15, 16, 17, 18].map(number => fromStage(number));
const advanced = [
  [fromStage(20), fromStage(22), fromStage(23, 1), fromStage(24, 2)],
  [fromStage(25), fromStage(26)],
  [fromStage(28, 1), fromStage(29), fromStage(30, 2)],
  [fromStage(27), fromStage(30)],
];

export function endlessTier(successes: number) {
  return successes < 5 ? 'early' : successes < 12 ? 'intermediate' : 'advanced';
}

function singleTarget(field: ShotField): ShotField {
  return {
    ...field, briefing: undefined,
    targets: [{ targetAngle: field.targetAngle, target: field.target }],
  };
}

export function validChallenge(field: ShotField) {
  const { origin, target, walls, targetAngle, limit } = field;
  if (!Number.isInteger(targetAngle) || targetAngle < 0 || targetAngle > limit) return false;
  if (!(origin.x >= 0 && origin.x <= WIDTH && origin.y >= 0 && origin.y <= HEIGHT
    && target.radius > 0 && target.x - target.radius >= 0 && target.x + target.radius <= WIDTH
    && target.y - target.radius >= 0 && target.y + target.radius <= HEIGHT)) return false;
  const distance = Math.hypot(target.x - origin.x, target.y - origin.y);
  if (distance <= target.radius || walls.some(wall =>
    wall.x < 0 || wall.y < 0 || wall.width <= 0 || wall.height <= 0
    || wall.x + wall.width > WIDTH || wall.y + wall.height > HEIGHT
    || (origin.x >= wall.x && origin.x <= wall.x + wall.width
      && origin.y >= wall.y && origin.y <= wall.y + wall.height)
    || Math.hypot(target.x - Math.max(wall.x, Math.min(target.x, wall.x + wall.width)),
      target.y - Math.max(wall.y, Math.min(target.y, wall.y + wall.height))) <= target.radius)) return false;
  if (fire(field, targetAngle).rating !== 'PERFECT') return false;

  // Require a small band of integer hits, including across the 0°/360° seam.
  let neighbors = 0;
  for (let offset = -2; offset <= 2; offset++) {
    const angle = limit === 360 ? normalize(targetAngle + offset) : targetAngle + offset;
    if (angle >= 0 && angle <= limit && fire(field, angle).outcome === 'HIT') neighbors++;
  }
  if (neighbors < 3) return false;
  if (!walls.length) return true;

  // An obstacle template must remove a viable integer approach to this crystal.
  const tolerance = Math.ceil(Math.asin(target.radius / distance) * 180 / Math.PI);
  const open = { ...field, walls: [] };
  for (let offset = -tolerance; offset <= tolerance; offset++) {
    const angle = limit === 360 ? normalize(targetAngle + offset) : targetAngle + offset;
    if (angle >= 0 && angle <= limit && fire(open, angle).outcome === 'HIT'
      && fire(field, angle).outcome === 'BLOCKED') return true;
  }
  return false;
}

function vary(template: ShotField, tier: ReturnType<typeof endlessTier>, random: () => number) {
  const integer = (spread: number) => Math.floor(random() * (spread * 2 + 1)) - spread;
  const rotate = tier !== 'early' && random() < .5;
  const dx = integer(34), dy = integer(28);
  const origin = {
    x: (rotate ? WIDTH - template.origin.x : template.origin.x) + dx,
    y: (rotate ? HEIGHT - template.origin.y : template.origin.y) + dy,
  };
  const walls: Wall[] = template.walls.map(wall => ({
    ...wall,
    x: (rotate ? WIDTH - wall.x - wall.width : wall.x) + dx,
    y: (rotate ? HEIGHT - wall.y - wall.height : wall.y) + dy,
  }));
  const reference = normalize(template.reference + (rotate ? 180 : 0));
  const targetAngle = template.targetAngle === 360 ? 360
    : Math.max(0, Math.min(template.limit, template.targetAngle + integer(walls.length ? 3 : 8)));
  const distance = Math.hypot(template.target.x - template.origin.x, template.target.y - template.origin.y)
    + integer(walls.length ? 10 : 35);
  const radius = Math.max(tier === 'early' ? 37 : 23, template.target.radius + integer(3));
  const target = { ...along(origin, direction(reference + targetAngle), distance), radius };
  return singleTarget({ ...template, origin, reference, targetAngle, target, walls });
}

const fallbackFor = [early[0], intermediate[0], fromStage(20), fromStage(26), fromStage(29), fromStage(27)]
  .map(singleTarget);
if (!fallbackFor.every(validChallenge)) throw new Error('Invalid Endless fallback');

export function generateChallenge(successes: number, random = Math.random) {
  const tier = endlessTier(successes);
  const slot = (successes - 12) % advanced.length;
  const pool = tier === 'early' ? early : tier === 'intermediate' ? intermediate : advanced[slot];
  for (let attempt = 0; attempt < GENERATION_ATTEMPTS; attempt++) {
    const candidate = vary(pool[Math.floor(random() * pool.length)], tier, random);
    if (validChallenge(candidate)) return candidate;
  }
  return fallbackFor[tier === 'early' ? 0 : tier === 'intermediate' ? 1 : slot + 2];
}

export function createEndless() {
  let lives = ENDLESS_LIVES;
  let score = 0;
  let hits = 0;
  let streak = 0;
  let bestStreak = 0;
  let totalError = 0;
  let pending = false;

  return {
    record(shot: Shot) {
      if (!lives || pending) return;
      if (shot.outcome === 'HIT') {
        lives = ENDLESS_LIVES;
        score += shot.score;
        hits++;
        streak++;
        bestStreak = Math.max(bestStreak, streak);
        totalError += shot.error;
        pending = true;
      } else {
        lives--;
        streak = 0;
      }
    },
    advance() {
      if (!pending) return false;
      pending = false;
      return true;
    },
    summary: () => ({ lives, score, hits, streak, bestStreak, averageError: hits ? totalError / hits : null }),
  };
}
