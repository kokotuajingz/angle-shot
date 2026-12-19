import './style.css';
import { bindStepper, stepAngle } from './aim.ts';
import { createCampaign } from './campaign.ts';
import { chime, rustle, sound, tone, unlock } from './audio.ts';
import { createEndless, generateChallenge } from './endless.ts';
import { flightDuration, targetPass, throwDuration } from './flight.ts';
import { fire } from './game.ts';
import type { Shot } from './game.ts';
import { createIslandMap } from './island-map.ts';
import { fieldFor, levels } from './levels.ts';
import { parseAngle } from './math.ts';
import { prepare, render, renderMap, renderTitle, resize } from './render.ts';
import { openSave } from './save.ts';

const form = document.querySelector('form')!;
const aim = document.querySelector<HTMLElement>('.angle-field')!;
const input = document.querySelector<HTMLInputElement>('#angle')!;
const minus = document.querySelector<HTMLButtonElement>('#angle-minus')!;
const plus = document.querySelector<HTMLButtonElement>('#angle-plus')!;
const launch = document.querySelector<HTMLButtonElement>('#launch')!;
const next = document.querySelector<HTMLButtonElement>('#next')!;
const feedback = document.querySelector<HTMLDivElement>('#feedback')!;
const map = document.querySelector<HTMLElement>('#map-screen')!;
const gameSound = document.querySelector<HTMLButtonElement>('#game-sound')!;
const soundButton = document.querySelector<HTMLButtonElement>('#sound')!;
const motionButton = document.querySelector<HTMLButtonElement>('#motion')!;
const settingsButton = document.querySelector<HTMLButtonElement>('#settings-button')!;
const settings = document.querySelector<HTMLElement>('#settings')!;
const play = document.querySelector<HTMLButtonElement>('#play')!;
const title = document.querySelector<HTMLElement>('#title-screen')!;
const game = document.querySelector<HTMLElement>('#game-screen')!;
const arena = document.querySelector('.arena')!;
const stars = document.querySelector<HTMLElement>('#stars')!;
const format = new Intl.NumberFormat('en', { maximumFractionDigits: 6 });
const degrees = (angle: number) => format.format(angle) + '°';
const preview = import.meta.env.DEV && new URLSearchParams(location.search).get('preview') === 'campaign';
const save = openSave(levels.map(level => level.id), matchMedia('(prefers-reduced-motion: reduce)').matches);
const campaign = createCampaign(levels, preview, save.data().campaign);
const endlessHud = document.querySelector<HTMLElement>('#endless-hud')!;
const gameOver = document.querySelector<HTMLElement>('#game-over')!;
const playAgain = document.querySelector<HTMLButtonElement>('#endless-again')!;
const back = document.querySelector<HTMLButtonElement>('#back')!;
const retryButton = document.querySelector<HTMLButtonElement>('#retry')!;
const celebration = document.querySelector<HTMLElement>('#celebration-screen')!;
const celebrationNext = document.querySelector<HTMLButtonElement>('#celebration-next')!;
const briefing = document.querySelector<HTMLElement>('#briefing')!;
const targetCount = document.querySelector<HTMLElement>('#target-count')!;

let index = 0;
let field = fieldFor(levels[0]);
let clearedTargets: Shot[] = [];
let firstClear = false;
let lastValidAngle = 0;
let shot: Shot | undefined;
let started = 0;
let phase: 'ready' | 'flying' | 'complete' = 'ready';
let muted = !save.data().settings.sound;
let reduced = save.data().settings.reducedMotion;
let endless: ReturnType<typeof createEndless> | undefined;

const islandMap = createIslandMap(document.querySelector('#island-worlds')!,
  document.querySelector('#world-switcher')!, levels, campaign, enterLevel);
const ratingIcons = { PERFECT: '✦', GREAT: '★', GOOD: '✧', MISS: '↝', BLOCKED: '◆' };

function updateMotion() {
  motionButton.setAttribute('aria-pressed', String(reduced));
  arena.toggleAttribute('data-reduced', reduced);
}

