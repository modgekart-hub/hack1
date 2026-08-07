import { MissionTask, TargetSlotConfig, AssessmentState } from '../types/mission';
import { GameObject } from '../../lib/gameObject';
import { audioManager } from '../../lib/audioManager';

export function isObjectMatchingSlot(obj: GameObject, slot: TargetSlotConfig): boolean {
  if (!obj || !slot) return false;

  // 1. Direct targetSlotId matching
  if (obj.targetSlotId && obj.targetSlotId === slot.id) {
    return true;
  }

  const normObjType = (obj.type || '').toLowerCase().trim();
  const normSlotAccepts = (slot.acceptsType || '').toLowerCase().trim();

  // 2. Exact normalized acceptsType match
  if (normSlotAccepts && normObjType === normSlotAccepts) {
    return true;
  }

  // 3. Normalized type substring inclusion
  if (normSlotAccepts.length >= 3 && normObjType.length >= 3) {
    if (normObjType.includes(normSlotAccepts) || normSlotAccepts.includes(normObjType)) {
      return true;
    }
  }

  // 4. Normalized label matching
  const normObjLabel = (obj.label || '').toLowerCase().trim().replace(/ item| object/gi, '');
  const normSlotLabel = (slot.label || '').toLowerCase().trim().replace(/ target| slot| container| habit| barn| pond| habitat| body| launchpad| garage/gi, '');

  if (normSlotLabel.length >= 3 && normObjLabel.length >= 3) {
    if (normSlotLabel.includes(normObjLabel) || normObjLabel.includes(normSlotLabel)) {
      return true;
    }
  }

  return false;
}

export class AssessmentEngine {
  tasks: MissionTask[] = [];
  targetSlots: TargetSlotConfig[] = [];
  currentStepIndex: number = 0;
  score: number = 0;
  streak: number = 0;
  mistakesCount: number = 0;
  totalPlacementAttempts: number = 0;
  accuracyPercentage: number = 100;
  startTime: number = Date.now();
  timeElapsedSec: number = 0;
  isMissionComplete: boolean = false;
  starsEarned: number = 3;
  coinsEarned: number = 50;
  xpEarned: number = 100;
  stickers: Set<string> = new Set(['⭐', '🐻', '🍎']);
  badges: Set<string> = new Set();
  feedbackMessage: string = 'Mission Started. Follow the guide!';

  lastPlacementReward?: {
    label: string;
    xp: number;
    coins: number;
    x: number;
    y: number;
    timestamp: number;
  };

  private previousObjStateMap: Map<string, 'idle' | 'hovered' | 'grabbed'> = new Map();
  private lastMistakeTimestampMap: Map<string, number> = new Map();

  constructor(tasks: MissionTask[], targetSlots: TargetSlotConfig[]) {
    this.tasks = tasks.map((t) => ({ ...t, completed: false }));
    this.targetSlots = targetSlots.map((s) => ({ ...s, isFilled: false }));
    this.startTime = Date.now();
    this.stickers.add('⭐');
    this.stickers.add('🐻');
    this.stickers.add('🎈');
  }

