export enum GestureType {
  NONE = 'NONE',
  POINT = 'POINT',
  PINCH = 'PINCH',
  OPEN_PALM = 'OPEN PALM',
  THUMBS_UP = 'THUMBS UP',
  THUMBS_DOWN = 'THUMBS DOWN',
}

export interface Landmark {
  x: number; // 0 to 1
  y: number; // 0 to 1
  z: number;
}

export function detectGesture(
  landmarks: Landmark[],
  pinchDistancePx: number,
  pinchThresholdPx: number = 45
): GestureType {
  if (pinchDistancePx < pinchThresholdPx) {
    return GestureType.PINCH;
  }

  // Indices: Thumb 4, Index 8, Middle 12, Ring 16, Pinky 20
  // PIP joints: Index 6, Middle 10, Ring 14, Pinky 18
  const indexExtended = landmarks[8].y < landmarks[6].y;
  const middleExtended = landmarks[12].y < landmarks[10].y;
  const ringExtended = landmarks[16].y < landmarks[14].y;
  const pinkyExtended = landmarks[20].y < landmarks[18].y;

  const thumbTipY = landmarks[4].y;
  const thumbIpY = landmarks[3].y;
  const wristY = landmarks[0].y;

  if (indexExtended && middleExtended && ringExtended && pinkyExtended) {
    return GestureType.OPEN_PALM;
  }

  if (indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
    return GestureType.POINT;
  }

  const fingersFolded = !indexExtended && !middleExtended && !ringExtended && !pinkyExtended;
  if (fingersFolded) {
    if (thumbTipY < thumbIpY && thumbTipY < landmarks[2].y) {
      return GestureType.THUMBS_UP;
    } else if (thumbTipY > thumbIpY && thumbTipY > wristY - 0.05) {
      return GestureType.THUMBS_DOWN;
    }
  }

  return GestureType.NONE;
}
