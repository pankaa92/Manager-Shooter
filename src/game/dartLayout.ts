import { BOARD_RING_RATIOS } from './dartScoring';

export interface DartArenaLayout {
  boardBaseX: number;
  boardBaseY: number;
  boardPlayableRadius: number;
  boardRimRadius: number;
  launchX: number;
  launchY: number;
  dockRadius: number;
  dartScale: number;
  hintX: number;
  hintY: number;
  hintText: string;
  showHint: boolean;
  windBadgeX: number;
  windBadgeY: number;
  windBadgeScale: number;
  showStickyNotes: boolean;
  stickyLeftX: number;
  stickyLeftY: number;
  stickyRightX: number;
  stickyRightY: number;
  maxPull: number;
}

export function computeDartArenaLayout(width: number, height: number): DartArenaLayout {
  const safeW = Math.max(260, width);
  const safeH = Math.max(200, height);
  const isShortLandscape = safeW > safeH && safeH < 520;
  const isNarrow = safeW < 480;

  const dockRadius = isShortLandscape ? 22 : isNarrow ? 26 : 30;
  const dartScale = isShortLandscape ? 0.9 : isNarrow ? 1.04 : 1.18;
  const launchX = safeW * 0.5;
  const launchY = isShortLandscape
    ? safeH - 32
    : safeH - (isNarrow || safeH < 620 ? 64 : 82);

  const availableAboveDock = launchY - dockRadius - (isShortLandscape ? 10 : 20);
  const topReserve = isNarrow && !isShortLandscape ? 48 : isShortLandscape ? 8 : 16;

  const maxRByHeight = Math.max(48, (availableAboveDock - topReserve) / (2 * BOARD_RING_RATIOS.rimOuter));
  const maxRByWidth = Math.max(48, (safeW - 24) / (2 * BOARD_RING_RATIOS.rimOuter));
  const maxCap = isShortLandscape ? 132 : 185;

  const boardPlayableRadius = Math.max(
    48,
    Math.min(maxRByWidth, maxRByHeight, maxCap)
  );
  const boardRimRadius = boardPlayableRadius * BOARD_RING_RATIOS.rimOuter;
  const boardBaseX = safeW * 0.5;
  const boardBaseY = Math.max(
    topReserve + boardRimRadius,
    topReserve + (availableAboveDock - topReserve) * 0.48
  );

  const windBadgeScale = isNarrow || isShortLandscape ? 0.8 : 1;
  const windBadgeX = safeW - (isNarrow || isShortLandscape ? 10 : 20);
  const windBadgeY = isNarrow || isShortLandscape ? 10 : 20;

  let hintX = launchX;
  let hintY = Math.min(safeH - 14, launchY + (isNarrow ? 40 : 46));
  let hintText = isNarrow
    ? 'DRAG DOWN & BACK · RELEASE TO THROW'
    : 'DRAG DOWN & BACK TO AIM · RELEASE TO THROW';
  let showHint = true;

  if (isShortLandscape) {
    if (safeW >= 500) {
      hintX = Math.max(105, launchX - dockRadius - 115);
      hintY = launchY;
      hintText = 'DRAG BACK & RELEASE';
    } else {
      showHint = false;
    }
  }

  const showStickyNotes = safeW >= 760 && safeH >= 460;
  const leftClearMax = Math.max(64, boardBaseX - boardRimRadius - 72);
  const rightClearMin = Math.min(safeW - 64, boardBaseX + boardRimRadius + 72);
  const stickyLeftX = Math.min(safeW * 0.14, leftClearMax);
  const stickyRightX = Math.max(safeW * 0.86, rightClearMin);

  return {
    boardBaseX,
    boardBaseY,
    boardPlayableRadius,
    boardRimRadius,
    launchX,
    launchY,
    dockRadius,
    dartScale,
    hintX,
    hintY,
    hintText,
    showHint,
    windBadgeX,
    windBadgeY,
    windBadgeScale,
    showStickyNotes,
    stickyLeftX,
    stickyLeftY: safeH * 0.28,
    stickyRightX,
    stickyRightY: safeH * 0.24,
    maxPull: Math.max(76, Math.min(210, safeH * 0.28)),
  };
}
