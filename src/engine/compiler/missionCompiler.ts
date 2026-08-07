import {
  MissionSpecification,
  SpawnKeyword,
  SupportedObjectType,
  TargetSlotConfig,
} from '../types/mission';
import { GameObject } from '../../lib/gameObject';
import { objectImageCache } from '../renderer/objectImageCache';
import { normalizeObjectType } from '../renderer/rendererRegistry';

export interface CompiledScene {
  gameObjects: GameObject[];
  targetSlots: TargetSlotConfig[];
  mission: MissionSpecification;
}

export function compileMissionToScene(
  mission: MissionSpecification,
  canvasWidth: number = 1280,
  canvasHeight: number = 720
): CompiledScene {
  const gameObjects: GameObject[] = [];
  const targetSlots: TargetSlotConfig[] = [];

  // Spawn position lookup generator based on viewport dimensions
  const getCoordinates = (keyword: SpawnKeyword, index: number, total: number, isSlot: boolean = false): { x: number; y: number } => {
    // If it's a target slot, offset towards the right/center; if it's an object, default towards left/top
    const defaultObjX = canvasWidth * 0.22;
    const defaultSlotX = canvasWidth * 0.72;
    const midY = canvasHeight * 0.45;

    let rawX = defaultObjX;
    let rawY = midY;

    switch (keyword) {
      case 'left':
        rawX = canvasWidth * 0.20 + (index * 130);
        rawY = midY + (index % 2 === 0 ? -45 : 45);
        break;
      case 'right':
        rawX = canvasWidth * 0.78 - (index * 130);
        rawY = midY + (index % 2 === 0 ? -45 : 45);
        break;
      case 'center':
        rawX = isSlot ? canvasWidth * 0.68 + (index * 150) : canvasWidth * 0.32 + (index * 150);
        rawY = midY;
        break;
      case 'top_left':
        rawX = canvasWidth * 0.22 + (index * 130);
        rawY = canvasHeight * 0.28;
        break;
      case 'top_right':
        rawX = canvasWidth * 0.75 - (index * 130);
        rawY = canvasHeight * 0.28;
        break;
      case 'bottom_left':
        rawX = canvasWidth * 0.22 + (index * 130);
        rawY = canvasHeight * 0.52;
        break;
      case 'bottom_right':
        rawX = canvasWidth * 0.75 - (index * 130);
        rawY = canvasHeight * 0.52;
        break;
      case 'top':
        rawX = canvasWidth * 0.50 + ((index - (total - 1) / 2) * 160);
        rawY = canvasHeight * 0.28;
        break;
      case 'bottom':
        rawX = canvasWidth * 0.50 + ((index - (total - 1) / 2) * 160);
        rawY = canvasHeight * 0.52;
        break;
      default:
        if (isSlot) {
          rawX = defaultSlotX;
          rawY = canvasHeight * 0.28 + index * 140;
        } else {
          rawX = defaultObjX + (index % 2) * 140;
          rawY = canvasHeight * 0.28 + Math.floor(index / 2) * 140;
        }
        break;
    }

    // Strict boundary clamping so elements are strictly inside viewport
    const clampedX = Math.max(160, Math.min(1120, rawX));
    const clampedY = Math.max(140, Math.min(520, rawY));

    return { x: clampedX, y: clampedY };
  };

  // Determine difficulty scaling
  const diff = String(mission.difficulty || 'easy').toLowerCase();
  const baseObjSize = diff === 'easy' ? 140 : diff === 'medium' ? 115 : 95;
  const baseSlotRadius = diff === 'easy' ? 95 : diff === 'medium' ? 75 : 60;

  let rawObjects = (mission.interactiveObjects && mission.interactiveObjects.length > 0)
    ? mission.interactiveObjects
    : (mission.objects && mission.objects.length > 0)
    ? mission.objects
    : [];

  // Minimum 2 Objects Rule: Guarantee at least 2 interactive objects for every mission!
  if (rawObjects.length < 2) {
    if (rawObjects.length === 0) {
      const subject = (mission.subject || mission.title || '').toLowerCase();
      if (subject.includes('body') || subject.includes('me & my body') || subject.includes('doctor')) {
        rawObjects = [
          { id: 'obj_heart', type: 'heart', label: 'Kind Heart', spawnPosition: 'left', infoFact: 'Heart pumps blood through our body!' },
          { id: 'obj_eye', type: 'eye', label: 'Bright Eye', spawnPosition: 'top_left', infoFact: 'Eyes help us see the world!' },
        ];
      } else if (subject.includes('food') || subject.includes('fruit') || subject.includes('nutrition')) {
        rawObjects = [
          { id: 'obj_apple', type: 'apple', label: 'Red Apple', spawnPosition: 'left', infoFact: 'Apples are sweet and healthy!' },
          { id: 'obj_banana', type: 'banana', label: 'Yellow Banana', spawnPosition: 'top_left', infoFact: 'Bananas give us quick energy!' },
        ];
      } else if (subject.includes('math') || subject.includes('number') || subject.includes('shape')) {
        rawObjects = [
          { id: 'obj_star', type: 'star', label: 'Gold Star', spawnPosition: 'left', infoFact: 'Stars shine bright!' },
          { id: 'obj_circle', type: 'circle', label: 'Blue Circle', spawnPosition: 'top_left', infoFact: 'Circles are round!' },
        ];
      } else if (subject.includes('nature') || subject.includes('animal')) {
        rawObjects = [
          { id: 'obj_bear', type: 'bear', label: 'Mimo Bear', spawnPosition: 'left', infoFact: 'Bears love warm hugs!' },
          { id: 'obj_flower', type: 'flower', label: 'Pretty Flower', spawnPosition: 'top_left', infoFact: 'Flowers bloom in spring!' },
        ];
      } else if (subject.includes('space') || subject.includes('rocket')) {
        rawObjects = [
          { id: 'obj_rocket', type: 'rocket', label: 'Space Rocket', spawnPosition: 'left', infoFact: 'Rockets blast into space!' },
          { id: 'obj_star', type: 'star', label: 'Shiny Star', spawnPosition: 'top_left', infoFact: 'Stars light up the sky!' },
        ];
      } else {
        rawObjects = [
          { id: 'obj_1', type: 'star', label: 'Gold Star', spawnPosition: 'left', infoFact: 'Drag the star into the target slot!' },
          { id: 'obj_2', type: 'apple', label: 'Red Apple', spawnPosition: 'top_left', infoFact: 'Apples are fresh and sweet!' },
        ];
      }
    } else if (rawObjects.length === 1) {
      const existing = rawObjects[0];
      const existingType = (existing.type || 'star').toLowerCase();
      let secondType = 'heart';
      let secondLabel = 'Sweet Heart';
      if (existingType.includes('apple')) { secondType = 'banana'; secondLabel = 'Yellow Banana'; }
      else if (existingType.includes('heart')) { secondType = 'eye'; secondLabel = 'Bright Eye'; }
      else if (existingType.includes('star')) { secondType = 'heart'; secondLabel = 'Sweet Heart'; }
      else if (existingType.includes('car')) { secondType = 'bus'; secondLabel = 'Yellow Bus'; }
      else if (existingType.includes('rocket')) { secondType = 'planet'; secondLabel = 'Glowing Planet'; }
      else if (existingType.includes('bear')) { secondType = 'bunny'; secondLabel = 'Barnaby Bunny'; }
      else if (existingType.includes('circle')) { secondType = 'square'; secondLabel = 'Green Square'; }
      else if (existingType.includes('number')) { secondType = 'number_2'; secondLabel = 'Number 2 Block'; }
      else { secondType = 'star'; secondLabel = 'Gold Star'; }

      rawObjects = [
        existing,
        {
          id: `obj_${secondType}_2`,
          type: secondType as SupportedObjectType,
          label: secondLabel,
          spawnPosition: 'top_left',
          size: 'medium',
          infoFact: `Awesome ${secondLabel} discovery!`,
        },
      ];
    }
  }

  // Compile GameObjects
  const totalObjs = rawObjects.length;
  rawObjects.forEach((objConfig, idx) => {
    const coords = getCoordinates(objConfig.spawnPosition as SpawnKeyword, idx, totalObjs, false);
    const size = objConfig.size === 'large' ? 145 : objConfig.size === 'small' ? 90 : baseObjSize;

    const normType = normalizeObjectType(objConfig.type);
    const gameObj = new GameObject(normType, coords.x, coords.y, size);
    gameObj.id = objConfig.id || `obj_${normType}_${idx}`;
    gameObj.label = objConfig.label || objConfig.name || objConfig.type || 'Item';
    gameObj.infoFact = objConfig.infoFact || objConfig.voiceLabel || '';
    gameObj.targetSlotId = objConfig.targetSlot;
    
    // Configure default object scale limits
    gameObj.setMinMaxScale(0.70, 1.40);

    gameObjects.push(gameObj);
  });

  // Compile Target Slots
  if (mission.targetSlots && mission.targetSlots.length > 0) {
    const totalSlots = mission.targetSlots.length;
    mission.targetSlots.forEach((slotConfig, idx) => {
      const coords = getCoordinates(slotConfig.spawnPosition as SpawnKeyword, idx, totalSlots, true);
      const acceptsNorm = normalizeObjectType(slotConfig.acceptsType);
      targetSlots.push({
        ...slotConfig,
        acceptsType: acceptsNorm,
        x: coords.x,
        y: coords.y,
        radius: baseSlotRadius,
        isFilled: false,
      });
    });
  } else {
    // Robust Fallback: Automatically generate matching relatable target slots for game objects if none provided
    gameObjects.forEach((obj, idx) => {
      const coords = getCoordinates('center', idx, gameObjects.length, true);
      const slotId = `slot_auto_${obj.type}_${idx}`;
      obj.targetSlotId = slotId;

      const objTypeLower = obj.type.toLowerCase();
      let relatableLabel = `${obj.label} Target`;
      if (['cow', 'horse', 'pig', 'sheep', 'chick'].includes(objTypeLower)) relatableLabel = `${obj.label} Barn`;
      else if (['duck', 'frog', 'fish'].includes(objTypeLower)) relatableLabel = `${obj.label} Pond`;
      else if (['lion', 'bear', 'bunny', 'puppy', 'cat'].includes(objTypeLower)) relatableLabel = `${obj.label} Habitat`;
      else if (['apple', 'banana', 'orange', 'carrot', 'leaf'].includes(objTypeLower)) relatableLabel = `${obj.label} Bowl`;
      else if (['heart', 'eye', 'lungs', 'brain', 'ear', 'smile'].includes(objTypeLower)) relatableLabel = `${obj.label} Body Slot`;
      else if (['rocket', 'star', 'sun'].includes(objTypeLower)) relatableLabel = `${obj.label} Launchpad`;
      else if (['soap', 'rain_drop', 'water'].includes(objTypeLower)) relatableLabel = `${obj.label} Bath Tub`;
      else if (objTypeLower.startsWith('number_')) relatableLabel = `${obj.label} Count Box`;
      else if (['car', 'train'].includes(objTypeLower)) relatableLabel = `${obj.label} Garage`;

      targetSlots.push({
        id: slotId,
        label: relatableLabel,
        spawnPosition: 'center',
        acceptsType: obj.type,
        x: coords.x,
        y: coords.y,
        radius: baseSlotRadius,
        isFilled: false,
      });
    });
  }

  // Ensure every gameObject has a matching target slot acceptsType or ID
  gameObjects.forEach((obj) => {
    const hasSlot = targetSlots.some(
      (s) =>
        s.id === obj.targetSlotId ||
        s.acceptsType === obj.type ||
        (s.acceptsType && obj.type.toLowerCase().includes(s.acceptsType.toLowerCase())) ||
        (s.label && obj.label.toLowerCase().includes(s.label.toLowerCase()))
    );

    if (!hasSlot && targetSlots.length > 0) {
      // Point to first available slot as backup match
      obj.targetSlotId = targetSlots[0].id;
    }
  });

  // Ensure tasks exist with minimal, clean instructions
  if (!mission.tasks || mission.tasks.length === 0) {
    mission.tasks = gameObjects.map((obj, idx) => {
      const slot = targetSlots[idx] || targetSlots[0];
      const slotName = slot?.label ? slot.label.replace(/ Target Slot| Target/gi, '').trim() : 'Slot';
      return {
        step: idx + 1,
        stepNumber: idx + 1,
        action: 'drag',
        objectId: obj.id,
        targetSlotId: slot?.id || targetSlots[0]?.id,
        instruction: `Place ${obj.label} in ${slotName}`,
        hint: `Look for the glowing ${slotName}!`,
      };
    });
  } else {
    // Simplify & clean any wordy instructions for minimal task UI
    mission.tasks = mission.tasks.map((t, idx) => {
      const obj = gameObjects.find((g) => g.id === t.objectId || g.type === t.objectId) || gameObjects[idx] || gameObjects[0];
      const slot = targetSlots.find((s) => s.id === t.targetSlotId) || targetSlots[idx] || targetSlots[0];
      const slotName = slot?.label ? slot.label.replace(/ Target Slot| Target/gi, '').trim() : 'Slot';

      let cleanInst = t.instruction || `Place ${obj?.label || 'item'} in ${slotName}`;
      cleanInst = cleanInst
        .replace(/Pinch (and|&) drag /gi, 'Place ')
        .replace(/ into the .* Target Slot!/gi, '')
        .replace(/ into the /gi, ' in ')
        .replace(/ Target Slot!/gi, '')
        .replace(/!$/, '');

      if (!cleanInst.toLowerCase().startsWith('place ') && !cleanInst.toLowerCase().startsWith('match ') && !cleanInst.toLowerCase().startsWith('put ')) {
        cleanInst = `Place ${cleanInst}`;
      }

      return {
        ...t,
        instruction: cleanInst,
      };
    });
  }

  // ⚡ INSTANT ZERO-LATENCY PRE-LOAD: Pre-render and cache all task-related images into memory
  const taskObjectTypes: SupportedObjectType[] = gameObjects.map((g) => g.type);
  objectImageCache.preloadMissionObjects(taskObjectTypes);

  return {
    gameObjects,
    targetSlots,
    mission,
  };
}
