export type AgeGroup = '3-6';

export type PreschoolSubject =
  | 'Math'
  | 'English'
  | 'Science'
  | 'Art'
  | 'Logic'
  | 'Shapes'
  | 'Colors'
  | 'Animals'
  | 'Fruits'
  | 'Vegetables'
  | 'Transportation'
  | 'Body Parts'
  | 'Nature'
  | 'Emotions'
  | 'Daily Life Skills';

export type PreschoolDifficulty = 'Easy' | 'Medium' | 'Hard';

export type MissionStyle =
  | 'Drag & Drop'
  | 'Match Objects'
  | 'Sort Objects'
  | 'Trace Shapes'
  | 'Paint & Color'
  | 'Build Objects'
  | 'Puzzle Assembly'
  | 'Memory Game'
  | 'Spot Differences'
  | 'Find Hidden Objects'
  | 'Count Objects'
  | 'Arrange Sequence'
  | 'Feed the Character'
  | 'Clean Objects'
  | 'Water Plants'
  | 'Dress Characters'
  | 'Catch Falling Objects'
  | 'Music Rhythm'
  | 'Shape Construction'
  | 'Color Recognition'
  | 'Pattern Completion';

export type SupportedObjectType =
  | 'apple'
  | 'banana'
  | 'orange'
  | 'strawberry'
  | 'carrot'
  | 'bear'
  | 'bunny'
  | 'duck'
  | 'puppy'
  | 'cat'
  | 'cow'
  | 'pig'
  | 'lion'
  | 'elephant'
  | 'fish'
  | 'frog'
  | 'bee'
  | 'butterfly'
  | 'dinosaur'
  | 'pizza'
  | 'cookie'
  | 'cake'
  | 'milk'
  | 'pencil'
  | 'scissors'
  | 'backpack'
  | 'globe'
  | 'magnet'
  | 'clock'
  | 'balloon'
  | 'sprout'
  | 'recycle'
  | 'robot'
  | 'flag'
  | 'crown'
  | 'coin'
  | 'circle'
  | 'square'
  | 'triangle'
  | 'star'
  | 'heart'
  | 'diamond'
  | 'palette'
  | 'crayon'
  | 'paint_splash'
  | 'brush'
  | 'number_1'
  | 'number_2'
  | 'number_3'
  | 'number_4'
  | 'number_5'
  | 'car'
  | 'bus'
  | 'boat'
  | 'train'
  | 'plane'
  | 'cloud'
  | 'sun'
  | 'rain_drop'
  | 'tree'
  | 'flower'
  | 'leaf'
  | 'eye'
  | 'hand'
  | 'ear'
  | 'smile'
  | 'bowl'
  | 'soap'
  | 'shirt'
  | 'cube'
  | 'rocket'
  | 'planet'
  | 'atom'
  | 'gear'
  | 'lungs'
  | 'brain'
  | 'kidney'
  | 'dna'
  | 'cell'
  | 'molecule'
  | 'beaker'
  | 'steth'
  | 'book'
  | 'letterA'
  | 'letterB'
  | 'letterC'
  | 'water'
  | (string & {});

export type EnvironmentType =
  | 'nursery_wonderland'
  | 'enchanted_forest'
  | 'rainbow_art_studio'
  | 'playful_farm'
  | 'ocean_playhouse'
  | 'toy_workshop'
  | 'space_playground'
  | 'dino_valley'
  | 'music_park'
  | 'fruit_garden'
  | 'daily_village'
  | 'medical_lab'
  | 'space_observatory'
  | 'microscope_lab'
  | 'chemistry_bench'
  | 'deep_space'
  | 'jungle_temple'
  | 'ocean_depths'
  | 'engineering_workshop'
  | 'art_studio'
  | 'ancient_ruins';

export type ActionType = 'drag' | 'drop' | 'match' | 'sort' | 'trace' | 'paint' | 'tap' | 'count' | 'sequence' | 'grab' | 'place';

export type SpawnKeyword =
  | 'left'
  | 'right'
  | 'center'
  | 'top_left'
  | 'top_right'
  | 'bottom_left'
  | 'bottom_right'
  | 'top'
  | 'bottom';

export interface ObjectBehaviorConfig {
  objectId: string;
  floating?: boolean;
  glowOnTouch?: boolean;
  soundOnTouch?: string;
}

export interface InteractiveObjectConfig {
  id: string;
  name?: string;
  category?: PreschoolSubject;
  type: SupportedObjectType;
  label: string;
  spawnPosition: SpawnKeyword;
  interactive?: boolean;
  animation?: 'float' | 'bounce' | 'wiggle' | 'spin' | 'pulse' | 'glow';
  interactionType?: ActionType;
  sound?: string;
  voiceLabel?: string;
  successAnimation?: string;
  color?: string;
  size?: 'small' | 'medium' | 'large';
  targetSlot?: string;
  infoFact?: string;
}

export interface TargetSlotConfig {
  id: string;
  label: string;
  spawnPosition: SpawnKeyword;
  acceptsType: SupportedObjectType;
  x?: number;
  y?: number;
  radius?: number;
  isFilled?: boolean;
}

export interface MissionTask {
  step: number;
  stepNumber?: number;
  action: ActionType;
  objectId: string;
  targetSlotId?: string;
  instruction: string;
  hint: string;
  completed?: boolean;
}

export interface MissionRewards {
  stars: number;
  xp: number;
  coins: number;
  stickers: string[];
  badge: string;
}

export interface MissionCompletionConditions {
  requiredSnaps?: number;
  maxErrorsAllowed?: number;
  requiredMatches?: number;
}

export interface MissionEvaluationCriteria {
  accuracyWeight?: number;
  speedWeight?: number;
  maxTimeSeconds?: number;
  minStrokeCoverage?: number;
}

export interface MissionSpecification {
  missionTitle?: string;
  title: string;
  subject: PreschoolSubject | string;
  difficulty: PreschoolDifficulty | 'easy' | 'medium' | 'hard';
  story?: string;
  characters?: string[];
  description: string;
  environment: EnvironmentType;
  backgroundTheme?: string;
  interactiveObjects?: InteractiveObjectConfig[];
  objects: InteractiveObjectConfig[];
  objectBehaviors?: ObjectBehaviorConfig[];
  animations?: { trigger: string; effect: string }[];
  targetSlots?: TargetSlotConfig[];
  missionSteps?: MissionTask[];
  tasks: MissionTask[];
  hints?: string[];
  rewards?: MissionRewards;
  completionConditions?: MissionCompletionConditions;
  evaluationCriteria?: MissionEvaluationCriteria;
}

export interface AssessmentState {
  currentStepIndex: number;
  completedSteps: number;
  totalSteps: number;
  score: number;
  streak: number;
  mistakesCount?: number;
  accuracyPercentage?: number;
  timeElapsedSec: number;
  isMissionComplete: boolean;
  starsEarned: number;
  coinsEarned: number;
  xpEarned: number;
  stickers: string[];
  badges: string[];
  feedbackMessage: string;
  lastPlacementReward?: {
    label: string;
    xp: number;
    coins: number;
    x: number;
    y: number;
    timestamp: number;
  };
}

