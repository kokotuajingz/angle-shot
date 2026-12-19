import assert from 'node:assert/strict';
import test from 'node:test';
import { createCampaign } from '../src/campaign.ts';
import { createEndless, endlessTier, generateChallenge, GENERATION_ATTEMPTS, validChallenge } from '../src/endless.ts';
import { fire } from '../src/game.ts';
import { fieldFor, levels } from '../src/levels.ts';
import { openSave, SAVE_KEY } from '../src/save.ts';

const ids = levels.map(level => level.id);
function randomFrom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

test('1,500 generated challenges have valid integer Perfect routes across all tiers', () => {
  const random = randomFrom(324);
  const layouts = new Set();
  for (let i = 0; i < 1500; i++) {
    const successes = i % 30;
    const field = generateChallenge(successes, random);
    assert.ok(validChallenge(field));
    assert.equal(field.targets.length, 1);
    const hits = Array.from({ length: field.limit + 1 }, (_, angle) => fire(field, angle))
      .filter(shot => shot.outcome === 'HIT');
    assert.ok(hits.length >= 3);
    assert.ok(hits.some(shot => shot.rating === 'PERFECT'));
    if (endlessTier(successes) === 'early') {
      assert.equal(field.reference, 0);
      assert.equal(field.walls.length, 0);
      assert.ok(field.target.radius >= 37);
      assert.equal(field.limit, 180);
    } else {
      if (endlessTier(successes) === 'intermediate') assert.notEqual(field.reference, 0);
      assert.ok(field.target.radius < 37);
      if (field.walls.length) {
        assert.ok(Array.from({ length: field.limit + 1 }, (_, angle) => angle).some(angle =>
          fire({ ...field, walls: [] }, angle).outcome === 'HIT' && fire(field, angle).outcome === 'BLOCKED'));
      }
    }
    layouts.add(JSON.stringify([field.origin, field.reference, field.target]));
  }
  assert.ok(layouts.size > 1100);
});

test('difficulty follows successful targets and cycles through late challenges', () => {
  assert.deepEqual([0, 4, 5, 11, 12, 100].map(endlessTier),
    ['early', 'early', 'intermediate', 'intermediate', 'advanced', 'advanced']);
  const random = randomFrom(182);
  const [passage, reflex, combined, fullTurn] = [12, 13, 14, 15].map(n => generateChallenge(n, random));
  assert.ok(passage.walls.length);
  assert.ok(reflex.targetAngle > 180 && reflex.targetAngle < 360);
  assert.ok(combined.walls.length && combined.limit === 360);
  assert.equal(fullTurn.targetAngle, 360);
  assert.equal(fire(fullTurn, 0).score, fire(fullTurn, 360).score);
});

test('repeated invalid candidates terminate at a validated fallback', () => {
  let calls = 0;
  const fallback = generateChallenge(14, () => { calls++; return .99999; });
  assert.equal(calls, GENERATION_ATTEMPTS * 7);
  assert.equal(fallback.id, 'ring-passage');
  assert.ok(validChallenge(fallback));
});

test('Endless uses three lives and counts hits, score, streak and successful-shot error', () => {
  const run = createEndless();
  const field = fieldFor(levels[0]);
  const blocked = fire(fieldFor(levels[18]), 39);
  assert.equal(blocked.outcome, 'BLOCKED');
  assert.equal(run.summary().averageError, null);
  run.record(fire(field, 40));
  run.record(fire(field, 40)); // Repeated result callback cannot count a second hit.
  assert.equal(run.advance(), true);
  assert.equal(run.advance(), false);
  run.record(fire(field, 42));
  run.advance();
  run.record(blocked);
  assert.deepEqual(run.summary(), { lives: 2, score: 190, hits: 2, streak: 0, bestStreak: 2, averageError: 1 });
  run.record(fire(field, 41));
  assert.equal(run.summary().lives, 3);
  run.advance();
  run.record(fire(field, 120));
  run.record(blocked);
  run.record(fire(field, 120));
  assert.deepEqual(run.summary(), { lives: 0, score: 285, hits: 3, streak: 0, bestStreak: 2, averageError: 1 });
  assert.equal(run.advance(), false);
});

