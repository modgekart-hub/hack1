import {
  MissionSpecification,
  SupportedObjectType,
  EnvironmentType,
  InteractiveObjectConfig,
  MissionTask,
  TargetSlotConfig,
} from '../types/mission';

export const VALID_OBJECT_TYPES: SupportedObjectType[] = [
  'heart',
  'lungs',
  'brain',
  'kidney',
  'dna',
  'atom',
  'planet',
  'cell',
  'flower',
  'leaf',
  'molecule',
  'beaker',
];

export const VALID_ENVIRONMENTS: EnvironmentType[] = [
  'medical_lab',
  'space_observatory',
  'microscope_lab',
  'chemistry_bench',
  'deep_space',
];

export interface ValidationResult {
  valid: boolean;
  sanitizedMission: MissionSpecification;
  warnings: string[];
}

export function validateAndSanitizeMission(raw: any): ValidationResult {
  const warnings: string[] = [];

  // Default fallback mission if raw input is completely malformed
  const fallbackMission: MissionSpecification = {
    title: 'Human Circulatory & Respiratory System',
    subject: 'Biology',
    description: 'Explore and position the vital human organs to restore cardiovascular and respiratory alignment.',
    environment: 'medical_lab',
    difficulty: 'medium',
    objects: [
      {
        id: 'lung1',
        type: 'lungs',
        label: 'Lungs',
        spawnPosition: 'left',
        interactive: true,
        targetSlot: 'slot_chest',
        infoFact: 'Lungs supply oxygen to the bloodstream and release carbon dioxide during respiration.',
      },
      {
        id: 'heart1',
        type: 'heart',
        label: 'Heart',
        spawnPosition: 'center',
        interactive: true,
        targetSlot: 'slot_chest',
        infoFact: 'The human heart pumps approximately 2,000 gallons of blood every day.',
      },
      {
        id: 'kidney1',
        type: 'kidney',
        label: 'Kidney',
        spawnPosition: 'right',
        interactive: true,
        targetSlot: 'slot_abdomen',
        infoFact: 'Kidneys filter roughly 150 quarts of blood daily to remove waste products.',
      },
    ],
    targetSlots: [
      { id: 'slot_chest', label: 'Thoracic Cavity', spawnPosition: 'top_right', acceptsType: 'heart' },
      { id: 'slot_abdomen', label: 'Abdominal Cavity', spawnPosition: 'bottom_right', acceptsType: 'kidney' },
    ],
    tasks: [
      {
        step: 1,
        action: 'grab',
        objectId: 'heart1',
        instruction: 'Pinch your thumb and index finger together to grab the Heart.',
        hint: 'Move your hand over the Heart until the green highlight appears, then pinch.',
      },
      {
        step: 2,
        action: 'drop',
        objectId: 'heart1',
        targetSlotId: 'slot_chest',
        instruction: 'Drag and place the Heart into the Thoracic Cavity target slot.',
        hint: 'Hold the pinch and drag the Heart toward the glowing blue target circle.',
      },
      {
        step: 3,
        action: 'grab',
        objectId: 'kidney1',
        instruction: 'Grab the Kidney and position it in the Abdominal Cavity slot.',
        hint: 'Use pinch gesture on the Kidney object.',
      },
    ],
  };

  if (!raw || typeof raw !== 'object') {
    return { valid: false, sanitizedMission: fallbackMission, warnings: ['Input mission JSON was null or not an object. Loaded default mission.'] };
  }

  // Sanitize title & description
  const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title : 'AI Interactive Mission';
  const subject = typeof raw.subject === 'string' && raw.subject.trim() ? raw.subject : 'General Science';
  const description = typeof raw.description === 'string' && raw.description.trim() ? raw.description : 'Interactive Gesture Mission';
  const difficulty = ['easy', 'medium', 'hard'].includes(raw.difficulty) ? raw.difficulty : 'medium';

  // Sanitize environment
  let environment: EnvironmentType = 'medical_lab';
  if (VALID_ENVIRONMENTS.includes(raw.environment as EnvironmentType)) {
    environment = raw.environment;
  } else {
    warnings.push(`Environment '${raw.environment}' unsupported. Defaulting to 'medical_lab'.`);
  }

  // Sanitize objects
  const rawObjects = Array.isArray(raw.objects) ? raw.objects : [];
  const sanitizedObjects: InteractiveObjectConfig[] = [];

  rawObjects.forEach((obj: any, idx: number) => {
    let type: SupportedObjectType = 'heart';
    if (VALID_OBJECT_TYPES.includes(obj.type as SupportedObjectType)) {
      type = obj.type;
    } else {
      warnings.push(`Object #${idx + 1} type '${obj.type}' unsupported. Replacing with 'atom'.`);
      type = 'atom';
    }

    const id = typeof obj.id === 'string' && obj.id.trim() ? obj.id : `${type}_${idx + 1}`;
    const label = typeof obj.label === 'string' && obj.label.trim() ? obj.label : type.toUpperCase();
    const spawnPosition = obj.spawnPosition || (idx % 3 === 0 ? 'left' : idx % 3 === 1 ? 'center' : 'right');
    const interactive = obj.interactive !== false;

    sanitizedObjects.push({
      id,
      type,
      label,
      spawnPosition,
      interactive,
      targetSlot: obj.targetSlot,
      infoFact: obj.infoFact || `Interactive ${label} object in ${subject}.`,
    });
  });

  if (sanitizedObjects.length === 0) {
    warnings.push('No objects defined in mission. Restoring default objects.');
    sanitizedObjects.push(...fallbackMission.objects);
  }

  // Sanitize Target Slots
  const rawSlots = Array.isArray(raw.targetSlots) ? raw.targetSlots : [];
  const sanitizedSlots: TargetSlotConfig[] = [];

  rawSlots.forEach((slot: any, idx: number) => {
    const id = typeof slot.id === 'string' ? slot.id : `slot_${idx + 1}`;
    const label = typeof slot.label === 'string' ? slot.label : `Target Slot ${idx + 1}`;
    const spawnPosition = slot.spawnPosition || 'right';
    let acceptsType: SupportedObjectType = 'heart';
    if (VALID_OBJECT_TYPES.includes(slot.acceptsType as SupportedObjectType)) {
      acceptsType = slot.acceptsType;
    }

    sanitizedSlots.push({ id, label, spawnPosition, acceptsType });
  });

  // Sanitize Tasks
  const rawTasks = Array.isArray(raw.tasks) ? raw.tasks : [];
  const sanitizedTasks: MissionTask[] = [];

  rawTasks.forEach((task: any, idx: number) => {
    const step = typeof task.step === 'number' ? task.step : idx + 1;
    const action = ['grab', 'drop', 'inspect', 'place'].includes(task.action) ? task.action : 'grab';
    const fallbackObjId = sanitizedObjects[0]?.id || 'obj_1';
    const objectId = typeof task.objectId === 'string' && task.objectId ? task.objectId : fallbackObjId;
    const instruction = typeof task.instruction === 'string' ? task.instruction : `Perform gesture task on ${objectId}.`;
    const hint = typeof task.hint === 'string' ? task.hint : `Use pinch gesture to grab ${objectId}.`;

    sanitizedTasks.push({
      step,
      action,
      objectId,
      targetSlotId: task.targetSlotId,
      instruction,
      hint,
      completed: false,
    });
  });

  if (sanitizedTasks.length === 0) {
    const fallbackObj = sanitizedObjects[0] || { id: 'obj_1', label: 'Object' };
    sanitizedTasks.push({
      step: 1,
      action: 'grab',
      objectId: fallbackObj.id,
      instruction: `Pinch to interact with ${fallbackObj.label}.`,
      hint: 'Move hand over object and pinch fingers.',
      completed: false,
    });
  }

  const sanitizedMission: MissionSpecification = {
    title,
    subject,
    description,
    environment,
    difficulty,
    objects: sanitizedObjects,
    targetSlots: sanitizedSlots.length > 0 ? sanitizedSlots : undefined,
    tasks: sanitizedTasks,
  };

  return {
    valid: warnings.length === 0,
    sanitizedMission,
    warnings,
  };
}