function updateHud(celebrate = false, restored = false) {
  stars.hidden = endlessHud.hidden = false;
  if (endless) {
    const { lives, score, streak } = endless.summary();
    stars.hidden = true;
    endlessHud.textContent = `♥ ${lives} ${lives === 1 ? 'life' : 'lives'} · Score ${format.format(score)} · Best ${format.format(save.data().endless.highScore)} · Streak ${streak}`;
    endlessHud.removeAttribute('data-restored');
    if (restored && !reduced) {
      void endlessHud.offsetWidth;
      endlessHud.setAttribute('data-restored', '');
    }
    return;
  }
  endlessHud.hidden = true;
  const count = campaign.record(index)?.stars ?? 0;
  const icons = Array.from({ length: 3 }, (_, slot) => {
    const icon = document.createElement('span');
    icon.textContent = slot < count ? '★' : '☆';
    if (slot < count) icon.className = 'filled';
    return icon;
  });
  stars.replaceChildren(...icons);
  stars.setAttribute('aria-label', `${count} of 3 stars`);
  stars.classList.toggle('earned', celebrate);
}

function clearFeedback() {
  feedback.removeAttribute('data-error');
  feedback.removeAttribute('data-rating');
  feedback.replaceChildren();
}

function adjustAngle(delta: number) {
  if (game.hidden || phase !== 'ready') return false;
  const limit = field.limit;
  const current = parseAngle(input.value, limit);
  const adjusted = stepAngle(current ?? lastValidAngle, delta, limit);
  if (current === adjusted) return false;
  input.value = String(adjusted);
  lastValidAngle = adjusted;
  input.removeAttribute('aria-invalid');
  shot = undefined;
  clearFeedback();
  const number = input.parentElement!;
  number.removeAttribute('data-adjusted');
  void number.offsetWidth;
  number.setAttribute('data-adjusted', '');
  return true;
}

const stopMinus = bindStepper(minus, step => adjustAngle(-step));
const stopPlus = bindStepper(plus, adjustAngle);

function stopAdjustment() {
  stopMinus();
  stopPlus();
}

function setAimEnabled(enabled: boolean) {
  input.disabled = minus.disabled = plus.disabled = launch.disabled = !enabled;
  if (!enabled) stopAdjustment();
}

function ready(clearInput: boolean) {
  phase = 'ready';
  shot = undefined;
  stopAdjustment();
  if (clearInput) lastValidAngle = 0;
  input.value = String(lastValidAngle);
  setAimEnabled(true);
  aim.hidden = launch.hidden = false;
  retryButton.hidden = Boolean(endless);
  next.hidden = true;
  launch.removeAttribute('aria-label');
  input.removeAttribute('aria-invalid');
  clearFeedback();
  updateHud();
}

function loadLevel(i: number) {
  index = i;
  const level = levels[index];
  clearedTargets = [];
  firstClear = false;
  ready(true);
  document.querySelector('#stage-world')!.textContent = level.world.title;
  document.querySelector('#stage-title')!.textContent = `${index + 1}. ${level.title}`;
  document.querySelector('#range')!.textContent = `0–${level.limit}°`;
  briefing.textContent = level.briefing ?? '';
  briefing.hidden = !level.briefing;
  loadTarget();
}

function loadTarget() {
  field = fieldFor(levels[index], clearedTargets.length);
  targetCount.hidden = field.targets.length === 1;
  targetCount.textContent = `Crystal ${clearedTargets.length + 1} of ${field.targets.length}`;
  document.querySelector('#board')!.setAttribute('aria-label',
    `${field.title}. ${targetCount.hidden ? '' : targetCount.textContent + '. '}PIP, the dashed starting ray, and the crystal target.`);
}

function nextChallenge() {
  const { hits } = endless!.summary();
  field = generateChallenge(hits);
  briefing.hidden = targetCount.hidden = true;
  document.querySelector('#stage-world')!.textContent = 'Endless flight';
  document.querySelector('#stage-title')!.textContent = `Crystal ${hits + 1}`;
  document.querySelector('#range')!.textContent = `0–${field.limit}°`;
  document.querySelector('#board')!.setAttribute('aria-label',
    'PIP, the dashed starting ray, and the crystal target.');
  ready(true);
  launch.focus({ preventScroll: true });
}

