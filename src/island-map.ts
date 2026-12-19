import type { Campaign } from './campaign.ts';
import type { Landmark, Level, World } from './levels.ts';

const landmarks: Record<Landmark, { grass: string; rock: string; illustration: string }> = {
  lantern: {
    grass: '#94ad6a', rock: '#bd8568',
    illustration: '<path d="M82 66V25q0-10 11-10h13" fill="none" stroke="#385451" stroke-width="4"/><path d="M101 21h10l5 9v16h-20V30Z" fill="#f9cc73"/><path d="M96 32h20m-10-10v24" fill="none"/><path d="m52 43 3-5 3 5 5 3-5 3-3 5-3-5-5-3Z" fill="#fff3b7" stroke="none"/>',
  },
  windmill: {
    grass: '#a0b382', rock: '#aa8776',
    illustration: '<path d="M68 64l5-33h20l6 33Z" fill="#e6c59f"/><path d="m68 34 15-15 15 15Z" fill="#b96c62"/><path d="M80 63V51q4-6 8 0v12" fill="#895b50"/><path d="M83 31 60 27l2-7 21 5 2-20 7 2-3 24 20 3-2 7-24-4-2 19-7-2Z" fill="#fff4d5"/>',
  },
  flowers: {
    grass: '#9caf66', rock: '#c28b65',
    illustration: '<path d="M65 67V41m20 24V24m20 42V40M65 58l-11-8m31 5 10-9m10 10 9-6" fill="none" stroke="#537451" stroke-width="3"/><g stroke="#985c6a"><path d="M85 16c-9-12-20 4-9 9-7 9 8 15 10 5 7 8 17-3 7-8 7-8-6-14-8-6Z" fill="#edb2ad"/><circle cx="85" cy="23" r="4" fill="#f6cd76"/></g><circle cx="65" cy="39" r="8" fill="#ffe7aa"/><circle cx="105" cy="37" r="9" fill="#f6c5a5"/>',
  },
  trail: {
    grass: '#87a77e', rock: '#ac7f6b',
    illustration: '<path d="M60 66q8-15 25-20 13-3 15-20h10q-2 20-23 28-12 4-13 12Z" fill="#e9cc9b" stroke="none"/><path d="M94 39V13m0 1 20 2-5 6 5 6-20-2" fill="#de8c70" stroke="#604c48" stroke-width="2.5"/><path d="M48 60q5-10 9 0m60-9q5-10 9 0" fill="none" stroke="#50765d"/>',
  },
  stones: {
    grass: '#a6ae74', rock: '#a48171',
    illustration: '<path d="m51 64 2-33 8-8 13 4 4 34ZM94 65l-3-23 7-10 14 1 6 33Z" fill="#b59b92"/><path d="m53 32 8-9 13 4-9 6-4 27h-10Zm41 11 4-11 14 1-6 9-2 22H94Z" fill="#edd1b7"/><path d="m61 37 4 5-4 6m43-2 5 6-3 7" fill="none"/>',
  },
  moon: {
    grass: '#8ca2a3', rock: '#9b849c',
    illustration: '<path d="M96 16a22 22 0 1 0 9 39 23 23 0 0 1-9-39Z" fill="#ffe1a1" stroke="#a37a64"/><path d="m115 19 2 5 6 2-6 2-2 6-2-6-5-2 5-2Zm-65 19 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#fff0c7" stroke="none"/>',
  },
};

const worldLand = {
  valley: { grass: '#e3b871', rock: '#c38560' },
  cloud: { grass: '#c4b7d6', rock: '#978bb9' },
  cavern: { grass: '#84b7ac', rock: '#676891' },
  stars: { grass: '#9aadb9', rock: '#82779b' },
};

function islandArt(landmark: Landmark, world: World) {
  const { illustration, ...meadowColors } = landmarks[landmark];
  const { grass, rock } = world.id === 'meadow' ? meadowColors : worldLand[world.id];
  return `<svg class="island-art" viewBox="0 0 168 120" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="84" cy="113" rx="37" ry="4" fill="#35594a" opacity=".13"/>
    <path d="M19 70q12 4 18 17l19 8 12 13 18 1 14-11 21-8 11-14 17-5Z" fill="${rock}" stroke="#6e5e51" stroke-width="2"/>
    <path d="m42 78 17 15 12 4 10 11 1-26Zm53 7 8 11 14-8 5-9Z" fill="#f5cb9f" opacity=".42"/>
    <path d="M19 69q-2-5 10-9 14-11 39-8 16-4 40 0 31 1 40 13 9 9-10 14-15 5-29 2-13 8-29 2-14 6-27-1-30 4-34-13Z" fill="${grass}" stroke="#4b6755" stroke-width="2"/>
    <path d="M27 68q31-13 70-12 31 0 44 11m-91 5 11-1m52 1 13-2" fill="none" stroke="#f9eab7" stroke-width="2" opacity=".7" stroke-linecap="round"/>
    <g stroke="#62584d" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${illustration}</g>
    <path d="m39 66-3-5m3 5 4-4m88 6-2-5m2 5 4-4" fill="none" stroke="#526f58" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`;
}

