import type { MissionConfig, PredictedOutcome, TrajectoryPreview, Vec2 } from '../types';

export const GM = 12_500_000;
export const R_HORIZON = 44;
export const R_CAPTURE = 56;
export const R_HILLS_RING = 138;
export const R_HILLS_OUTER = 150;
export const R_TELEMETRY_EDGE = 395;
export const R_WORLD_BOUND = 470;

export const MIN_LAUNCH_SPEED = 95;
export const MAX_LAUNCH_SPEED = 245;

export interface StarBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: Vec2[];
}

export function powerToSpeed(power: number): number {
  const clamped = Math.max(0.12, Math.min(1, power));
  return MIN_LAUNCH_SPEED + clamped * (MAX_LAUNCH_SPEED - MIN_LAUNCH_SPEED);
}

export function aimVectorFromAnglePower(angleDeg: number, power: number): Vec2 {
  const rad = (angleDeg * Math.PI) / 180;
  const speed = powerToSpeed(power);
  return {
    x: Math.cos(rad) * speed,
    y: Math.sin(rad) * speed,
  };
}

export function computeEjectionKmS(periapsisDist: number, tightnessBoost: number): number {
  const innerBest = R_CAPTURE + 8;
  const sweetness = Math.max(0, Math.min(1, (R_HILLS_OUTER - periapsisDist) / (R_HILLS_OUTER - innerBest)));
  const baseKmS = 840 + Math.pow(sweetness, 0.78) * 620;
  return Math.round(baseKmS * tightnessBoost);
}

/**
 * Integrates a single Velocity-Verlet step under Sagittarius A* gravity at (0, 0).
 */
export function stepGravity(body: { x: number; y: number; vx: number; vy: number }, dt: number): void {
  const r2 = body.x * body.x + body.y * body.y;
  const r = Math.sqrt(r2) || 1;
  const invR3 = -GM / (r2 * r);
  const ax0 = body.x * invR3;
  const ay0 = body.y * invR3;

  const nx = body.x + body.vx * dt + 0.5 * ax0 * dt * dt;
  const ny = body.y + body.vy * dt + 0.5 * ay0 * dt * dt;

  const nr2 = nx * nx + ny * ny;
  const nr = Math.sqrt(nr2) || 1;
  const nInvR3 = -GM / (nr2 * nr);
  const ax1 = nx * nInvR3;
  const ay1 = ny * nInvR3;

  body.x = nx;
  body.y = ny;
  body.vx += 0.5 * (ax0 + ax1) * dt;
  body.vy += 0.5 * (ay0 + ay1) * dt;
}

/**
 * Predicts the binary barycenter's Keplerian approach path and classifies the outcome.
 */
export function predictTrajectory(
  spawn: Vec2,
  angleDeg: number,
  power: number,
  mission: MissionConfig,
): TrajectoryPreview {
  const vel = aimVectorFromAnglePower(angleDeg, power);
  const body = { x: spawn.x, y: spawn.y, vx: vel.x, vy: vel.y };
  const points: Vec2[] = [{ x: body.x, y: body.y }];

  const dt = 0.012;
  const maxSteps = 220;
  let minDist = Math.hypot(body.x, body.y);
  let outcome: PredictedOutcome = 'flyby';
  let periDist = minDist;
  let passedPeriapsis = false;

  for (let i = 0; i < maxSteps; i++) {
    const prevRdot = (body.x * body.vx + body.y * body.vy) / (Math.hypot(body.x, body.y) || 1);
    stepGravity(body, dt);
    const dist = Math.hypot(body.x, body.y);
    if (dist < minDist) {
      minDist = dist;
    }

    if (i % 3 === 0) {
      points.push({ x: body.x, y: body.y });
    }

    if (dist <= R_CAPTURE) {
      outcome = 'horizon';
      periDist = dist;
      break;
    }

    const rdot = (body.x * body.vx + body.y * body.vy) / (dist || 1);
    if (!passedPeriapsis && prevRdot < 0 && rdot >= 0) {
      passedPeriapsis = true;
      periDist = dist;
      if (dist <= R_HILLS_OUTER) {
        outcome = 'tidal';
        // Stop preview shortly after breakup point so the player sees the sweet-spot zone clearly
        points.push({ x: body.x, y: body.y });
        break;
      }
    }

    if (dist > R_WORLD_BOUND + 30 && rdot > 0) {
      break;
    }
  }

  const estimatedKmS =
    outcome === 'tidal' ? computeEjectionKmS(periDist, mission.binaryTightnessBoost) : 0;

  return {
    points,
    minDist,
    outcome,
    estimatedKmS,
  };
}