function startEndless() {
  endless = createEndless();
  map.hidden = title.hidden = celebration.hidden = gameOver.hidden = true;
  game.hidden = false;
  back.setAttribute('aria-label', 'Back to main menu');
  back.title = 'Main Menu';
  nextChallenge();
  resize();
}

function showGameOver() {
  const { score, hits, bestStreak, averageError } = endless!.summary();
  const records = save.data().endless;
  const average = averageError === null ? '—' : degrees(averageError);
  document.querySelector('#endless-result')!.textContent =
    `Score ${format.format(score)} · Crystals ${hits} · Best streak ${bestStreak} · Average hit error ${average}`;
  document.querySelector('#endless-records')!.textContent =
    `High score ${format.format(records.highScore)} · Record streak ${records.bestStreak}`;
  game.hidden = true;
  gameOver.hidden = false;
  playAgain.focus();
}

function resolveShot(result: Shot) {
  const level = field;
  const hit = result.outcome === 'HIT';
  const previousLives = endless?.summary().lives;
  endless?.record(result);
  const run = endless?.summary();
  if (run && hit) save.recordEndless(run.score, run.bestStreak);
  const lastLife = run?.lives === 0;
  phase = hit || lastLife ? 'complete' : 'ready';
  if (run) updateHud(false, hit && previousLives !== undefined && previousLives < run.lives);

  const pass = targetPass(level.origin, result, level.target);
  const near = result.outcome === 'MISS' && pass.progress > 0 && pass.progress < 1
    && pass.clearance > level.target.radius && pass.clearance <= level.target.radius + 14;
  clearFeedback();
  const heading = document.createElement('strong');
  const badge = document.createElement('span');
  badge.setAttribute('aria-hidden', 'true');
  badge.textContent = ratingIcons[result.rating];
  const message = result.outcome === 'MISS' ? near ? 'MISS · So Close!' : lastLife ? 'MISS' : 'MISS · Try Again!'
    : result.outcome === 'BLOCKED' ? 'BLOCKED · Watch Out!' : result.rating;
  heading.append(badge, message);
  const metrics = document.createElement('span');
  metrics.className = 'result-metrics';
  const values = [['Your angle', degrees(result.angle)]];
  if (hit) {
    values.push(['Target', degrees(level.targetAngle)], ['Error', degrees(result.error)],
      ['Score', `${format.format(result.score)}/100`]);
  }
  for (const [label, value] of values) {
    const cell = document.createElement('span');
    const number = document.createElement('b');
    number.textContent = value;
    cell.append(label + ' ', number);
    metrics.append(cell);
  }
  feedback.dataset.rating = result.rating.toLowerCase();
  feedback.replaceChildren(heading, metrics);
  if (hit) {
    const moreTargets = clearedTargets.length + 1 < level.targets.length;
    if (!endless && !moreTargets) {
      const completion = campaign.complete(index, [...clearedTargets, result]);
      firstClear ||= completion?.firstClear ?? false;
      if (completion && !preview) {
        campaign.restore(save.recordStage(level.id, completion).campaign);
      }
      updateHud(true);
    }
    chime(result.rating === 'PERFECT');
    aim.hidden = launch.hidden = true;
    next.hidden = false;
    const nextLabel = endless || moreTargets ? 'NEXT CRYSTAL'
      : campaignFinished() && index === levels.length - 1 ? 'FINISH JOURNEY'
      : worldFinished() ? 'WORLD COMPLETE'
      : index === levels.length - 1 ? 'ISLAND MAP' : 'NEXT LEVEL';
    next.innerHTML = `${nextLabel} <svg class="icon" aria-hidden="true"><use href="#i-next"/></svg>`;
    retryButton.hidden = Boolean(endless);
    next.focus({ preventScroll: true });
  } else {
    if (result.outcome === 'BLOCKED') {
      rustle(.16, 0, .14);
      tone(190, 110, .16);
    } else {
      tone(near ? 450 : 330, 260, .22, 0, .038);
    }
    if (lastLife) {
      aim.hidden = launch.hidden = retryButton.hidden = true;
      next.hidden = false;
      next.textContent = 'RUN RESULTS';
      next.focus({ preventScroll: true });
    } else {
      setAimEnabled(true);
      // Keep the last entry ready to edit without reopening a touch keyboard.
      launch.focus({ preventScroll: true });
    }
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (phase !== 'ready') return;
  const angle = parseAngle(input.value, field.limit);
  if (angle === null) {
    input.setAttribute('aria-invalid', 'true');
    clearFeedback();
    feedback.dataset.error = 'invalid';
    feedback.textContent = `Enter an angle from 0° to ${field.limit}°.`;
    input.focus({ preventScroll: true });
    return;
  }
  input.removeAttribute('aria-invalid');
  lastValidAngle = angle;
  unlock();
  rustle(.32, throwDuration(reduced) / 1000);
  shot = fire(field, angle);
  briefing.hidden = true;
  started = performance.now();
  phase = 'flying';
  setAimEnabled(false);
  updateHud();
  clearFeedback();
  launch.setAttribute('aria-label', 'Plane in flight');
});

