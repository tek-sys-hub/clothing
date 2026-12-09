export interface StageKeyframe {
  rel: number;
  xPct: number; // Horizontal center anchor (% of stage width)
  yPct: number; // Vertical offset (% of stage height, negative = higher up in perspective)
  scale: number;
  blurPx: number;
  opacity: number;
  shadowOpacity: number;
}

/**
 * Unified 3D diagonal runway curve:
 * - At rest (rel <= -0.92), previous look is 100% invisible so no ghost shoulder lingers at the right edge.
 * - Queued models (rel = 1..4) sit in a cohesive overlapping runway formation receding left & upward.
 */
const KEYFRAMES: StageKeyframe[] = [
  {
    rel: -0.95,
    xPct: 112.0,
    yPct: 9.5,
    scale: 1.44,
    blurPx: 3.0,
    opacity: 0.0,
    shadowOpacity: 0.0,
  },
  {
    rel: -0.5,
    xPct: 86.0,
    yPct: 4.8,
    scale: 1.24,
    blurPx: 0.8,
    opacity: 0.92,
    shadowOpacity: 0.14,
  },
  {
    rel: 0.0,
    xPct: 57.5,
    yPct: 0.0,
    scale: 1.0,
    blurPx: 0.0,
    opacity: 1.0,
    shadowOpacity: 0.24,
  },
  {
    rel: 1.0,
    xPct: 39.2,
    yPct: -4.2,
    scale: 0.74,
    blurPx: 1.5,
    opacity: 0.98,
    shadowOpacity: 0.17,
  },
  {
    rel: 2.0,
    xPct: 29.0,
    yPct: -7.2,
    scale: 0.57,
    blurPx: 4.2,
    opacity: 0.92,
    shadowOpacity: 0.12,
  },
  {
    rel: 3.0,
    xPct: 21.8,
    yPct: -9.4,
    scale: 0.45,
    blurPx: 8.0,
    opacity: 0.78,
    shadowOpacity: 0.08,
  },
  {
    rel: 4.0,
    xPct: 16.2,
    yPct: -11.0,
    scale: 0.36,
    blurPx: 13.0,
    opacity: 0.46,
    shadowOpacity: 0.04,
  },
  {
    rel: 5.05,
    xPct: 11.5,
    yPct: -12.2,
    scale: 0.28,
    blurPx: 18.5,
    opacity: 0.0,
    shadowOpacity: 0.0,
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export function getWrappedRel(
  lookIndex: number,
  progress: number,
  totalLooks: number
): number {
  let rel = (((lookIndex - progress) % totalLooks) + totalLooks) % totalLooks;
  if (rel > totalLooks - 1.5) {
    rel -= totalLooks;
  }
  return rel;
}

export function sampleRunwayPose(rel: number): StageKeyframe {
  if (rel <= KEYFRAMES[0].rel) {
    return { ...KEYFRAMES[0], rel };
  }
  const last = KEYFRAMES[KEYFRAMES.length - 1];
  if (rel >= last.rel) {
    return { ...last, rel };
  }

  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    const k0 = KEYFRAMES[i];
    const k1 = KEYFRAMES[i + 1];
    if (rel >= k0.rel && rel <= k1.rel) {
      const rawT = (rel - k0.rel) / (k1.rel - k0.rel);
      const t = lerp(rawT, smoothstep(rawT), 0.22);
      return {
        rel,
        xPct: lerp(k0.xPct, k1.xPct, t),
        yPct: lerp(k0.yPct, k1.yPct, t),
        scale: lerp(k0.scale, k1.scale, t),
        blurPx: lerp(k0.blurPx, k1.blurPx, t),
        opacity: lerp(k0.opacity, k1.opacity, t),
        shadowOpacity: lerp(k0.shadowOpacity, k1.shadowOpacity, t),
      };
    }
  }

  return { ...KEYFRAMES[2], rel };
}
