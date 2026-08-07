import { GameObject } from './gameObject';

export interface WebHandData {
  handedness: 'Left' | 'Right';
  indexTip: { x: number; y: number }; // In Canvas pixels
  middleTip: { x: number; y: number };
  thumbTip: { x: number; y: number }; // In Canvas pixels
  pinchCenter: { x: number; y: number };
  pinchDistancePx: number;
  handScalePx: number;
  pinchRatio: number;
  isPinching: boolean;
  pinchedFinger: 'index' | 'middle' | 'both' | 'none';
  detectedGesture?: 1 | 2 | 3 | 4 | null; // Mapped to gesture options
  gestureSymbol?: string;
  landmarksPx: { x: number; y: number }[];
}

export function detectOptionGesture(landmarksPx: { x: number; y: number }[]): { gestureIndex: 1 | 2 | 3 | 4 | null; symbol: string } {
  if (!landmarksPx || landmarksPx.length < 21) return { gestureIndex: null, symbol: '' };

  const wrist = landmarksPx[0];
  const thumbTip = landmarksPx[4];
  const thumbMcp = landmarksPx[2];
  const indexTip = landmarksPx[8];
  const indexMcp = landmarksPx[5];
  const middleTip = landmarksPx[12];
  const middleMcp = landmarksPx[9];
  const ringTip = landmarksPx[16];
  const ringMcp = landmarksPx[13];
  const pinkyTip = landmarksPx[20];
  const pinkyMcp = landmarksPx[17];

  // A finger is extended if tip is higher (y is smaller) than its MCP joint
  const isIndexExt = indexTip.y < indexMcp.y - 15;
  const isMiddleExt = middleTip.y < middleMcp.y - 15;
  const isRingExt = ringTip.y < ringMcp.y - 15;
  const isPinkyExt = pinkyTip.y < pinkyMcp.y - 15;
  const isThumbUp = thumbTip.y < thumbMcp.y - 10 && thumbTip.y < wrist.y - 30;

  // Option 1: ☝️ Index Finger (Index only)
  if (isIndexExt && !isMiddleExt && !isRingExt && !isPinkyExt) {
    return { gestureIndex: 1, symbol: '☝️' };
  }

  // Option 2: ✌️ Peace Sign (Index + Middle)
  if (isIndexExt && isMiddleExt && !isRingExt && !isPinkyExt) {
    return { gestureIndex: 2, symbol: '✌️' };
  }

  // Option 3: 👍 Thumbs Up (Thumb up, all fingers curled)
  if (isThumbUp && !isIndexExt && !isMiddleExt && !isRingExt && !isPinkyExt) {
    return { gestureIndex: 3, symbol: '👍' };
  }

  // Option 4: ✋ Open Palm (All 4 fingers extended)
  if (isIndexExt && isMiddleExt && isRingExt && isPinkyExt) {
    return { gestureIndex: 4, symbol: '✋' };
  }

  return { gestureIndex: null, symbol: '' };
}

export interface HandGrabState {
  handLabel: 'Left' | 'Right';
  targetObject: GameObject;
  offsetX: number;
  offsetY: number;
}

export class InteractionManager {
  pinchThresholdPx: number;
  // Map hand label ('Left'|'Right') to active grab state
  activeGrabs: Map<'Left' | 'Right', { targetObject: GameObject; offsetX: number; offsetY: number }> = new Map();

  constructor(pinchThresholdPx: number = 45) {
    this.pinchThresholdPx = pinchThresholdPx;
  }