/**
 * Splits the binary barycenter at periapsis into a tightly captured S-star
 * and a hypervelocity ejected star via the Hills Mechanism.
 */
export function resolveHillsBreakup(
  barycenter: { x: number; y: number; vx: number; vy: number },
  mission: MissionConfig,
): {
  captured: StarBody;
  ejected: StarBody;
  ejectionKmS: number;
  properMotionMasYr: number;
  originErrorPc: number;
} {
  const r = Math.hypot(barycenter.x, barycenter.y) || 1;
  const rx = barycenter.x / r;
  const ry = barycenter.y / r;

  const speed = Math.hypot(barycenter.vx, barycenter.vy) || 1;
  const tx = barycenter.vx / speed;
  const ty = barycenter.vy / speed;

  const ejectionKmS = computeEjectionKmS(r, mission.binaryTightnessBoost);

  // Captured star: pulled slightly inward into a tight eccentric S-star orbit around Sgr A*
  const capDist = Math.max(R_CAPTURE + 16, r - mission.binaryRadius * 0.9);
  const vCircCap = Math.sqrt(GM / capDist);
  const capSpeed = vCircCap * 0.9;
  const captured: StarBody = {
    x: rx * capDist,
    y: ry * capDist,
    vx: tx * capSpeed,
    vy: ty * capSpeed,
    trail: [{ x: rx * capDist, y: ry * capDist }],
  };

  // Ejected star: slingshotted violently outward on a hyperbolic escape trajectory
  const ejDist = r + mission.binaryRadius * 0.9;
  const visualEscapeSpeed = 370 + Math.min(280, (ejectionKmS / 1800) * 240);
  // Blend tangential velocity with slight outward radial kick so the blazing streak clears the core cleanly
  const dirX = tx * 0.94 + rx * 0.34;
  const dirY = ty * 0.94 + ry * 0.34;
  const dirLen = Math.hypot(dirX, dirY) || 1;
  const ejected: StarBody = {
    x: rx * ejDist,
    y: ry * ejDist,
    vx: (dirX / dirLen) * visualEscapeSpeed,
    vy: (dirY / dirLen) * visualEscapeSpeed,
    trail: [{ x: rx * ejDist, y: ry * ejDist }],
  };

  // Realistic-feeling Gaia telemetry values derived from ejection velocity
  const properMotionMasYr = Number((3.2 + (ejectionKmS / 1000) * 4.8).toFixed(2));
  const originErrorPc = Number((0.03 + Math.max(0, (r - R_CAPTURE) / 220) * 0.08).toFixed(2));

  return {
    captured,
    ejected,
    ejectionKmS,
    properMotionMasYr,
    originErrorPc,
  };
}

/**
 * Projects a world pointer position onto the reverse-telemetry path from the
 * ejected star's outer position back to Sagittarius A* (0, 0).
 * Returns progress in [0, 1] if the pointer is reasonably near the path, else null.
 */
export function computeTraceProgress(pointer: Vec2, ejectedEnd: Vec2): number | null {
  const sx = ejectedEnd.x;
  const sy = ejectedEnd.y;
  const len2 = sx * sx + sy * sy;
  if (len2 < 100) return null;

  // Segment goes from S (ejectedEnd, t=0) to O (0,0, t=1)
  const vx = -sx;
  const vy = -sy;
  const px = pointer.x - sx;
  const py = pointer.y - sy;

  const t = Math.max(0, Math.min(1, (px * vx + py * vy) / len2));
  const closestX = sx + vx * t;
  const closestY = sy + vy * t;
  const perpDist = Math.hypot(pointer.x - closestX, pointer.y - closestY);

  if (perpDist > 85) {
    return null;
  }
  return t;
}