export function createIslandMap(
  container: HTMLElement, switcher: HTMLElement, levels: Level[], campaign: Campaign, select: (index: number) => void,
) {
  const worlds = new Map<Level['world'], { level: Level; index: number }[]>();
  levels.forEach((level, index) => {
    const entries = worlds.get(level.world) ?? [];
    entries.push({ level, index });
    worlds.set(level.world, entries);
  });
  const nodes: HTMLButtonElement[] = [];
  const pages = new Map<World, { section: HTMLElement; tab: HTMLButtonElement; progress: HTMLElement }>();

  let active = levels[0].world;
  function showWorld(world: World) {
    active = world;
    for (const [entry, { section, tab }] of pages) {
      section.hidden = entry !== world;
      tab.setAttribute('aria-pressed', String(entry === world));
    }
  }
  const observer = new ResizeObserver(entries => {
    for (const { target } of entries) drawTrail(target as HTMLElement);
  });

  for (const [world, entries] of worlds) {
    const section = document.createElement('section');
    section.dataset.world = world.id;
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'world-tab';
    tab.textContent = world.title;
    tab.addEventListener('click', () => showWorld(world));
    switcher.append(tab);
    const progress = document.createElement('p');
    progress.className = 'world-progress';
    pages.set(world, { section, tab, progress });
    const title = document.createElement('h3');
    title.textContent = world.title;
    const route = document.createElement('div');
    route.className = 'island-route';
    route.insertAdjacentHTML('afterbegin', '<svg class="map-trail" aria-hidden="true"><path/></svg>');
    const list = document.createElement('ol');
    list.className = 'island-list';
    entries.forEach(({ level, index }, position) => {
      const item = document.createElement('li');
      for (const columns of [2, 3]) {
        const row = Math.floor(position / columns);
        const col = position % columns;
        item.style.setProperty(`--r${columns}`, String(row + 1));
        item.style.setProperty(`--c${columns}`, String(row % 2 ? columns - col : col + 1));
      }
      const button = document.createElement('button');
      button.className = 'island-stop';
      button.type = 'button';
      button.innerHTML = `${islandArt(level.landmark, world)}<span class="stop-name"><b>${index + 1}</b><span></span></span><span class="map-stars" hidden></span>`;
      button.querySelector('.stop-name span')!.textContent = level.title;
      button.addEventListener('click', () => select(index));
      nodes[index] = button;
      item.append(button);
      list.append(item);
    });
    route.append(list);
    section.append(title, progress, route);
    container.append(section);
    observer.observe(route);
  }

  function refresh() {
    for (const [index, button] of nodes.entries()) {
      const record = campaign.record(index);
      const unlocked = campaign.unlocked(index);
      button.disabled = !unlocked;
      button.dataset.state = record ? 'complete' : unlocked ? 'open' : 'locked';
      const status = button.querySelector<HTMLElement>('.map-stars')!;
      status.hidden = unlocked && !record;
      status.textContent = record ? '★'.repeat(record.stars) + '☆'.repeat(3 - record.stars) : 'Locked';
      const result = record ? ` · ${record.stars} of 3 stars · Best ${Math.round(record.score)}` : unlocked ? '' : ' · Locked';
      button.setAttribute('aria-label', `${index + 1} ${levels[index].title}${result}`);
    }
    for (const [world, { progress }] of pages) {
      const stats = campaign.summary(world);
      progress.textContent = `${stats.completed} / ${stats.total} cleared`;
    }
  }

  showWorld(levels[0].world);
  refresh();
  return { nodes, showWorld, refresh, activeWorld: () => active };
}

function drawTrail(route: HTMLElement) {
  const bounds = route.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const points = Array.from(route.querySelectorAll('.island-art')).map(art => {
    const box = art.getBoundingClientRect();
    return { x: box.left - bounds.left + box.width / 2, y: box.top - bounds.top + box.height * .58 };
  });
  const trail = points.map(({ x, y }, i) => {
    if (!i) return `M${x} ${y}`;
    const from = points[i - 1];
    if (Math.abs(from.y - y) < 40) {
      return `Q${(from.x + x) / 2} ${y - 29} ${x} ${y}`;
    }
    const bend = x > bounds.width / 2 ? 38 : -38;
    return `C${from.x + bend} ${from.y + 28} ${x + bend} ${y - 28} ${x} ${y}`;
  }).join(' ');
  route.querySelector('path')!.setAttribute('d', trail);
}
