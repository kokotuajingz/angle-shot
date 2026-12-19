import { at, background, c, canvas, cream, gold, ink, oval, path, prepare, star, gem, titleIsland, launchPerch } from './art.ts';
import { along, direction, viewport } from './math.ts';
import { flightDuration, flightPoint, targetPass, throwDuration } from './flight.ts';
import type { Point, Wall } from './math.ts';
import { worldBackground } from './world-art.ts';
import type { ShotField, World } from './levels.ts';
import type { Shot } from './game.ts';

const DEG = Math.PI / 180;
const board = document.querySelector<HTMLElement>('#board')!;
let field = { width: 0, height: 0, left: 0, top: 0 };
let pixelRatio = 1;

export function resize() {
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const scene = canvas.getBoundingClientRect();
  canvas.width = Math.round(scene.width * pixelRatio);
  canvas.height = Math.round(scene.height * pixelRatio);
  const slot = board.getBoundingClientRect();
  field = { width: slot.width, height: slot.height, left: slot.left - scene.left, top: slot.top - scene.top };
}

export { prepare };

function line(from: Point, to: Point, color: string, width: number) {
  c.beginPath();
  c.moveTo(from.x, from.y);
  c.lineTo(to.x, to.y);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function stone({ x, y, width, height }: Wall) {
  c.save();
  c.beginPath();
  c.rect(x, y, width, height);
  c.clip();
  c.fillStyle = '#88645f';
  c.fillRect(x, y, width, height);
  const border = 3;
  c.fillStyle = '#bf9181';
  c.fillRect(x + border, y + border, width - border * 2, height - border * 2);
  at(x, y, 1, () => {
    path(`M3 4 H${width - 3} L${width * .75} 15 H13 L3 26Z`, '#f0bfa6');
    path(`M${width - 3} 10 V${height - 3} H9 L24 ${height - 17} L${width - 18} 35Z`, '#a57872');
    path('M14 21L24 36L17 51 M37 42L48 49 L41 60', '', '#865f60', 2);
  });
  c.restore();
}


function plane(point: Point, rotation: number, size: number, flutter = 0) {
  at(point.x, point.y, size, () => {
    c.rotate(rotation);
    c.scale(1, 1 + flutter);
    // The nose is the plane's anchor, including on the impact frame.
    path('M0 0 L-34 -14 L-25 -2 L-32 11 L-17 6 L-13 10Z', '#fff5d5', '#694a38', 1.4);
    path('M0 0 L-25 -2 L-32 11 L-17 6Z', '#efd2a4', '#9b7554', 1);
    path('M0 0 L-17 6 L-13 10Z', '#b38965');
    path('M-30 -11 L-6 -2 M-29 7 L-20 3', '', '#fffdf0', 1.2);
    path('M-26 -9 L-22 -8 M-23 -7 L-19 -6', '', '#af755f', .7);
  });
}

function pip(origin: Point, time: number, windup: number, pose: 'hold' | 'throw' | 'hit' | 'miss' | 'blocked', hop = 0) {
  const happy = pose === 'hit';
  const spread = happy || pose === 'throw';
  const bob = 1.3 * Math.sin(time * 3) - windup * 4;
  at(origin.x - 11, origin.y + 24 + bob, 1, () => {
    oval(0, 23, 27 - hop * .3, 5, '#315c434d');
    c.translate(0, -hop);
    path('M-13 10 L-14 21 M11 10 L13 21', '', ink, 6);
    oval(-14, 21, 9, 4, ink);
    oval(13, 21, 9, 4, ink);
    path(spread ? 'M-14 -8 Q-29 -7 -33 -17 M14 -9 Q27 -16 32 -24' : 'M-14 -6 Q-26 -3 -26 6 M13 -6 Q23 -7 25 -18', '', ink, 5);
    path('M-24 -7 Q-25 -26 0 -25 Q24 -25 24 -6 V7 Q23 20 0 18 Q-24 19 -24 7Z', '#e99167', ink, 2.8);
    path('M-18 -8 Q-18 -20 0 -20 Q18 -20 18 -8 V4 Q17 11 0 11 Q-17 11 -18 4Z', cream, '#ad664e', 1.7);
    path('M-24 -19 Q-16 -31 12 -26 Q19 -25 23 -19 L-21 -15Z', '#758b55', ink, 2.4);
    path('M0 -26 Q-3 -37 9 -38 Q8 -29 0 -26Z', '#b0be70', ink, 1.4);
    for (const x of [-7, 7]) {
      if (happy) at(x, -5, 1, () => path('M-3 0Q0-5 3 0', '', ink, 1.7));
      else oval(x, -6, 2.3, Math.sin(time * 2) > .993 ? .6 : 3.3, ink);
    }
    if (pose === 'blocked') path('M-12 -13 l7 2 m10 0 7-2', '', ink, 1.4);
    oval(-13, 0, 3, 1.8, '#df8c71'); oval(13, 0, 3, 1.8, '#df8c71');
    path(pose === 'miss' ? 'M-4 6 Q0 1 4 6' : pose === 'blocked' ? 'M-3 2 h6' : happy ? 'M-6 0 Q0 13 6 0Z' : 'M-4 1 Q0 7 4 1', happy ? ink : '', ink, 1.6);
    path('M-18 10 Q0 16 17 9 L17 15 Q4 21 -16 16Z M12 14 L25 14 L22 24 L15 20Z', '#557f74', ink, 1.3);
  });
}

function backdrop(time: number, theme: World['id'] = 'meadow') {
  c.resetTransform();
  const scale = Math.max(canvas.width / 1280, canvas.height / 720);
  c.setTransform(scale, 0, 0, scale, (canvas.width - 1280 * scale) / 2, (canvas.height - 720 * scale) / 2);
  if (theme === 'meadow') background(time, Math.sin(time * .23));
  else worldBackground(theme, time);
}

export function renderMap(now: number, reduced: boolean, theme: World['id']) {
  if (canvas.width && canvas.height) backdrop(reduced ? 0 : now / 1000, theme);
}

export function renderTitle(now: number, reduced: boolean) {
  if (!canvas.width || !canvas.height) return;
  const time = reduced ? 0 : now / 1000;
  backdrop(time);
  c.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  const width = canvas.width / pixelRatio;
  const height = canvas.height / pixelRatio;
  const portrait = height >= width;
  const scale = Math.min(width / (portrait ? 405 : 900), height / (portrait ? 650 : 450), 1.9);
  if (scale <= 0) return;
  at(width * (portrait ? .50 : .73), height * (portrait ? .73 : .58) + 3 * Math.sin(time * 1.2), scale, () => {
    titleIsland(0, 46, 1.07);
    pip({ x: -31, y: -4 }, time, 0, 'hold');
    plane({ x: -12, y: -7 }, -.61, .78);
    c.setLineDash([4, 8]);
    path('M-132 10 C-134 -61 -70 -93 -56 -70 S-84 -15 31 -89 Q65 -121 108 -145', '', '#fff9de', 3);
    c.setLineDash([]);
    // Drift is local to the title illustration and never uses a stage angle.
    const glide = Math.sin(time * .85);
    plane({ x: 113 + glide * 34, y: -150 - glide * 19 + Math.sin(time * 2) * 4 },
      -.55 + glide * .12, 2.15, Math.sin(time * 7) * .05);
    star(62, -141, 9); star(123, -182, 7, gold); star(-129, -80, 6);
  });
}

function wind(origin: Point, impact: Point, progress: number, time: number, distance: number) {
  const spin = Math.atan2(impact.y - origin.y, impact.x - origin.x);
  for (let i = 1; i <= 12; i++) {
    const offset = i * 8 / distance;
    if (progress <= offset) break;
    const point = flightPoint(origin, impact, progress - offset);
    at(point.x, point.y, 1, () => {
      c.rotate(spin);
      c.globalAlpha = (1 - i / 13) * .85;
      const drift = Math.sin(time * 9 + i) * 5;
      path(`M0 -4 q-7 ${drift} -16 2 M-4 5 q-5 ${-drift} -11 1`, '', i % 3 ? '#fff9df' : '#548579', 1.8);
    });
  }
}

function feedbackGeometry(level: ShotField, shot: Shot, elapsed: number, reduced: boolean) {
  const { origin, target, reference } = level;
  const hit = shot.outcome === 'HIT';
  if (hit) {
    c.setLineDash([5, 7]);
    line(origin, target, '#fff8e2', 5);
    line(origin, target, '#1b6558', 2.5);
    c.setLineDash([]);
  }
  line(origin, shot.point, cream, 6);
  line(origin, shot.point, '#974525', 3);
  if (hit && shot.angle > 0) {
    c.beginPath();
    c.arc(origin.x, origin.y, 45, -reference * DEG, (-reference - shot.angle) * DEG, true);
    c.strokeStyle = '#974525';
    c.lineWidth = 3;
    c.stroke();
  }
  oval(shot.point.x, shot.point.y, 4.5, 4.5, cream);
  oval(shot.point.x, shot.point.y, 2.4, 2.4, '#974525');
  plane(shot.point, Math.atan2(shot.ray.y, shot.ray.x), .78);
  const burst = Math.min(1, elapsed / 720);
  if (reduced || burst >= 1) return;
  c.save();
  c.globalAlpha = 1 - burst;
  c.beginPath();
  c.arc(shot.point.x, shot.point.y, 6 + burst * (hit ? 46 : 20), 0, Math.PI * 2);
  c.strokeStyle = hit ? '#fff5c0' : '#f4dfc3';
  c.lineWidth = 3;
  c.stroke();
  if (hit) {
    c.beginPath();
    c.arc(shot.point.x, shot.point.y, 4 + burst * 27, 0, Math.PI * 2);
    c.strokeStyle = '#e8a945';
    c.lineWidth = 1.5;
    c.stroke();
  }
  const count = hit ? 28 : 6;
  const colors = ['#cc6c50', '#f6c352', '#fff4cc', '#539988'];
  for (let i = 0; i < count; i++) {
    const p = along(shot.point, direction(i * 137), burst * (20 + i * 4));
    at(p.x, p.y + burst ** 2 * 30, 1, () => {
      c.rotate(i + burst * 4);
      if (i % 4 === 0) star(0, 0, 6, colors[i % colors.length]);
      else path('M-4 -2 L4 -3 L3 3 L-3 2Z', colors[i % colors.length]);
    });
  }
  c.restore();
}

export function render(level: ShotField, now: number, reduced: boolean, shot?: Shot, started = 0) {
  if (!canvas.width || !canvas.height) return;
  const time = reduced ? 0 : now / 1000;
  backdrop(time, level.world.id);
  c.resetTransform();
  const shade = c.createLinearGradient(0, canvas.height * .76, 0, canvas.height);
  shade.addColorStop(0, '#1d483d00');
  shade.addColorStop(1, '#1d483db3');
  c.fillStyle = shade;
  c.fillRect(0, canvas.height * .76, canvas.width, canvas.height * .24);
  const { scale, x, y } = viewport(field.width, field.height);
  if (!scale) return;
  c.setTransform(scale * pixelRatio, 0, 0, scale * pixelRatio,
    (x + field.left) * pixelRatio, (y + field.top) * pixelRatio);
  c.lineJoin = 'round';
  c.lineCap = 'round';

  const elapsed = now - started;
  const windup = throwDuration(reduced);
  const duration = shot ? flightDuration(level.origin, shot) : 0;
  const progress = shot ? Math.min(1, Math.max(0, (elapsed - windup) / duration)) : 0;
  const settled = progress >= 1 ? shot : undefined;
  const holding = !shot || elapsed < windup;
  const { origin, target, reference } = level;

  launchPerch(origin.x - 11, origin.y + 48);
  level.walls.forEach(stone);
  const pass = shot && targetPass(origin, shot, target);
  const close = pass && pass.clearance > target.radius && pass.clearance <= target.radius + 14
    && pass.progress <= 1 && progress > 0 && Math.abs(progress - pass.progress) < .09;
  const ringColor = settled?.outcome === 'HIT' ? '#875223' : '#694d34';
  oval(target.x, target.y, target.radius, target.radius, '#fff7ddcf');
  // The visible rim is drawn on the original collision radius.
  c.beginPath();
  c.arc(target.x, target.y, target.radius, 0, 2 * Math.PI);
  c.lineWidth = 5;
  c.strokeStyle = '#fff5db';
  c.stroke();
  c.beginPath();
  c.arc(target.x, target.y, target.radius, 0, 2 * Math.PI);
  c.lineWidth = 2.1;
  c.strokeStyle = ringColor;
  c.stroke();
  gem(target.x, target.y, target.radius / 43, time);
  oval(target.x, target.y, 2.5, 2.5, ink);

  const tip = along(origin, direction(reference), 118);
  c.setLineDash([9, 6]);
  line(origin, tip, cream, 7);
  line(origin, tip, ink, 3);
  c.setLineDash([]);
  at(tip.x, tip.y, 1, () => {
    c.rotate(-reference * DEG);
    path('M-10 -6 L3 0 L-10 6Z', ink);
  });
  const bend = holding && shot ? Math.sin(Math.PI * elapsed / windup) : 0;
  const impactAge = elapsed - windup - duration;
  const reaction = settled ? settled.outcome.toLowerCase() as 'hit' | 'miss' | 'blocked' : holding ? 'hold' : 'throw';
  const hop = reaction === 'hit' && !reduced ? Math.sin(Math.PI * Math.min(1, impactAge / 460)) * 15 : 0;
  pip(origin, time, bend, reaction, hop);
  if (holding) {
    plane({ x: origin.x - bend * 10, y: origin.y - 5 - bend * 9 }, -.45 - bend * .24, .85);
  } else if (shot && !settled) {
    const distance = Math.hypot(shot.point.x - origin.x, shot.point.y - origin.y);
    if (!reduced) wind(origin, shot.point, progress, time, distance);
    plane(flightPoint(origin, shot.point, progress), Math.atan2(shot.ray.y, shot.ray.x),
      .86, reduced ? 0 : Math.sin(time * 32) * (close ? .17 : .07));
  }
  if (settled) feedbackGeometry(level, settled, elapsed - windup - duration, reduced);
  oval(origin.x, origin.y, 4, 4, ink);
}