input.addEventListener('input', () => {
  if (input.hasAttribute('aria-invalid')) clearFeedback();
  input.removeAttribute('aria-invalid');
  const angle = parseAngle(input.value, field.limit);
  if (angle !== null) lastValidAngle = angle;
});
function retry() {
  if (endless) return;
  ready(false);
  launch.focus({ preventScroll: true });
}

function showTitle() {
  stopAdjustment();
  shot = undefined;
  phase = 'ready';
  endless = undefined;
  map.hidden = celebration.hidden = game.hidden = gameOver.hidden = true;
  title.hidden = false;
  play.focus({ preventScroll: true });
}

function showMap(focusStage?: number) {
  stopAdjustment();
  shot = undefined;
  phase = 'ready';
  title.hidden = game.hidden = celebration.hidden = true;
  map.hidden = false;
  islandMap.showWorld(levels[focusStage ?? index].world);
  islandMap.refresh();
  const totals = campaign.summary();
  document.querySelector('#campaign-stars')!.textContent = `★ ${totals.stars} / ${totals.maxStars} stars`;
  map.scrollTop = 0;
  if (focusStage !== undefined) islandMap.nodes[focusStage].focus();
  else document.querySelector<HTMLButtonElement>('#map-back')!.focus({ preventScroll: true });
}

function enterLevel(i: number) {
  if (!campaign.unlocked(i)) return;
  endless = undefined;
  map.hidden = title.hidden = celebration.hidden = gameOver.hidden = true;
  game.hidden = false;
  back.setAttribute('aria-label', 'Back to island map');
  back.title = 'Island map';
  loadLevel(i);
  resize();
  launch.focus({ preventScroll: true });
}

function campaignFinished() {
  const totals = campaign.summary();
  return totals.completed === totals.total;
}

function worldFinished() {
  if (!firstClear || levels[index + 1]?.world === field.world) return false;
  const chapter = campaign.summary(field.world);
  return chapter.completed === chapter.total && index < levels.length - 1;
}

function showCelebration(final: boolean) {
  const world = field.world;
  const totals = campaign.summary();
  const chapter = campaign.summary(world);
  celebration.dataset.world = world.id;
  document.querySelector('#celebration-kicker')!.textContent = final ? 'Paper Plane Adventure' : 'World complete';
  document.querySelector('#celebration-title')!.textContent = final ? 'Journey complete!' : world.title;
  document.querySelector('#celebration-stars')!.textContent = final
    ? `★ ${totals.stars} / ${totals.maxStars} stars · ${totals.completed} / ${totals.total} levels`
    : `★ ${chapter.stars} / ${chapter.maxStars} here · ${totals.stars} / ${totals.maxStars} overall`;
  game.hidden = true;
  celebration.hidden = false;
  celebrationNext.hidden = final;
  (final ? document.querySelector<HTMLButtonElement>('#celebration-map')! : celebrationNext).focus();
}

