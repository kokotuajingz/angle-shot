import assert from 'node:assert/strict';
import test from 'node:test';
import {
  along, angleError, angleType, cast, circleDistance, direction, HEIGHT,
  parseAngle, rectangleDistance, viewport, WIDTH,
} from '../src/math.ts';
import { flightDuration, flightPoint, targetPass, throwDuration } from '../src/flight.ts';
import { stepAngle } from '../src/aim.ts';
import { fire } from '../src/game.ts';
import { fieldFor, levels as campaignLevels } from '../src/levels.ts';

const originalIds = ['first-light', 'quarter-turn', 'across-meadow', 'tilted-trail', 'between-stones', 'around-sky'];
const levels = originalIds.map(id => fieldFor(campaignLevels.find(level => level.id === id)));

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} ≈ ${expected}`);

test('cardinal angles use Canvas coordinates and wrap after a full turn', () => {
  for (const [degrees, x, y] of [[0, 1, 0], [90, 0, -1], [180, -1, 0], [270, 0, 1], [360, 1, 0]]) {
    const vector = direction(degrees);
    near(vector.x, x);
    near(vector.y, y);
  }
  assert.equal(angleType(0), 'Zero angle');
  assert.equal(angleType(360), 'Full turn');
});

test('decimals and legal endpoints are accepted', () => {
  for (const [value, angle] of [['0', 0], ['42.5', 42.5], ['42,5', 42.5], [' .25 ', .25], ['180', 180]]) {
    assert.equal(parseAngle(value, 180), angle);
  }
  assert.equal(parseAngle('360', 360), 360);
});

test('invalid and out-of-range input is rejected', () => {
  for (const value of ['', ' ', '-1', '180.1', '1e2', 'Infinity', '12abc', '1.2.3', '360']) {
    assert.equal(parseAngle(value, 180), null, value);
  }
  assert.equal(parseAngle('360.01', 360), null);
});

test('angular errors wrap only in full-turn levels', () => {
  assert.equal(angleError(359, 1, 360), 2);
  assert.equal(angleError(360, 0, 360), 0);
  assert.equal(angleError(90, 180, 180), 90);
});

const origin = { x: 100, y: 100 };
const right = direction(0);
const target = { x: 300, y: 100, radius: 20 };
const wall = { x: 190, y: 85, width: 25, height: 30 };

test('the edge of a circular target counts as a hit', () => {
  near(circleDistance(origin, right, { ...target, y: 120 }), 200);
  assert.equal(circleDistance(origin, right, { ...target, y: 120.1 }), Infinity);
  assert.equal(circleDistance(origin, right, { ...target, x: 60 }), Infinity);
});

test('an obstacle ahead stops the ray exactly at its boundary', () => {
  assert.equal(cast(origin, right, target, [wall]).outcome, 'BLOCKED');
  assert.deepEqual(cast(origin, right, target, [wall]).point, { x: wall.x, y: origin.y });
  assert.equal(rectangleDistance(origin, right, { ...wall, y: 105 }), Infinity);
});

test('a wall after the crystal does not block and the nearest wall wins', () => {
  assert.equal(cast(origin, right, target, [{ ...wall, x: 320 }]).outcome, 'HIT');
  assert.equal(cast(origin, right, target, [wall, { ...wall, x: 145 }]).point.x, 145);
});

test('a miss ends at the visible board edge', () => {
  assert.deepEqual(cast(origin, right, { ...target, y: 150 }, []), {
    outcome: 'MISS', point: { x: WIDTH, y: 100 },
  });
});

test('all levels have a mathematically valid center shot', () => {
  for (const level of levels) {
    assert.ok(level.target.x - level.target.radius >= 0 && level.target.x + level.target.radius <= WIDTH);
    assert.ok(level.target.y - level.target.radius >= 0 && level.target.y + level.target.radius <= HEIGHT);
    const result = fire(level, level.targetAngle);
    assert.equal(result.rating, 'PERFECT', level.title);
    near(Math.hypot(result.point.x - level.target.x, result.point.y - level.target.y), level.target.radius);
    assert.deepEqual(fire(level, level.targetAngle), result);
  }
});

test('a rotated reference changes the world direction of the same numerical angle', () => {
  const level = levels[3];
  const result = fire(level, level.targetAngle);
  const center = along(level.origin, result.ray, 348);
  near(center.x, level.target.x);
  near(center.y, level.target.y);
  assert.equal(fire({ ...level, reference: 0 }, level.targetAngle).rating, 'MISS');
});

test('scoring distinguishes collision from angular accuracy', () => {
  const level = { ...levels[0], target: { ...levels[0].target, radius: 180 } };
  for (const [angle, rating, score] of [[40, 'PERFECT', 100], [41, 'PERFECT', 95], [45, 'GREAT', 75], [48, 'GOOD', 60], [62, 'GOOD', 0], [180, 'MISS', 0]]) {
    const result = fire(level, angle);
    assert.equal(result.rating, rating);
    near(result.score, score);
  }
  const blocked = fire(levels[4], 39);
  assert.equal(blocked.rating, 'BLOCKED');
  assert.equal(blocked.score, 0);
});

test('viewport fits and centers the board without distorting angles or hit rings', () => {
  for (const [width, height] of [[1920, 1080], [500, 900], [1600, 500]]) {
    const { scale, x, y } = viewport(width, height);
    assert.ok(x >= 0 && y >= 0);
    near(x * 2 + WIDTH * scale, width);
    near(y * 2 + HEIGHT * scale, height);
    near(Math.min(x, y), 0);
  }
});

test('the plane stays on the ray and its nose ends at the first impact', () => {
  const shots = [...levels.map(level => [level, level.targetAngle]), [levels[4], 39], [levels[0], 46]];
  for (const [level, angle] of shots) {
    const shot = fire(level, angle);
    const distance = Math.hypot(shot.point.x - level.origin.x, shot.point.y - level.origin.y);
    const midpoint = flightPoint(level.origin, shot.point, .5);
    const expected = along(level.origin, shot.ray, distance / 2);
    near(midpoint.x, expected.x);
    near(midpoint.y, expected.y);
    assert.deepEqual(flightPoint(level.origin, shot.point, 0), level.origin);
    assert.deepEqual(flightPoint(level.origin, shot.point, 1), shot.point);
    assert.ok(flightDuration(level.origin, shot) >= 600 && flightDuration(level.origin, shot) <= 1500);
  }
  assert.equal(throwDuration(true), 0);
  assert.ok(throwDuration(false) > 0);
});

test('a near miss has positive clearance at a point on the completed flight', () => {
  const level = levels[0];
  const shot = fire(level, 46);
  const pass = targetPass(level.origin, shot, level.target);
  assert.equal(shot.outcome, 'MISS');
  assert.ok(pass.progress > 0 && pass.progress < 1);
  assert.ok(pass.clearance > level.target.radius && pass.clearance <= level.target.radius + 14);
});

test('aim steps preserve useful decimals and clamp at each stage limit', () => {
  assert.equal(stepAngle(20, 1, 180), 21);
  assert.equal(stepAngle(85, -5, 180), 80);
  assert.equal(stepAngle(3.2, -1, 180), 2.2);
  assert.equal(stepAngle(1.25, -5, 180), 0);
  assert.equal(stepAngle(179.5, 1, 180), 180);
  assert.equal(stepAngle(359, 5, 360), 360);
  assert.equal(stepAngle(360, 1, 360), 360);
  assert.equal(stepAngle(360, -1, 360), 359);
});