  public update(gameObjects: GameObject[]): AssessmentState {
    if (this.isMissionComplete) {
      return this.getState();
    }

    this.timeElapsedSec = Math.floor((Date.now() - this.startTime) / 1000);

    // 1. Detect Release Events (Grabbed -> Idle/Hovered) and Check Target Slot Release Accuracy
    gameObjects.forEach((obj) => {
      const prevState = this.previousObjStateMap.get(obj.id) || 'idle';
      const isJustReleased = prevState === 'grabbed' && obj.state !== 'grabbed';
      this.previousObjStateMap.set(obj.id, obj.state);

      if (isJustReleased) {
        // Find closest target slot to drop location
        let closestSlot: TargetSlotConfig | null = null;
        let minDist = Infinity;

        this.targetSlots.forEach((slot) => {
          if (slot.x !== undefined && slot.y !== undefined) {
            const dist = Math.hypot(obj.x - slot.x, obj.y - slot.y);
            if (dist < minDist) {
              minDist = dist;
              closestSlot = slot;
            }
          }
        });

        // If released within slot drop radius (< 120px)
        if (closestSlot && minDist < 120) {
          const isMatch = isObjectMatchingSlot(obj, closestSlot);
          if (isMatch) {
            obj.snapToSlot(closestSlot.id, closestSlot.x!, closestSlot.y!);
            audioManager.playDrop();
          } else {
            // WRONG SLOT DROP ATTEMPT - Snap to wrong slot so user sees wrong placement, but keep pickable
            obj.snapToSlot(closestSlot.id, closestSlot.x!, closestSlot.y!);

            const now = Date.now();
            const lastMistakeTime = this.lastMistakeTimestampMap.get(obj.id) || 0;

            // Debounce mistake registration to prevent hand tracking jitter
            if (now - lastMistakeTime > 1200) {
              this.lastMistakeTimestampMap.set(obj.id, now);
              this.mistakesCount += 1;
              this.totalPlacementAttempts += 1;
              this.streak = 0;

              const correctSlot = this.targetSlots.find((s) => isObjectMatchingSlot(obj, s));
              const correctLabel = correctSlot ? correctSlot.label.replace(/ Target Slot| Target/gi, '').trim() : 'its matching slot';
              const wrongSlotLabel = closestSlot.label.replace(/ Target Slot| Target/gi, '').trim();

              this.feedbackMessage = `❌ Oops! ${obj.label} belongs in ${correctLabel}, not ${wrongSlotLabel}! Touch or pinch to pick it up and move it!`;
              audioManager.playWrong();
            }
          }
        }
      }
    });

    // 2. Magnetic Attraction & Slot Filled State Verification
    this.targetSlots.forEach((slot) => {
      // Slot is filled IF AND ONLY IF an object that matches this slot is snapped in it
      const matchingSnappedObj = gameObjects.find(
        (obj) => obj.isSnapped && obj.snappedSlotId === slot.id && isObjectMatchingSlot(obj, slot)
      );
      slot.isFilled = !!matchingSnappedObj;

      gameObjects.forEach((obj) => {
        if (!slot.x || !slot.y) return;

        const isMatch = isObjectMatchingSlot(obj, slot);

        if (isMatch) {
          const dx = obj.x - slot.x;
          const dy = obj.y - slot.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          // Smooth visual guidance assist when dragging near matching slot (without mutating targetX which breaks drag velocity)
          if (obj.state === 'grabbed' && dist < 120 && !obj.isSnapped) {
            obj.x += (slot.x - obj.x) * 0.12;
            obj.y += (slot.y - obj.y) * 0.12;
          }

          // Auto-snap into matching slot when close
          if (dist < 75) {
            if (obj.state !== 'grabbed' || dist < 35) {
              if (!obj.isSnapped || obj.snappedSlotId !== slot.id) {
                obj.snapToSlot(slot.id, slot.x, slot.y);
              }
            }
          }
        }
      });
    });

    // 3. Evaluate Mission Tasks
    this.tasks.forEach((task) => {
      if (task.completed) return;

      // Find task's specific target object and slot
      const taskObj = gameObjects.find(
        (o) =>
          o.id === task.objectId ||
          o.type === task.objectId ||
          (task.targetSlotId && o.targetSlotId === task.targetSlotId)
      );

      const taskSlot = this.targetSlots.find(
        (s) => s.id === task.targetSlotId || (taskObj && isObjectMatchingSlot(taskObj, s))
      );

      // Verify placement: object must be snapped to a matching slot and not grabbed
      const isCorrectlyPlaced =
        taskObj &&
        taskSlot &&
        taskObj.isSnapped &&
        taskObj.snappedSlotId === taskSlot.id &&
        isObjectMatchingSlot(taskObj, taskSlot) &&
        taskObj.state !== 'grabbed';

      if (isCorrectlyPlaced) {
        this.completeStep(task, taskObj, taskSlot);
      }
    });

    // Advance currentStepIndex to first uncompleted step
    const firstUncompletedIndex = this.tasks.findIndex((t) => !t.completed);
    if (firstUncompletedIndex !== -1) {
      this.currentStepIndex = firstUncompletedIndex;
    } else {
      this.currentStepIndex = this.tasks.length;
    }

    // 4. Mission Completion & Accuracy Verification
    const completedStepsCount = this.tasks.filter((t) => t.completed).length;
    if (completedStepsCount >= this.tasks.length && !this.isMissionComplete) {
      this.isMissionComplete = true;

      const totalTasks = Math.max(1, this.tasks.length);

      // Stars & Accuracy earned based on total tasks vs mistakes
      if (this.mistakesCount === 0) {
        this.starsEarned = 3;
        this.accuracyPercentage = 100;
        this.feedbackMessage = `🌟 Outstanding! Mission Completed with Perfect 100% Accuracy!`;
      } else {
        const rawAcc = Math.round((totalTasks / (totalTasks + this.mistakesCount)) * 100);
        this.accuracyPercentage = Math.max(25, Math.min(95, rawAcc));

        if (this.mistakesCount <= 2 && this.accuracyPercentage >= 65) {
          this.starsEarned = 2;
          this.feedbackMessage = `🎉 Great job! Mission Completed with ${this.accuracyPercentage}% Accuracy! (${this.mistakesCount} retry)`;
        } else {
          this.starsEarned = 1;
          this.feedbackMessage = `👍 Good practice! Mission Completed with ${this.accuracyPercentage}% Accuracy! Keep exploring!`;
        }
      }

      this.badges.add('Little Explorer');
      this.badges.add('Preschool Hero');
    }

    return this.getState();
  }

