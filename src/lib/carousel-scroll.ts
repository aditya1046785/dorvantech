export interface CardSlideTransform {
  offset: number;
  translateXPercent: number;
  opacity: number;
  scale: number;
  isActive: boolean;
  zIndex: number;
}

export interface HorizontalTrackState {
  position: number;
  activeIndex: number;
  clampedProgress: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function smoothstep(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function resolveInnerPosition(
  progress: number,
  segments: number,
  edgeHold: number,
  midHold: number,
): number {
  const innerSpan = 1 - 2 * edgeHold;
  const totalMidHolds = Math.max(0, segments - 1) * midHold;
  const transitionSpan = (innerSpan - totalMidHolds) / segments;
  let cursor = edgeHold;

  for (let i = 0; i < segments; i++) {
    const transEnd = cursor + transitionSpan;
    if (progress <= transEnd) {
      const localT = transitionSpan > 0 ? (progress - cursor) / transitionSpan : 1;
      return i + smoothstep(localT);
    }
    cursor = transEnd;
    if (i < segments - 1 && progress <= cursor + midHold) {
      return i + 1;
    }
    cursor += midHold;
  }

  return segments;
}

export function computeTrackState(
  progress: number,
  cardCount: number,
  holdRatio = 0.26,
): HorizontalTrackState {
  const clampedProgress = clamp(progress, 0, 1);
  if (cardCount <= 1) {
    return { position: 0, activeIndex: 0, clampedProgress };
  }

  const maxIndex = cardCount - 1;
  const edgeHold = clamp(holdRatio * 0.45, 0.04, 0.14);
  const midHold = clamp(holdRatio * 0.5, 0.06, 0.16);

  if (clampedProgress <= edgeHold) {
    return { position: 0, activeIndex: 0, clampedProgress };
  }
  if (clampedProgress >= 1 - edgeHold) {
    return { position: maxIndex, activeIndex: maxIndex, clampedProgress };
  }

  const position = resolveInnerPosition(clampedProgress, maxIndex, edgeHold, midHold);
  return {
    position,
    activeIndex: clamp(Math.round(position), 0, maxIndex),
    clampedProgress,
  };
}

export function computeCardSlideTransform(
  cardIndex: number,
  position: number,
  travelPercent = 104,
): CardSlideTransform {
  const offset = cardIndex - position;
  const absOffset = Math.abs(offset);
  const clampedOffset = clamp(offset, -1.15, 1.15);

  const translateXPercent = Number((clampedOffset * travelPercent).toFixed(3));
  const opacity = Number(clamp(1 - absOffset * 0.92, 0, 1).toFixed(3));
  const scale = Number((1 - clamp(absOffset, 0, 1) * 0.035).toFixed(4));
  const isActive = absOffset < 0.5;
  const zIndex = isActive ? 20 : Math.max(1, 10 - Math.round(absOffset * 5));

  return { offset, translateXPercent, opacity, scale, isActive, zIndex };
}

export function progressForCardIndex(cardIndex: number, cardCount: number): number {
  if (cardCount <= 1) return 0;
  return clamp(cardIndex, 0, cardCount - 1) / (cardCount - 1);
}
