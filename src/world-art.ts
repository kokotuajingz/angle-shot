import { at, c, cacheScene, oval, path, star } from './art.ts';
import type { World } from './levels.ts';

type Theme = Exclude<World['id'], 'meadow'>;
const colors: Record<Theme, [string, string, string]> = {
  valley: ['#e4cba3', '#fff1d4', '#dbab81'],
  cloud: ['#bec7e1', '#faf0eb', '#c6b9da'],
  cavern: ['#b3a9c8', '#eee1ef', '#877caa'],
  stars: ['#a8b3d7', '#f0e2ed', '#9f95c2'],
};

function paperSky(theme: Theme) {
  const [sky, mist, ground] = colors[theme];
  const wash = c.createLinearGradient(0, 0, 0, 720);
  wash.addColorStop(0, sky);
  wash.addColorStop(.45, mist);
  wash.addColorStop(1, ground);
  c.fillStyle = wash;
  c.fillRect(0, 0, 1280, 720);
  const glow = c.createRadialGradient(650, 330, 50, 650, 330, 565);
  glow.addColorStop(0, '#fff6dcb0');
  glow.addColorStop(1, '#fff6dc00');
  c.fillStyle = glow;
  c.fillRect(0, 0, 1280, 720);
  for (let i = 1; i <= 1450; i++) {
    oval((i * 421.729) % 1280, (i * 139.331) % 720, .6 + i % 3 * .24, .45,
      i % 2 ? '#fff6dd57' : '#674d691c', -.24);
  }
}

function cloud(x: number, y: number, scale: number, shade: string, top: string) {
  at(x, y, scale, () => {
    path('M-134 1Q-109-18-81-15Q-74-46-40-35Q-24-78 25-62Q52-55 58-30Q88-42 108-12Q144-11 158 5Q63 22-134 1Z', shade);
    path('M-130 0Q-106-15-81-15Q-74-46-40-35Q-26-71 10-65Q43-65 58-30Q83-42 103-16Q129-14 152 2Q50 10-130 0Z', top);
  });
}

function yucca(x: number, y: number, size: number) {
  at(x, y, size, () => {
    path('M0 4Q-4-11-27-27Q-6-26 2-8Q-2-23 4-43Q10-24 7-10Q14-27 33-33Q25-11 11-2Q21-10 42-8Q20 6 0 4Z', '#6f835b', '#656448', 1.3);
    path('M2 2Q6-10 4-31M9 1 28-23', '', '#d0c287', 1.5);
  });
}

function valley() {
  oval(960, 175, 73, 73, '#ffe0a8');
  cloud(245, 169, 1.1, '#dcba953b', '#fff2d9c4');
  cloud(1080, 306, 1.4, '#ebc7a64d', '#fff0d3ba');
  path('M0 473Q226 395 392 500T775 475T1280 435V720H0Z', '#eac796');
  path('M0 560Q207 460 438 557T934 527T1280 548V720H0Z', '#dfad7e');
  path('M0 640Q260 531 525 622Q737 696 969 574Q1137 524 1280 603V720H0Z', '#c98f67');
  for (const side of [0, 1]) {
    c.save();
    if (side) { c.translate(1280, 0); c.scale(-1, 1); }
    path('M0 272 60 303 79 368 140 381 175 452 232 473 282 573 234 640 0 663Z', '#a76c59');
    path('M0 287 53 310 73 376 132 397 161 460 220 485 255 560 192 580 143 520 91 505 54 448 0 436Z', '#d6a375');
    path('m0 413 62 33 27 57 57 16 38 63-27 10-46-61-60-15-29-60L0 445Z', '#f0c498');
    path('M13 552Q106 567 169 617M17 574Q103 589 156 629M707 634q104 9 211-45', '', '#f0c49f', 2);
    yucca(97, 499, .9); yucca(195, 572, .65); yucca(25, 633, 1.2);
    c.restore();
  }
}

function cloudscape() {
  cloud(164, 298, 1.36, '#ad9fc65c', '#f9ebf3d9');
  cloud(1030, 220, 1.3, '#afa3c85a', '#fff0f6d9');
  cloud(543, 552, 2.35, '#b5a5d069', '#f9ebf2a6');
  cloud(1004, 626, 2.15, '#9389b68a', '#e6d6ecba');
  for (const [x, y, s] of [[83, 432, 1.4], [1170, 382, 1.35], [977, 556, .57], [280, 562, .53]]) {
    at(x, y, s, () => {
      path('M-116 8-82 54-48 64-19 106 12 118 32 89 73 74 119 10Z', '#9383b5', '#7c759a', 2);
      path('m-79 20 32 43 28 8 21 37 13-78Z', '#c3add1');
      path('M-116 10Q-132-2-96-16Q-42-29 26-23Q82-24 119-1Q141 20 94 29Q19 42-74 30Q-113 27-116 10Z', '#91a7aa');
      path('M-116 4Q-107-17-71-19Q35-37 110-4Q124 6 102 13Q6 34-99 17Z', '#cbd3c4');
      for (const n of [-68, -41, 53, 78]) {
        path(`M${n} 11q-3-14 4-21q5 13 4 21`, '', '#728e8c', 1.6);
        star(n + 3, -12, 4, '#fff1e7');
      }
    });
  }
}