  private completeStep(task: MissionTask, placedObj?: GameObject, slot?: TargetSlotConfig) {
    if (task.completed) return;

    task.completed = true;
    this.totalPlacementAttempts += 1;
    this.streak += 1;
    this.score += 100 * this.streak;

    const earnedXp = 25;
    const earnedCoins = 10;
    this.xpEarned += earnedXp;
    this.coinsEarned += earnedCoins;

    const px = slot?.x || placedObj?.x || 640;
    const py = slot?.y || placedObj?.y || 360;

    if (placedObj) {
      placedObj.spawnParticles(px, py, 28, '#10b981', 1.8);
    }

    this.lastPlacementReward = {
      label: placedObj?.label || 'Item',
      xp: earnedXp,
      coins: earnedCoins,
      x: px,
      y: py,
      timestamp: Date.now(),
    };

    if (this.streak >= 2) this.badges.add('Super Helper');

    audioManager.playSuccess();

    const nextUncompletedIndex = this.tasks.findIndex((t) => !t.completed);
    if (nextUncompletedIndex !== -1) {
      const nextTask = this.tasks[nextUncompletedIndex];
      const stepNum = nextTask.stepNumber || nextTask.step || (nextUncompletedIndex + 1);
      this.feedbackMessage = `✨ Placed ${placedObj?.label || 'item'}! Step ${stepNum}: ${nextTask.instruction}`;
    } else {
      this.feedbackMessage = `🎉 Excellent! All objects placed correctly!`;
    }
  }

  public getState(): AssessmentState {
    const completedCount = this.tasks.filter((t) => t.completed).length;
    const totalTasks = Math.max(1, this.tasks.length);

    let currentAcc = 100;
    if (this.mistakesCount > 0) {
      currentAcc = Math.max(25, Math.min(95, Math.round((totalTasks / (totalTasks + this.mistakesCount)) * 100)));
    } else if (completedCount < totalTasks && this.totalPlacementAttempts > completedCount) {
      currentAcc = Math.max(50, Math.round((completedCount / this.totalPlacementAttempts) * 100));
    }

    const finalAccuracy = this.isMissionComplete ? this.accuracyPercentage : currentAcc;

    return {
      currentStepIndex: this.currentStepIndex,
      completedSteps: completedCount,
      totalSteps: this.tasks.length,
      score: this.score,
      streak: this.streak,
      mistakesCount: this.mistakesCount,
      accuracyPercentage: finalAccuracy,
      timeElapsedSec: this.timeElapsedSec,
      isMissionComplete: this.isMissionComplete,
      starsEarned: this.starsEarned,
      coinsEarned: this.coinsEarned,
      xpEarned: this.xpEarned,
      stickers: Array.from(this.stickers),
      badges: Array.from(this.badges),
      feedbackMessage: this.feedbackMessage,
      lastPlacementReward: this.lastPlacementReward,
    };
  }

  public getActiveTask(): MissionTask | undefined {
    return this.tasks[this.currentStepIndex];
  }
}
