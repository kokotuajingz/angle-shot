import assert from 'node:assert/strict';
import test from 'node:test';
import { createCampaign } from '../src/campaign.ts';
import { fire } from '../src/game.ts';
import { fieldFor, levels, worlds } from '../src/levels.ts';
import { HEIGHT, WIDTH } from '../src/math.ts';

const solutions = level => level.targets.map((entry, index) => fire(fieldFor(level, index), entry.targetAngle));

test('five worlds contain six unique, fully in-bounds levels with integer three-star routes', () => {
  assert.deepEqual(worlds.map(world => levels.filter(level => level.world === world).length), [6, 6, 6, 6, 6]);
  assert.equal(new Set(levels.map(level => level.id)).size, 30);
  for (const level of levels) {
    assert.ok(level.concept);
    assert.ok(level.origin.x > 0 && level.origin.x < WIDTH && level.origin.y > 0 && level.origin.y < HEIGHT);
    for (const wall of level.walls) {
      assert.ok(wall.width > 0 && wall.height > 0 && wall.x >= 0 && wall.y >= 0
        && wall.x + wall.width <= WIDTH && wall.y + wall.height <= HEIGHT);
      assert.ok(level.origin.x < wall.x || level.origin.x > wall.x + wall.width
        || level.origin.y < wall.y || level.origin.y > wall.y + wall.height);
    }
    for (const [index, entry] of level.targets.entries()) {
      const field = fieldFor(level, index);
      const { x, y, radius } = entry.target;
      assert.ok(radius > 0 && x - radius >= 0 && x + radius <= WIDTH && y - radius >= 0 && y + radius <= HEIGHT);
      const available = Array.from({ length: level.limit + 1 }, (_, angle) => fire(field, angle));
      assert.ok(available.some(shot => shot.outcome === 'HIT'), `${level.id}, crystal ${index + 1} has an integer hit`);
      assert.ok(available.some(shot => shot.rating === 'PERFECT'), `${level.id}, crystal ${index + 1} has an integer perfect hit`);
      assert.equal(available[entry.targetAngle]?.score, 100, `${level.id} centerline is clear and integral`);
    }
  }
});

test('a full-turn target accepts both endpoints with the same accuracy', () => {
  const field = fieldFor(levels.find(level => level.id === 'homeward-orbit'));
  const noTurn = fire(field, 0), full = fire(field, 360);
  assert.deepEqual(noTurn.point, full.point);
  assert.equal(noTurn.score, full.score);
  assert.equal(full.rating, 'PERFECT');
});

test('one star unlocks exactly one stage, replays preserve best records, and a new session starts fresh', () => {
  const campaign = createCampaign(levels);
  assert.ok(campaign.unlocked(0));
  assert.ok(!campaign.unlocked(1));
  assert.equal(campaign.complete(1, solutions(levels[1])), undefined);
  campaign.complete(0, solutions(levels[0]));
  const first = fieldFor(levels[1]);
  assert.equal(fire(first, first.targetAngle + 6).rating, 'GOOD');
  assert.equal(campaign.complete(1, [fire(first, first.targetAngle + 6)]).stars, 1);
  assert.ok(campaign.unlocked(2));
  assert.ok(!campaign.unlocked(3));
  campaign.complete(1, [fire(first, first.targetAngle)]);
  assert.deepEqual(campaign.record(1), { score: 100, stars: 3 });
  assert.equal(campaign.complete(1, [fire(first, first.targetAngle + 6)]).firstClear, false);
  assert.deepEqual(campaign.record(1), { score: 100, stars: 3 });
  assert.equal(campaign.summary().stars, 6);
  assert.equal(createCampaign(levels).summary().stars, 0);
});

test('sequential stages require all hits, average their scores and award the lowest rating', () => {
  const index = levels.findIndex(level => level.id === 'twin-lanterns');
  const campaign = createCampaign(levels);
  levels.slice(0, index).forEach((level, i) => campaign.complete(i, solutions(level)));
  const level = levels[index];
  const [first, second] = solutions(level);
  const miss = fire(fieldFor(level, 1), first.angle);
  assert.notEqual(miss.outcome, 'HIT');
  assert.equal(campaign.complete(index, [first]), undefined);
  assert.equal(campaign.complete(index, [first, miss]), undefined);
  assert.equal(campaign.record(index), undefined);
  assert.ok(!campaign.unlocked(index + 1));
  const offCenter = fire(fieldFor(level, 1), second.angle - 2);
  assert.equal(offCenter.rating, 'GREAT');
  assert.deepEqual(campaign.complete(index, [first, offCenter]), { firstClear: true, stars: 2, score: 95 });
  assert.ok(campaign.unlocked(index + 1));
});

test('world summaries and final campaign total count only completed stages', () => {
  const campaign = createCampaign(levels);
  for (const [index, level] of levels.entries()) {
    assert.ok(campaign.unlocked(index));
    assert.deepEqual(campaign.complete(index, solutions(level)), { firstClear: true, score: 100, stars: 3 });
    assert.equal(campaign.summary().completed, index + 1);
  }
  assert.deepEqual(campaign.summary(), { completed: 30, total: 30, stars: 90, maxStars: 90 });
  for (const world of worlds) {
    assert.deepEqual(campaign.summary(world), { completed: 6, total: 6, stars: 18, maxStars: 18 });
  }
  assert.ok(!campaign.unlocked(levels.length));
});

test('retuned walls intercept viable off-center approaches while the center stays open', () => {
  const checks = [
    ['twin-lanterns', 1, [134, 135]],
    ['prism-arches', 0, [34]],
    ['prism-arches', 1, [62]],
    ['grotto-switchback', 1, [118, 122]],
  ];
  for (const [id, target, angles] of checks) {
    const field = fieldFor(levels.find(level => level.id === id), target);
    for (const angle of angles) {
      assert.equal(fire({ ...field, walls: [] }, angle).outcome, 'HIT', `${id} at ${angle}° without walls`);
      assert.equal(fire(field, angle).outcome, 'BLOCKED', `${id} at ${angle}° with walls`);
    }
    for (const angle of [field.targetAngle - 1, field.targetAngle, field.targetAngle + 1]) {
      assert.equal(fire(field, angle).rating, 'PERFECT', `${id} preserves Perfect at ${angle}°`);
    }
  }
});
