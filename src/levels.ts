import { along, direction } from './math.ts';
import type { AngleLimit, Circle, Point, Wall } from './math.ts';

export const worlds = [
  { id: 'meadow', title: 'Meadow of Light' },
  { id: 'valley', title: 'Golden Valley' },
  { id: 'cloud', title: 'Cloud Kingdom' },
  { id: 'cavern', title: 'Crystal Cavern' },
  { id: 'stars', title: 'Beyond the Stars' },
] as const;
export type World = typeof worlds[number];
export type Landmark = 'lantern' | 'windmill' | 'flowers' | 'trail' | 'stones' | 'moon';

interface Target {
  targetAngle: number;
  target: Circle;
}

export interface Level {
  id: string;
  world: World;
  landmark: Landmark;
  title: string;
  concept: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  origin: Point;
  reference: number;
  limit: AngleLimit;
  walls: Wall[];
  targets: [Target, ...Target[]];
  briefing?: string;
}

export type ShotField = Level & Target;

export function fieldFor(level: Level, targetIndex = 0): ShotField {
  return { ...level, ...level.targets[targetIndex] };
}

type TargetLayout = [angle: number, distance: number, radius: number];
type LevelLayout = Omit<Level, 'world' | 'origin' | 'limit' | 'walls' | 'targets'> & {
  origin: [x: number, y: number];
  limit?: AngleLimit;
  walls?: Wall[];
  first: TargetLayout;
  more?: TargetLayout[];
};

function level(world: World, { origin: [x, y], first, more = [], limit = 180, walls = [], ...data }: LevelLayout): Level {
  const origin = { x, y };
  const place = ([targetAngle, distance, radius]: TargetLayout): Target => ({
    targetAngle,
    target: { ...along(origin, direction(data.reference + targetAngle), distance), radius },
  });
  return { ...data, world, origin, limit, walls, targets: [place(first), ...more.map(place)] };
}