play.addEventListener('click', () => showMap());
document.querySelector('#map-back')!.addEventListener('click', showTitle);
back.addEventListener('click', () => endless ? showTitle() : showMap(index));
document.querySelector('#endless')!.addEventListener('click', startEndless);
document.querySelector('#endless-menu')!.addEventListener('click', showTitle);
playAgain.addEventListener('click', startEndless);
document.querySelector('#reset-progress')!.addEventListener('click', () => {
  if (!window.confirm('Reset campaign progress and Endless records? This cannot be undone.')) return;
  campaign.restore(save.resetProgress().campaign);
  index = 0;
  islandMap.refresh();
});
document.querySelector('#celebration-map')!.addEventListener('click', () =>
  showMap(campaign.unlocked(index + 1) ? index + 1 : index));
celebrationNext.addEventListener('click', () => enterLevel(index + 1));
next.addEventListener('click', () => {
  if (phase !== 'complete') return;
  if (endless) {
    if (!endless.summary().lives) showGameOver();
    else if (endless.advance()) nextChallenge();
    return;
  }
  if (shot?.outcome !== 'HIT') return;
  if (clearedTargets.length + 1 < field.targets.length) {
    clearedTargets.push(shot);
    loadTarget();
    retry();
  } else if (index === levels.length - 1) {
    if (campaignFinished()) showCelebration(true);
    else showMap(index);
  } else if (worldFinished()) {
    showCelebration(false);
  } else {
    enterLevel(index + 1);
  }
});
retryButton.addEventListener('click', retry);
settingsButton.addEventListener('click', () => {
  settings.hidden = !settings.hidden;
  settingsButton.setAttribute('aria-expanded', String(!settings.hidden));
});
motionButton.addEventListener('click', () => {
  reduced = !reduced;
  save.settings({ reducedMotion: reduced });
  updateMotion();
});
function updateSound() {
  sound(!muted);
  soundButton.setAttribute('aria-pressed', String(!muted));
  gameSound.setAttribute('aria-pressed', String(!muted));
  gameSound.querySelector('use')!.setAttribute('href', muted ? '#i-muted' : '#i-sound');
}
function toggleSound() {
  muted = !muted;
  save.settings({ sound: !muted });
  updateSound();
  if (!muted) {
    unlock();
    tone(540, 680);
  }
}
soundButton.addEventListener('click', toggleSound);
gameSound.addEventListener('click', toggleSound);

document.addEventListener('keydown', event => {
  if (event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key === 'Escape') {
    if (!event.repeat && endless) showTitle();
    else if (!event.repeat && (!game.hidden || !celebration.hidden)) showMap(index);
    else if (!event.repeat && !map.hidden) showTitle();
    return;
  }
  if (game.hidden) return;
  if (event.code === 'KeyR' || event.key.toLowerCase() === 'r') {
    event.preventDefault();
    if (!event.repeat) retry();
    return;
  }

  const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
  const vertical = event.key === 'ArrowUp' || event.key === 'ArrowDown';
  if (vertical || (horizontal && event.target !== input)) {
    if (phase !== 'ready') return;
    event.preventDefault();
    const direction = event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -1 : 1;
    adjustAngle(direction * (event.shiftKey ? 5 : 1));
    return;
  }

  if (event.key !== 'Enter') return;
  // Back, Next and Retry keep their native button activation.
  if (event.target instanceof HTMLButtonElement
    && event.target !== launch && event.target !== minus && event.target !== plus) return;
  event.preventDefault();
  if (!event.repeat && phase === 'ready') form.requestSubmit(launch);
});

function frame(now: number) {
  if (!celebration.hidden || !gameOver.hidden) {
    renderMap(now, reduced, field.world.id);
  } else if (!map.hidden) {
    renderMap(now, reduced, islandMap.activeWorld().id);
  } else if (game.hidden) {
    renderTitle(now, reduced);
  } else {
    if (shot && phase === 'flying' && now - started >= throwDuration(reduced) + flightDuration(field.origin, shot)) {
      launch.removeAttribute('aria-label');
      resolveShot(shot);
    }
    render(field, now, reduced, shot, started);
  }
  requestAnimationFrame(frame);
}

prepare();
updateSound();
updateMotion();
resize();
const observer = new ResizeObserver(resize);
observer.observe(arena);
observer.observe(document.querySelector('#board')!);
requestAnimationFrame(frame);