test('all hit ratings restore three lives; misses, blocked shots and advance do not', () => {
  for (const [level, angle, rating] of [[0, 40, 'PERFECT'], [0, 42, 'GREAT'], [1, 15, 'GOOD']]) {
    const run = createEndless();
    const field = fieldFor(levels[level]);
    const blocked = fire(fieldFor(levels[18]), 39);
    run.record(blocked);
    run.record(fire(field, 120));
    assert.equal(run.summary().lives, 1);
    const hit = fire(field, angle);
    assert.equal(hit.rating, rating);
    run.record(hit);
    assert.equal(run.summary().lives, 3);
    assert.equal(run.summary().score, hit.score);
    run.advance();
    assert.equal(run.summary().lives, 3);
    run.record(fire(field, 120));
    assert.equal(run.summary().lives, 2);
  }
});

function disk(initial) {
  let raw = initial ?? null;
  return {
    getItem(key) { assert.equal(key, SAVE_KEY); return raw; },
    setItem(key, value) { assert.equal(key, SAVE_KEY); raw = value; },
  };
}

test('campaign unlocks, best records and both preferences persist across sessions', () => {
  const storage = disk();
  const open = () => openSave(ids, false, () => storage);
  const first = open();
  first.recordStage(ids[0], { score: 99.5, stars: 2 });
  first.recordStage(ids[0], { score: 92, stars: 3 });
  first.recordEndless(451.25, 6);
  first.settings({ sound: false, reducedMotion: true });
  const second = open().data();
  const campaign = createCampaign(levels, false, second.campaign);
  assert.equal(second.version, 1);
  assert.deepEqual(campaign.record(0), { score: 99.5, stars: 3 });
  assert.equal(campaign.unlocked(1), true);
  assert.equal(campaign.unlocked(2), false);
  assert.equal(campaign.summary().stars, 3);
  assert.deepEqual(second.endless, { highScore: 451.25, bestStreak: 6 });
  assert.deepEqual(second.settings, { sound: false, reducedMotion: true });
});

test('stale clients cannot replace better scores and reset clears progress but keeps settings', () => {
  const storage = disk();
  const open = () => openSave(ids, false, () => storage);
  const active = open(), stale = open();
  active.recordStage(ids[0], { score: 100, stars: 3 });
  active.recordEndless(300, 3);
  stale.recordStage(ids[0], { score: 70, stars: 1 });
  stale.recordEndless(250, 4);
  assert.deepEqual(open().data().campaign.records[ids[0]], { score: 100, stars: 3 });
  assert.deepEqual(open().data().endless, { highScore: 300, bestStreak: 4 });
  stale.settings({ sound: false });
  stale.resetProgress();
  const reset = open().data();
  assert.deepEqual(reset.campaign, { unlockedCount: 1, records: {} });
  assert.deepEqual(reset.endless, { highScore: 0, bestStreak: 0 });
  assert.equal(reset.settings.sound, false);
});

test('malformed and invalid saves recover without granting locked levels', () => {
  for (const raw of ['{broken', 'null', JSON.stringify({
    version: 1, campaign: { unlockedCount: 30, records: {
      [ids[0]]: { score: -2, stars: 7 }, unknown: { score: 100, stars: 3 },
    } }, endless: { highScore: -20, bestStreak: 1.5 }, settings: { sound: 'off' },
  })]) {
    const storage = disk(raw);
    const save = openSave(ids, true, () => storage);
    assert.deepEqual(save.data().campaign, { unlockedCount: 1, records: {} });
    assert.deepEqual(save.data().endless, { highScore: 0, bestStreak: 0 });
    assert.deepEqual(save.data().settings, { sound: true, reducedMotion: true });
    save.recordStage(ids[0], { score: 100, stars: 3 });
    assert.equal(openSave(ids, false, () => storage).data().campaign.unlockedCount, 2);
  }
});

test('storage access, read and write failures fall back to the live session', () => {
  const denied = () => { throw new Error('Storage denied'); };
  const pools = [denied, () => undefined, () => ({ getItem: denied, setItem() {} }),
    () => ({ getItem: () => null, setItem: denied })];
  for (const storageFor of pools) {
    const save = openSave(ids, false, storageFor);
    save.recordStage(ids[0], { score: 100, stars: 3 });
    save.settings({ sound: false });
    save.recordEndless(100, 1);
    assert.equal(save.data().campaign.unlockedCount, 2);
    assert.equal(save.data().settings.sound, false);
    assert.equal(save.data().endless.highScore, 100);
  }
});

test('a save from a newer version is left intact', () => {
  const raw = '{"version":2,"anotherField":true}';
  const storage = disk(raw);
  const save = openSave(ids, false, () => storage);
  save.settings({ sound: false });
  assert.equal(save.data().settings.sound, false);
  assert.equal(storage.getItem(SAVE_KEY), raw);
});