  processInteractions(hands: WebHandData[], gameObjectOrArray: GameObject | GameObject[], dt: number = 0.016) {
    const gameObjects = Array.isArray(gameObjectOrArray) ? gameObjectOrArray : [gameObjectOrArray];

    if (!hands || hands.length === 0) {
      // Release all active grabs if no hands detected
      this.activeGrabs.forEach(({ targetObject }) => {
        if (targetObject.state === 'grabbed') {
          targetObject.release();
        }
      });
      this.activeGrabs.clear();

      gameObjects.forEach((obj) => {
        obj.targetDistanceScale = 1.0;
        obj.userDistanceCm = 60;
        if (obj.state === 'hovered') {
          obj.state = 'idle';
        }
      });
      return;
    }

    // Dynamic user camera/screen distance estimation from primary hand scale
    const primaryHand = hands[0];
    if (primaryHand) {
      const handPx = primaryHand.handScalePx;
      const estimatedDistCm = Math.round(Math.max(25, Math.min(200, (60 * 80) / Math.max(15, handPx))));
      // Moderate inverted depth scaling curve: ~0.70x when very close, 1.0x at 60cm, ~1.30x when far away
      const invertedDepthScale = 1.0 + (80.0 - handPx) * 0.006;

      gameObjects.forEach((obj) => {
        obj.userDistanceCm = estimatedDistCm;
        obj.targetDistanceScale = Math.max(obj.minScale, Math.min(obj.maxScale, invertedDepthScale));
      });
    }

    // Track which objects are grabbed this frame
    const currentlyGrabbedObjs = new Set<GameObject>();

    // 1. Process active grabs per hand
    hands.forEach((hand) => {
      const activeGrab = this.activeGrabs.get(hand.handedness);

      if (activeGrab) {
        const { targetObject, offsetX, offsetY } = activeGrab;

        if (hand.isPinching) {
          currentlyGrabbedObjs.add(targetObject);
          targetObject.updateDrag(hand.pinchCenter.x, hand.pinchCenter.y, offsetX, offsetY, dt);
        } else {
          // Release grab when pinch opens
          targetObject.release();
          this.activeGrabs.delete(hand.handedness);
        }
      }
    });

    // Clean up stale grabs for hands no longer present
    const detectedLabels = new Set(hands.map((h) => h.handedness));
    this.activeGrabs.forEach((grab, handLabel) => {
      if (!detectedLabels.has(handLabel)) {
        grab.targetObject.release();
        this.activeGrabs.delete(handLabel);
      }
    });

    // 2. Check for NEW grabs and hovers on remaining ungrabbed objects
    hands.forEach((hand) => {
      // Skip if this hand is already grabbing an object
      if (this.activeGrabs.has(hand.handedness)) return;

      const { x: indexX, y: indexY } = hand.indexTip;
      const { x: pinchX, y: pinchY } = hand.pinchCenter;

      // Find all objects touched by this hand with forgiving 35px grab distance buffer
      const touchedObjects = gameObjects.filter(
        (obj) =>
          !currentlyGrabbedObjs.has(obj) &&
          (obj.containsPoint(indexX, indexY) ||
            obj.containsPoint(pinchX, pinchY) ||
            obj.containsPoint(hand.middleTip.x, hand.middleTip.y) ||
            Math.hypot(obj.x - pinchX, obj.y - pinchY) < obj.baseSize * obj.scale * 0.65 + 35)
      );

      if (touchedObjects.length > 0) {
        // Find nearest touched object
        const closestObj = touchedObjects.reduce((prev, curr) => {
          const distPrev = Math.hypot(prev.x - pinchX, prev.y - pinchY);
          const distCurr = Math.hypot(curr.x - pinchX, curr.y - pinchY);
          return distCurr < distPrev ? curr : prev;
        });

        if (hand.isPinching) {
          const offsetX = closestObj.x - pinchX;
          const offsetY = closestObj.y - pinchY;

          this.activeGrabs.set(hand.handedness, {
            targetObject: closestObj,
            offsetX,
            offsetY,
          });

          currentlyGrabbedObjs.add(closestObj);
          closestObj.setGrabbed(pinchX, pinchY);
          closestObj.updateDrag(pinchX, pinchY, offsetX, offsetY, dt);
        } else {
          closestObj.state = 'hovered';
        }
      }
    });

    // Reset ungrabbed, untouched objects to idle
    gameObjects.forEach((obj) => {
      if (!currentlyGrabbedObjs.has(obj) && obj.state !== 'hovered') {
        const isHoveredByAny = hands.some(
          (h) => obj.containsPoint(h.indexTip.x, h.indexTip.y) || obj.containsPoint(h.pinchCenter.x, h.pinchCenter.y)
        );
        if (!isHoveredByAny) {
          obj.state = 'idle';
        }
      }
    });
  }
}
