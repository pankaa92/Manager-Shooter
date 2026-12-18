import { COMIC_CALLOUTS } from '../data/managers';
import { DartThrowRecord } from '../types/game';

export const DARTBOARD_SECTORS = [
  20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5,
] as const;

export const BOARD_RING_RATIOS = {
  innerBull: 0.088,
  outerBull: 0.195,
  tripleInner: 0.54,
  tripleOuter: 0.64,
  doubleInner: 0.89,
  doubleOuter: 1.0,
  rimOuter: 1.13,
} as const;

function pickCallout(list: string[], seed: number): string {
  return list[Math.abs(seed) % list.length];
}

export function evaluateDartHit(
  dx: number,
  dy: number,
  playableRadius: number,
  throwNumber: number
): DartThrowRecord {
  const dist = Math.hypot(dx, dy);
  const rNorm = dist / playableRadius;
  const normalizedX = dx / playableRadius;
  const normalizedY = dy / playableRadius;

  if (rNorm <= BOARD_RING_RATIOS.innerBull) {
    return {
      throwNumber,
      score: 50,
      multiplier: 1,
      sector: 50,
      label: 'BULL 50',
      isBullseye: true,
      isMiss: false,
      callout: pickCallout(COMIC_CALLOUTS.bullseye, throwNumber),
      normalizedX,
      normalizedY,
    };
  }

  if (rNorm <= BOARD_RING_RATIOS.outerBull) {
    return {
      throwNumber,
      score: 25,
      multiplier: 1,
      sector: 25,
      label: 'OUTER 25',
      isBullseye: true,
      isMiss: false,
      callout: pickCallout(COMIC_CALLOUTS.bullseye, throwNumber + 1),
      normalizedX,
      normalizedY,
    };
  }

  if (rNorm > BOARD_RING_RATIOS.doubleOuter) {
    return {
      throwNumber,
      score: 0,
      multiplier: 0,
      sector: 0,
      label: 'MISS',
      isBullseye: false,
      isMiss: true,
      callout: pickCallout(COMIC_CALLOUTS.miss, throwNumber),
      normalizedX,
      normalizedY,
    };
  }

  // Angle clockwise from top (12 o'clock = 0 rad)
  let angleDeg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  if (angleDeg < 0) angleDeg += 360;
  const sectorIdx = Math.floor(((angleDeg + 9) % 360) / 18);
  const sector = DARTBOARD_SECTORS[sectorIdx];

  if (rNorm >= BOARD_RING_RATIOS.tripleInner && rNorm <= BOARD_RING_RATIOS.tripleOuter) {
    return {
      throwNumber,
      score: sector * 3,
      multiplier: 3,
      sector,
      label: `T${sector}`,
      isBullseye: false,
      isMiss: false,
      callout: pickCallout(COMIC_CALLOUTS.triple, throwNumber + sector),
      normalizedX,
      normalizedY,
    };
  }

  if (rNorm >= BOARD_RING_RATIOS.doubleInner && rNorm <= BOARD_RING_RATIOS.doubleOuter) {
    return {
      throwNumber,
      score: sector * 2,
      multiplier: 2,
      sector,
      label: `D${sector}`,
      isBullseye: false,
      isMiss: false,
      callout: pickCallout(COMIC_CALLOUTS.double, throwNumber + sector),
      normalizedX,
      normalizedY,
    };
  }

  return {
    throwNumber,
    score: sector,
    multiplier: 1,
    sector,
    label: `${sector}`,
    isBullseye: false,
    isMiss: false,
    callout: pickCallout(COMIC_CALLOUTS.single, throwNumber + sector),
    normalizedX,
    normalizedY,
  };
}