function crystal(x: number, y: number, size: number, tilt: number, base: string, gleam: string) {
  at(x, y, size, () => {
    c.rotate(tilt);
    path('M-18 0-21-56 0-87 20-57 16 0Z', base, '#5b5474', 2.1);
    path('M0-84-19-56-7-49-5-1H4L6-49 17-57Z', gleam);
    path('M-20-56-7-49 6-49 20-57 M-7-49 0-84 6-49', '', '#fff0e8aa', 1.8);
  });
}

function cavern() {
  path('M0 0H1280V177L1182 123 1083 121 1015 66 896 60 785 24 641 49 468 36 365 66 266 70 187 145 72 191 0 234Z', '#877da8');
  path('M0 0H1280V56L1182 47 1089 70 1012 27 886 31 785 11 641 34 462 23 344 51 278 61 189 123 0 154Z', '#a197bb');
  for (const side of [0, 1]) {
    c.save();
    if (side) { c.translate(1280, 0); c.scale(-1, 1); }
    path('M0 287 76 370 104 455 171 473 225 534 373 565 435 614 691 720H0Z', '#71688f');
    path('M0 392 77 448 81 506 178 537 224 582 384 610 462 669 0 720Z', '#a392b5');
    crystal(46, 547, 1.55, -.33, '#759ba9', '#b8e8df');
    crystal(106, 541, 1.2, .29, '#af83b9', '#ebc5de');
    crystal(166, 582, .98, .11, '#719d9a', '#aae0cb');
    crystal(199, 591, .61, .35, '#bd91a3', '#f1ccd1');
    for (const [x, y] of [[77, 329], [158, 397], [232, 510]]) star(x, y, 5, '#fceadf');
    c.restore();
  }
  path('M0 646Q219 580 486 675T936 636T1280 632V720H0Z', '#776b965f');
}

function planet(x: number, y: number, scale: number, shade: string, highlight: string, rings: boolean) {
  at(x, y, scale, () => {
    if (rings) oval(0, 0, 105, 23, '#f3dfb9', -.23);
    oval(0, 0, 62, 62, shade);
    path('M-56-20Q-19-64 34-51Q10-67-20-53Q-52-44-56-20Z', highlight);
    path('M-60 4Q-9 16 59-15 M-56 21Q0 32 61 4 M-43 42Q7 47 50 27', '', highlight, 4);
    if (rings) path('M-101 16Q-72 39 16 20Q88 5 101-18Q72 1 10 12Q-58 27-101 16Z', '#fff0ca');
  });
}

function starfield() {
  for (let i = 0; i < 91; i++) {
    const x = (i * 147.7) % 1280, y = (i * 91.93) % 720;
    const edge = x < 275 || x > 1005 || y < 170 || y > 575;
    if (edge) star(x, y, i % 8 === 0 ? 5.4 : 1.8, i % 3 ? '#fff3dd' : '#f2c989');
  }
  cloud(489, 616, 2.75, '#948bb75d', '#e5c9df9a');
  cloud(1006, 534, 1.7, '#8e87b657', '#efc8d6a1');
  planet(119, 267, 1.23, '#b48dba', '#efd0df', true);
  planet(1122, 425, 1.45, '#ceab98', '#f6d5bb', true);
  planet(977, 151, .47, '#8fa9bb', '#d9e6d8', false);
  planet(227, 634, .64, '#9e8fba', '#d3bfd8', false);
  path('M0 694Q207 551 435 653Q680 733 886 666Q1136 595 1280 654V720H0Z', '#877dab80');
}

const scenes = { valley, cloud: cloudscape, cavern, stars: starfield };
const cache = new Map<Theme, HTMLCanvasElement>();

export function worldBackground(theme: Theme, time: number) {
  let scene = cache.get(theme);
  if (!scene) {
    scene = cacheScene(() => {
      paperSky(theme);
      scenes[theme]();
    });
    cache.set(theme, scene);
  }
  c.drawImage(scene, -32, -22, 1344, 764);
  if (theme === 'cloud' || theme === 'valley') {
    const drift = Math.sin(time * .24) * 23;
    cloud(227 + drift, 362, .6, '#fff3e217', '#fff3e247');
    cloud(1126 - drift, 259, .66, '#fff3e217', '#fff3e247');
  } else {
    for (let i = 1; i <= 8; i++) {
      const x = i % 2 ? 54 + i * 23 : 1243 - i * 19;
      star(x, 145 + i * 56, 3 + Math.sin(time * 1.4 + i) * 1.3, '#fff0d5');
    }
  }
}
