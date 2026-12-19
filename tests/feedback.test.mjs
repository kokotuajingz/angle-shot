import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { Script } from 'node:vm';
import { build } from 'vite';
import { generateChallenge } from '../src/endless.ts';
import { SAVE_KEY } from '../src/save.ts';
import { fire } from '../src/game.ts';
import { fieldFor, levels } from '../src/levels.ts';

let bundle;
before(async () => {
  // Exercise the same classic script that is embedded in the offline HTML.
  const { output } = await build({ logLevel: 'silent', build: { write: false, modulePreload: false } });
  const script = output.find(file => file.type === 'chunk' && file.isEntry).code;
  assert.ok(!script.includes('preview') && !script.includes('URLSearchParams'), 'stage bypass must be stripped from production');
  bundle = new Script(script);
});

class Element extends EventTarget {
  children = [];
  dataset = {};
  style = { setProperty() {} };
  classList = { toggle() {} };
  value = '';
  hidden = false;
  disabled = false;
  #selectors = new Map();
  #attributes = new Set();

  querySelector(selector) {
    if (!this.#selectors.has(selector)) this.#selectors.set(selector, new Element());
    return this.#selectors.get(selector);
  }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  get textContent() {
    return this.children.map(child => typeof child === 'string' ? child : child.textContent).join('');
  }
  set textContent(value) { this.replaceChildren(value); }
  setAttribute(name) { this.#attributes.add(name); }
  removeAttribute(name) { this.#attributes.delete(name); }
  hasAttribute(name) { return this.#attributes.has(name); }
  toggleAttribute(name, enabled) { if (enabled) this.setAttribute(name); else this.removeAttribute(name); }
  getBoundingClientRect() { return { left: 0, top: 0, width: 960, height: 540 }; }
  focus() {}
  insertAdjacentHTML() {}
  emit(type) { this.dispatchEvent(new Event(type, { cancelable: true })); }
}

function playtest(stage, { storage, random = Math.random, confirm = () => false } = {}) {
  const document = new Element();
  const buttons = [];
  const drawings = [];
  const canvas = document.querySelector('canvas');
  const board = document.querySelector('#board');
  const field = document.querySelector('#angle');
  field.parentElement = new Element();
  const result = document.querySelector('#feedback');
  for (const selector of ['#game-screen', '#map-screen', '#celebration-screen', '#game-over']) document.querySelector(selector).hidden = true;
  const rect = { left: 0, top: 0, width: 960, height: 540 };
  const gradient = { addColorStop() {} };
  let clock = 0;
  let frame;
  document.createElement = tag => {
    const element = new Element();
    if (tag === 'button') buttons.push(element);
    if (tag === 'canvas') element.getContext = () => context(element);
    return element;
  };
  function context(surface) {
    const capture = (type, args) => { if (surface === canvas) drawings.push({ type, args }); };
    const used = {
      canvas: surface,
      createLinearGradient: () => gradient,
      createRadialGradient: () => gradient,
      getTransform: () => ({ a: 1, d: 1 }),
      arc: (...args) => capture('arc', args),
      ellipse: (...args) => capture('ellipse', args),
      moveTo: (...args) => capture('move', args),
      lineTo: (...args) => capture('line', args),
    };
    return new Proxy(used, { get: (target, key) => target[key] ?? (() => {}) });
  }
  canvas.getContext = () => context(canvas);
  board.getBoundingClientRect = () => rect;
  bundle.runInNewContext({
    document, window: { devicePixelRatio: 1, addEventListener() {}, clearTimeout() {}, confirm },
    localStorage: storage, Math: Object.assign(Object.create(Math), { random }),
    matchMedia: () => ({ matches: false }), performance: { now: () => clock },
    requestAnimationFrame: callback => { frame = callback; },
    ResizeObserver: class { observe() {} }, Path2D: class {},
  });
  document.querySelector('#play').emit('click');
  const islands = buttons.filter(button => button.className === 'island-stop');
  islands[0].emit('click');
  const form = document.querySelector('form');
  const game = {
    document, drawings, field, result, islands,
    advance(ms) { clock += ms; drawings.length = 0; frame(clock); },
    launch(angle = field.value) {
      field.value = String(angle);
      field.emit('input');
      form.emit('submit');
    },
    retry() { document.querySelector('#retry').emit('click'); },
    next() { document.querySelector('#next').emit('click'); },
    continueWorld() { document.querySelector('#celebration-next').emit('click'); },
    celebrating() { return !document.querySelector('#celebration-screen').hidden; },
  };
  for (const level of levels.slice(0, stage)) {
    for (const target of level.targets) {
      game.launch(target.targetAngle);
      game.advance(1800);
      game.next();
    }
    if (game.celebrating()) game.continueWorld();
  }
  return game;
}

function drewAt(drawings, type, { x, y }, radius) {
  return drawings.some(({ type: name, args: [a, b, r] }) =>
    type === name && Math.abs(x - a) < 1e-7 && Math.abs(y - b) < 1e-7
    && (radius === undefined || radius === r));
}

for (const { stage, angle, status } of [
  { stage: 0, angle: 120, status: 'MISS · Try Again!' },
  { stage: 0, angle: 46, status: 'MISS · So Close!' },
  { stage: levels.findIndex(level => level.id === 'between-stones'), angle: 39, status: 'BLOCKED · Watch Out!' },
]) {
  test(`${status} shows the submitted angle and impact without the solution`, () => {
    const game = playtest(stage);
    const level = fieldFor(levels[stage]);
    const shot = fire(level, angle);
    game.launch(angle);
    game.advance(1800);
    assert.equal(game.result.textContent.slice(1), `${status}Your angle ${angle}°`);
    assert.doesNotMatch(game.result.textContent, /Target|Error|Score/);
    assert.ok(drewAt(game.drawings, 'line', shot.point));
    assert.ok(drewAt(game.drawings, 'ellipse', shot.point, 2.4));
    assert.ok(!drewAt(game.drawings, 'line', level.target));
    assert.ok(!drewAt(game.drawings, 'arc', level.origin, 45));
    assert.equal(game.field.disabled, false);
    assert.equal(game.document.querySelector('#angle-plus').disabled, false);
  });
}

test('Retry keeps the last angle and another launch clears previous feedback and geometry', () => {
  const game = playtest(0);
  game.launch(46.25);
  game.advance(1800);
  game.retry();
  assert.equal(game.field.value, '46.25');
  assert.equal(game.result.textContent, '');
  game.document.querySelector('#angle-plus').emit('click');
  assert.equal(game.field.value, '47.25');
  game.launch();
  game.advance(1800);
  const lastImpact = fire(fieldFor(levels[0]), 47.25).point;
  assert.ok(drewAt(game.drawings, 'line', lastImpact));

  game.launch();
  game.advance(300);
  assert.equal(game.result.textContent, '');
  assert.ok(!drewAt(game.drawings, 'line', lastImpact));
  assert.ok(!drewAt(game.drawings, 'line', levels[0].targets[0].target));
});

test('the production UI completes all 30 stages and five worlds in sequence', () => {
  const game = playtest(0);
  assert.equal(game.islands[0].disabled, false);
  assert.equal(game.islands[1].disabled, true);
  game.islands[1].emit('click');
  assert.match(game.document.querySelector('#stage-title').textContent, /First light/);
  const celebrations = [];
  for (const [stage, level] of levels.entries()) {
    for (const [index, target] of level.targets.entries()) {
      game.launch(target.targetAngle);
      game.advance(300);
      assert.equal(game.result.textContent, '');
      assert.ok(!drewAt(game.drawings, 'line', target.target));
      for (const future of level.targets.slice(index + 1)) {
        assert.ok(!drewAt(game.drawings, 'arc', future.target, future.target.radius));
      }
      game.advance(1500);
      assert.match(game.result.textContent,
        new RegExp(`PERFECTYour angle ${target.targetAngle}°Target ${target.targetAngle}°Error 0°Score 100/100`));
      assert.ok(drewAt(game.drawings, 'line', target.target));
      assert.ok(drewAt(game.drawings, 'arc', level.origin, 45));
      for (const future of level.targets.slice(index + 1)) {
        assert.ok(!drewAt(game.drawings, 'arc', future.target, future.target.radius));
        assert.ok(!drewAt(game.drawings, 'line', future.target));
      }
      assert.equal(game.document.querySelector('#next').hidden, false);
      if (index === 0 && stage === 0) {
        game.retry();
        game.advance(1800);
        assert.equal(game.field.value, String(target.targetAngle));
        assert.equal(game.result.textContent, '');
        assert.ok(!drewAt(game.drawings, 'line', target.target));
        game.launch();
        game.advance(1800);
      }
      game.next();
    }
    if (game.celebrating()) {
      celebrations.push(game.document.querySelector('#celebration-title').textContent);
      if (stage < levels.length - 1) game.continueWorld();
    }
  }
  assert.deepEqual(celebrations, ['Meadow of Light', 'Golden Valley', 'Cloud Kingdom', 'Crystal Cavern', 'Journey complete!']);
  assert.match(game.document.querySelector('#celebration-stars').textContent, /90 \/ 90 stars · 30 \/ 30 levels/);
});

test('retrying a later crystal retains the active target and does not disclose its solution', () => {
  const stage = levels.findIndex(level => level.id === 'twin-lanterns');
  const game = playtest(stage);
  const [first, second] = levels[stage].targets;
  game.launch(first.targetAngle);
  game.advance(1800);
  game.next();
  assert.equal(game.document.querySelector('#target-count').textContent, 'Crystal 2 of 2');
  assert.equal(game.result.textContent, '');
  game.launch();
  game.advance(1800);
  assert.match(game.result.textContent, /MISS|BLOCKED/);
  assert.doesNotMatch(game.result.textContent, /Target|Error|Score/);
  assert.ok(!drewAt(game.drawings, 'line', second.target));
  game.retry();
  assert.equal(game.field.value, String(first.targetAngle));
  assert.equal(game.document.querySelector('#target-count').textContent, 'Crystal 2 of 2');
  game.launch(second.targetAngle);
  game.advance(1800);
  assert.match(game.result.textContent, /PERFECT.*Target 132°/);
});

test('the production Endless UI preserves failed attempts and ends on the third miss', () => {
  const random = () => .27;
  const game = playtest(0, { random });
  const { document, drawings, field, result } = game;
  const hud = document.querySelector('#endless-hud');
  const first = generateChallenge(0, random);
  const second = generateChallenge(1, random);
  document.querySelector('#endless').emit('click');
  assert.match(hud.textContent, /3 lives/);
  assert.equal(document.querySelector('#retry').hidden, true);
  game.launch(first.targetAngle);
  game.advance(1800);
  assert.match(result.textContent, /PERFECT.*Score 100\/100/);
  assert.match(hud.textContent, /Score 100.*Best 100.*Streak 1/);
  assert.equal(document.querySelector('#retry').hidden, true);
  game.next();
  assert.equal(document.querySelector('#stage-title').textContent, 'Crystal 2');

  for (const lives of [2, 1]) {
    game.launch(180);
    game.advance(1800);
    assert.match(result.textContent, /MISS.*Your angle 180°/);
    assert.doesNotMatch(result.textContent, /Target|Error|Score/);
    assert.ok(drewAt(drawings, 'line', fire(second, 180).point));
    assert.ok(!drewAt(drawings, 'line', second.target));
    assert.ok(!drewAt(drawings, 'arc', second.origin, 45));
    assert.match(hud.textContent, new RegExp(`${lives} li`));
    assert.equal(field.value, '180');
    assert.equal(document.querySelector('#stage-title').textContent, 'Crystal 2');
  }
  game.retry();
  assert.match(hud.textContent, /1 life/);
  assert.match(result.textContent, /MISS.*Your angle 180°/);
  game.launch(second.targetAngle);
  game.advance(1800);
  assert.match(hud.textContent, /3 lives.*Score 200/);
  assert.equal(document.querySelector('#retry').hidden, true);
  game.next();
  const third = generateChallenge(2, random);
  for (const lives of [2, 1, 0]) {
    game.launch(180);
    game.advance(1800);
    assert.match(result.textContent, /MISS.*Your angle 180°/);
    assert.ok(drewAt(drawings, 'line', fire(third, 180).point));
    assert.match(hud.textContent, new RegExp(`${lives} li`));
  }
  assert.equal(document.querySelector('#launch').hidden, true);
  game.next();
  assert.equal(document.querySelector('#game-over').hidden, false);
  assert.match(document.querySelector('#endless-result').textContent, /Score 200 · Crystals 2 · Best streak 1 · Average hit error 0°/);
  document.querySelector('#endless-again').emit('click');
  assert.equal(document.querySelector('#game-over').hidden, true);
  assert.match(hud.textContent, /3 lives.*Score 0.*Best 200/);
  document.querySelector('#back').emit('click');
  assert.equal(document.querySelector('#title-screen').hidden, false);
});

test('reset through Settings requires confirmation and settings survive a reload', () => {
  let data = null;
  let approved = false;
  const storage = { getItem: () => data, setItem: (key, value) => { assert.equal(key, SAVE_KEY); data = value; } };
  const game = playtest(0, { storage, confirm: () => approved });
  game.launch(40);
  game.advance(1800);
  game.document.querySelector('#sound').emit('click');
  game.document.querySelector('#motion').emit('click');
  game.document.querySelector('#reset-progress').emit('click');
  assert.equal(JSON.parse(data).campaign.unlockedCount, 2);
  const reload = playtest(0, { storage });
  assert.equal(reload.islands[1].disabled, false);
  assert.deepEqual(JSON.parse(data).settings, { sound: false, reducedMotion: true });
  approved = true;
  game.document.querySelector('#reset-progress').emit('click');
  assert.equal(JSON.parse(data).campaign.unlockedCount, 1);
  assert.deepEqual(JSON.parse(data).settings, { sound: false, reducedMotion: true });
});
