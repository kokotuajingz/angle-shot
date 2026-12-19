export const WIDTH = 960;
export const HEIGHT = 540;
const DEG = Math.PI / 180;
const EPSILON = 1e-9;

export interface Point { x: number; y: number }
export interface Circle extends Point { radius: number }
export interface Wall extends Point { width: number; height: number }
export type AngleLimit = 180 | 360;

export const normalize = (angle: number) => ((angle % 360) + 360) % 360;
export const direction = (angle: number): Point => ({
  x: Math.cos(normalize(angle) * DEG),
  y: -Math.sin(normalize(angle) * DEG),
});
export const along = (origin: Point, ray: Point, distance: number): Point => ({
  x: origin.x + ray.x * distance,
  y: origin.y + ray.y * distance,
});
export function parseAngle(input: string, limit: AngleLimit): number | null {
  const value = input.trim();
  if (!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(value)) return null;
  const angle = Number(value.replace(',', '.'));
  return angle <= limit ? angle : null;
}
export function angleError(shot: number, target: number, limit: AngleLimit): number {
  const error = Math.abs(shot - target);
  return limit === 360 ? Math.min(error, 360 - error) : error;
}
export function angleType(angle: number): string {
  if (angle === 0) return 'Zero angle';
  if (angle < 90) return 'Acute angle';
  if (angle === 90) return 'Right angle';
  if (angle < 180) return 'Obtuse angle';
  if (angle === 180) return 'Straight angle';
  if (angle < 360) return 'Reflex angle';
  return 'Full turn';
}
export function circleDistance(origin: Point, ray: Point, circle: Circle): number {
  const x = circle.x - origin.x;
  const y = circle.y - origin.y;
  const radiusSquared = circle.radius ** 2;
  if (x ** 2 + y ** 2 <= radiusSquared) return 0;
  const forward = x * ray.x + y * ray.y;
  const perpendicular = x * ray.y - y * ray.x;
  const remaining = radiusSquared - perpendicular ** 2;
  if (forward < 0 || remaining < -EPSILON) return Infinity;
  return Math.max(0, forward - Math.sqrt(Math.max(0, remaining)));
}
function rectangleInterval(origin: Point, ray: Point, wall: Wall): [number, number] {
  let near = -Infinity;
  let far = Infinity;
  for (const [value, slope, min, max] of [
    [origin.x, ray.x, wall.x, wall.x + wall.width],
    [origin.y, ray.y, wall.y, wall.y + wall.height],
  ]) {
    if (Math.abs(slope) < EPSILON) {
      if (value < min || value > max) return [Infinity, -Infinity];
      continue;
    }
    const a = (min - value) / slope;
    const b = (max - value) / slope;
    near = Math.max(near, Math.min(a, b));
    far = Math.min(far, Math.max(a, b));
  }
  return [near, far];
}
export function rectangleDistance(origin: Point, ray: Point, wall: Wall): number {
  const [near, far] = rectangleInterval(origin, ray, wall);
  return far >= Math.max(near, 0) ? Math.max(near, 0) : Infinity;
}
export function cast(origin: Point, ray: Point, target: Circle, walls: Wall[]) {
  const targetAt = circleDistance(origin, ray, target);
  const wallAt = Math.min(...walls.map(wall => rectangleDistance(origin, ray, wall)));
  const [, edge] = rectangleInterval(origin, ray, { x: 0, y: 0, width: WIDTH, height: HEIGHT });
  const distance = Math.min(edge, wallAt, targetAt);
  const outcome = wallAt === distance ? 'BLOCKED' : targetAt === distance ? 'HIT' : 'MISS';
  return { point: along(origin, ray, distance), outcome } as const;
}

export function viewport(width: number, height: number) {
  const scale = Math.min(width / WIDTH, height / HEIGHT);
  return { scale, x: Math.max(0, (width - WIDTH * scale) / 2),
    y: Math.max(0, (height - HEIGHT * scale) / 2) };
}