export const levels = [
  // Meadow of Light
  level(worlds[0], { id: 'first-light', title: 'First light', landmark: 'lantern', concept: 'Estimate a familiar acute turn',
    difficulty: 1, origin: [245, 430], reference: 0, first: [40, 420, 42],
    briefing: 'Start at the dashed ray. Use − and + to set a counterclockwise turn, then launch.' }),
  level(worlds[0], { id: 'clover-bank', title: 'Clover bank', landmark: 'flowers', concept: 'Distinguish a shallow turn from the baseline',
    difficulty: 1, origin: [250, 337], reference: 0, first: [22, 390, 49],
    briefing: 'Hold − or + to change the angle faster. You can also type it.' }),
  level(worlds[0], { id: 'slope-garden', title: 'Slope garden', landmark: 'trail', concept: 'Move from a shallow acute angle toward a steeper one',
    difficulty: 1, origin: [310, 446], reference: 0, first: [58, 328, 40] }),
  level(worlds[0], { id: 'quarter-turn', title: 'Quarter turn', landmark: 'windmill', concept: 'Recognize perpendicular directions',
    difficulty: 1, origin: [408, 429], reference: 0, first: [90, 318, 37] }),
  level(worlds[0], { id: 'buttercup-bend', title: 'Buttercup bend', landmark: 'lantern', concept: 'Estimate past a quarter turn',
    difficulty: 1, origin: [583, 423], reference: 0, first: [115, 326, 42] }),
  level(worlds[0], { id: 'across-meadow', title: 'Across the meadow', landmark: 'flowers', concept: 'Distinguish an obtuse turn from a straight angle',
    difficulty: 2, origin: [701, 434], reference: 0, first: [142, 417, 35] }),

  // Golden Valley
  level(worlds[1], { id: 'date-palm-rise', title: 'Date palm rise', landmark: 'flowers', concept: 'Estimate an acute turn with a long arm',
    difficulty: 2, origin: [232, 468], reference: 0, first: [32, 530, 42] }),
  level(worlds[1], { id: 'echo-terrace', title: 'Echo terrace', landmark: 'trail', concept: 'Recognize the same turn after translating it and shortening the arm',
    difficulty: 2, origin: [464, 355], reference: 0, first: [32, 285, 26] }),
  level(worlds[1], { id: 'sun-pillar', title: 'Sun pillar', landmark: 'windmill', concept: 'Recognize a right angle from a raised reference',
    difficulty: 2, origin: [671, 396], reference: 0, first: [90, 284, 31] }),
  level(worlds[1], { id: 'sirocco-crossing', title: 'Sirocco crossing', landmark: 'lantern', concept: 'Estimate an obtuse turn with a distant target',
    difficulty: 2, origin: [718, 445], reference: 0, first: [132, 485, 36] }),
  level(worlds[1], { id: 'sandstone-line', title: 'Sandstone line', landmark: 'stones', concept: 'Recognize opposite rays forming a straight angle',
    difficulty: 2, origin: [678, 270], reference: 0, first: [180, 487, 31] }),
  level(worlds[1], { id: 'last-sunbeam', title: 'Last sunbeam', landmark: 'moon', concept: 'Distinguish a shallow offset from a straight angle',
    difficulty: 2, origin: [797, 361], reference: 0, first: [168, 605, 26] }),

  // Cloud Kingdom
  level(worlds[2], { id: 'tilted-trail', title: 'Tilted trail', landmark: 'trail', concept: 'Measure from a sloped ray',
    difficulty: 2, origin: [350, 437], reference: 26, first: [38, 348, 30] }),
  level(worlds[2], { id: 'sailmaker-turn', title: 'Sailmaker turn', landmark: 'windmill', concept: 'Recognize a right angle after rotation',
    difficulty: 3, origin: [704, 395], reference: 50, first: [90, 376, 32] }),
  level(worlds[2], { id: 'updraft-post', title: 'Updraft post', landmark: 'lantern', concept: 'Measure an acute turn from a vertical ray',
    difficulty: 3, origin: [660, 399], reference: 90, first: [52, 391, 29] }),
  level(worlds[2], { id: 'rain-shelf', title: 'Rain shelf', landmark: 'stones', concept: 'Follow a counterclockwise turn from a downward sloped ray',
    difficulty: 3, origin: [235, 181], reference: 315, first: [20, 500, 32] }),
  level(worlds[2], { id: 'cloud-mirror', title: 'Cloud mirror', landmark: 'flowers', concept: 'Recognize an acute angle across a different orientation',
    difficulty: 3, origin: [687, 137], reference: 154, first: [52, 460, 27] }),
  level(worlds[2], { id: 'violet-verge', title: 'Violet verge', landmark: 'moon', concept: 'Estimate a wide turn that crosses the horizontal direction',
    difficulty: 3, origin: [265, 412], reference: 284, first: [118, 480, 24] }),

  // Crystal Cavern
  level(worlds[3], { id: 'between-stones', title: 'Between the stones', landmark: 'stones', concept: 'Thread a straight flight between two obstacles',
    difficulty: 3, origin: [245, 432], reference: 0, first: [30, 520, 27],
    walls: [{ x: 460, y: 198, width: 64, height: 68 }, { x: 460, y: 322, width: 64, height: 88 }] }),
  level(worlds[3], { id: 'amethyst-slit', title: 'Amethyst slit', landmark: 'lantern', concept: 'Use an oblique opening to narrow the viable turns',
    difficulty: 4, origin: [220, 318], reference: 340, first: [27, 560, 30],
    walls: [{ x: 485, y: 144, width: 48, height: 121 }, { x: 485, y: 296, width: 48, height: 120 }] }),
  level(worlds[3], { id: 'twin-lanterns', title: 'Twin lanterns', landmark: 'flowers', concept: 'Re-estimate two turns from the same vertex, then approach the second crystal past a wall',
    difficulty: 4, origin: [463, 442], reference: 0, first: [32, 401, 30], more: [[132, 421, 28]],
    walls: [{ x: 337, y: 363, width: 50, height: 57 }] }),
  level(worlds[3], { id: 'prism-arches', title: 'Prism arches', landmark: 'windmill', concept: 'Compare two routes past different faces of an obstacle',
    difficulty: 4, origin: [221, 370], reference: 330, first: [36, 577, 25], more: [[65, 475, 25]],
    walls: [{ x: 436, y: 231, width: 59, height: 94 }, { x: 580, y: 342, width: 54, height: 121 }] }),
  level(worlds[3], { id: 'grotto-switchback', title: 'Grotto switchback', landmark: 'trail', concept: 'Compare acute and obtuse turns from a nonhorizontal baseline',
    difficulty: 4, origin: [663, 407], reference: 45, first: [39, 308, 25], more: [[120, 510, 26]],
    walls: [{ x: 440, y: 245, width: 65, height: 96 }, { x: 440, y: 368, width: 65, height: 66 }] }),
  level(worlds[3], { id: 'three-echoes', title: 'Three echoes', landmark: 'moon', concept: 'Plan three distinct lines of flight through an obstacle field',
    difficulty: 5, origin: [473, 420], reference: 0, first: [26, 398, 26],
    more: [[91, 312, 25], [153, 398, 24]],
    walls: [{ x: 574, y: 266, width: 61, height: 63 }, { x: 305, y: 268, width: 58, height: 61 }] }),

  // Beyond the Stars
  level(worlds[4], { id: 'south-of-saturn', title: 'South of Saturn', landmark: 'lantern', concept: 'Interpret a reflex turn beneath the starting ray',
    difficulty: 3, origin: [628, 145], reference: 0, limit: 360, first: [216, 402, 32] }),
  level(worlds[4], { id: 'around-sky', title: 'Around the sky', landmark: 'moon', concept: 'Measure a reflex turn from an oblique reference',
    difficulty: 3, origin: [375, 127], reference: 25, limit: 360, first: [293, 320, 30] }),
  level(worlds[4], { id: 'homeward-orbit', title: 'Homeward orbit', landmark: 'windmill', concept: 'Compare a full turn and zero turn that share a direction',
    difficulty: 3, origin: [292, 350], reference: 18, limit: 360, first: [360, 560, 26] }),
  level(worlds[4], { id: 'comet-fork', title: 'Comet fork', landmark: 'flowers', concept: 'Switch between acute and reflex turns around a shared vertex',
    difficulty: 4, origin: [450, 260], reference: 105, limit: 360, first: [48, 350, 25], more: [[232, 369, 25]],
    walls: [{ x: 291, y: 213, width: 46, height: 58 }, { x: 642, y: 277, width: 41, height: 56 }] }),
  level(worlds[4], { id: 'ring-passage', title: 'Ring passage', landmark: 'stones', concept: 'Pick a reflex route through a narrow opening',
    difficulty: 5, origin: [263, 153], reference: 47, limit: 360, first: [292, 553, 23],
    walls: [{ x: 536, y: 102, width: 56, height: 143 }, { x: 536, y: 288, width: 56, height: 130 }] }),
  level(worlds[4], { id: 'starward-letter', title: 'Starward letter', landmark: 'trail', concept: 'Combine rotated, reflex and full-turn reasoning across three passages',
    difficulty: 5, origin: [465, 280], reference: 148, limit: 360, first: [360, 376, 24],
    more: [[98, 240, 22], [205, 420, 26]],
    walls: [{ x: 291, y: 102, width: 44, height: 61 }, { x: 291, y: 211, width: 44, height: 56 },
      { x: 263, y: 397, width: 136, height: 14 }, { x: 423, y: 397, width: 106, height: 14 },
      { x: 685, y: 176, width: 43, height: 123 }, { x: 685, y: 321, width: 43, height: 100 }] }),
];
