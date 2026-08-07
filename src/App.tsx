import React, { useEffect, useRef, useState } from 'react';
import { Hands, HAND_CONNECTIONS, Results } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';
import { GameObject } from './lib/gameObject';
import { InteractionManager, WebHandData } from './lib/interactionManager';
import { audioManager } from './lib/audioManager';

import { TargetSlotConfig, AssessmentState } from './engine/types/mission';
import { compileMissionToScene } from './engine/compiler/missionCompiler';
import { renderEnvironmentBackground, renderEnvironmentFrameOverlay, renderWhiteFallbackBackground } from './engine/scene/sceneManager';
import { AssessmentEngine, isObjectMatchingSlot } from './engine/assessment/assessmentEngine';
import { objectImageCache } from './engine/renderer/objectImageCache';
import { drawRelatableTargetSlotContainer } from './engine/renderer/targetSlotRenderer';

import { MimoMascot, MimoEmotion } from './components/MimoMascot';
import { IslandNavigator, WorldItem, MissionItem } from './components/IslandNavigator';
import { DragTaskCard, DragTaskSpecification } from './components/DragTaskCard';
import { TeacherPromptModal } from './components/TeacherPromptModal';
import { CurriculumBrowserModal } from './components/CurriculumBrowserModal';
import { MissionIntroModal, MissionIntroInfo } from './components/MissionIntroModal';
import { LearningSummaryModal } from './components/LearningSummaryModal';

import {
  Sparkles,
  ArrowLeft,
  Hand,
  MousePointer,
  RefreshCw,
  Trophy,
  Zap,
  Coins,
  Flame,
  Volume2,
  VolumeX,
  Video,
  VideoOff,
  Bug,
  Activity,
  Terminal,
  Maximize2,
  Minimize2,
  Sun,
  Camera as CameraIcon,
  Focus,
  Settings2,
  Sliders,
  FileText,
  Type,
} from 'lucide-react';

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Navigation & Studio State
  const [currentView, setCurrentView] = useState<'island' | 'mission' | 'summary'>('island');
  const [isTeacherStudioOpen, setIsTeacherStudioOpen] = useState<boolean>(false);
  const [isCurriculumBrowserOpen, setIsCurriculumBrowserOpen] = useState<boolean>(false);
  const [isMissionIntroOpen, setIsMissionIntroOpen] = useState<boolean>(false);
  const [introMissionData, setIntroMissionData] = useState<MissionIntroInfo | null>(null);
  const [learnedItemsList, setLearnedItemsList] = useState<string[]>([]);

  // Minimal Text Display State
  const [showMinimalText, setShowMinimalText] = useState<boolean>(true);

  // Player Stats
  const [playerStats, setPlayerStats] = useState({
    level: 1,
    xp: 450,
    coins: 120,
    streak: 4,
    ageGroup: '3-6 Years',
    difficulty: 'Easy',
  });

  // Worlds & Missions
  const [worlds, setWorlds] = useState<WorldItem[]>([]);
  const [activeWorld, setActiveWorld] = useState<WorldItem | null>(null);
  const [activeMission, setActiveMission] = useState<MissionItem | null>(null);

  // Attempt & Activity State
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [askedQuestionIds, setAskedQuestionIds] = useState<string[]>([]);
  const [currentTaskSpec, setCurrentTaskSpec] = useState<DragTaskSpecification | null>(null);
  const [activityCount, setActivityCount] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);

  // Task Completion & Evaluation State
  const [isTaskComplete, setIsTaskComplete] = useState<boolean>(false);
  const [assessmentState, setAssessmentState] = useState<AssessmentState | null>(null);
  const [hoveredFact, setHoveredFact] = useState<string | undefined>(undefined);

  // Mascot MIMO State
  const [mimoEmotion, setMimoEmotion] = useState<MimoEmotion>('happy');
  const [mimoSpeech, setMimoSpeech] = useState<string>("Hi! I'm MIMO! Let's explore science together!");
  const [mimoHint, setMimoHint] = useState<string | undefined>(undefined);

  // Typewriter effect state for mission start guidance
  const [typedInstruction, setTypedInstruction] = useState<string>('');

  useEffect(() => {
    if (currentTaskSpec?.questionText) {
      const text = currentTaskSpec.questionText;
      setTypedInstruction('');
      let idx = 0;
      const timer = setInterval(() => {
        if (idx < text.length) {
          setTypedInstruction(text.slice(0, idx + 1));
          idx++;
        } else {
          clearInterval(timer);
        }
      }, 22);
      return () => clearInterval(timer);
    }
  }, [currentTaskSpec]);

  // General Engine Controls & Camera Framing State
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraFramingMode, setCameraFramingMode] = useState<'full_ar' | 'pip_window'>('full_ar');
  const [enhanceLightMode, setEnhanceLightMode] = useState<boolean>(true);
  const [showFramingGuide, setShowFramingGuide] = useState<boolean>(true);
  const [isCameraSettingsOpen, setIsCameraSettingsOpen] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showDebugConsole, setShowDebugConsole] = useState<boolean>(false);
  const [debugHandData, setDebugHandData] = useState<{ isPinching: boolean; pinchDist: number; handCount: number }>({
    isPinching: false,
    pinchDist: 0,
    handCount: 0,
  });

  // Mouse Dragging State
  const draggedObjRef = useRef<GameObject | null>(null);

  // Completion lock ref
  const isMissionCompletingRef = useRef<boolean>(false);

  // Real-time Placement Reward Toast State
  const [placementToast, setPlacementToast] = useState<{ label: string; xp: number; coins: number } | null>(null);
  const lastProcessedRewardTimeRef = useRef<number>(0);

  // Engine References
  const gameObjectsRef = useRef<GameObject[]>([]);
  const targetSlotsRef = useRef<TargetSlotConfig[]>([]);
  const assessmentEngineRef = useRef<AssessmentEngine | null>(null);
  const interactionManagerRef = useRef<InteractionManager>(new InteractionManager(45));
  const heartImgRef = useRef<HTMLImageElement | null>(null);

  // Fetch Worlds Seed Data & Warmup Object Image Memory Cache
  useEffect(() => {
    objectImageCache.warmupAllObjects();

    fetch('/api/content/worlds')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.worlds) {
          setWorlds(data.worlds);
        }
      })
      .catch((err) => console.error('Failed to load worlds:', err));
  }, []);

  // MediaPipe Hands & Camera References
  const handsRef = useRef<Hands | null>(null);
  const cameraRef = useRef<Camera | null>(null);
  const latestResultsRef = useRef<Results | null>(null);
  const smoothedHandLandmarksRef = useRef<Map<string, { x: number; y: number }[]>>(new Map());
  const previousPinchStateRef = useRef<Map<string, boolean>>(new Map());
  const isProcessingFrameRef = useRef<boolean>(false);

  // Prevent unhandled promise rejections from CDN / Camera permissions / Emscripten WASM preloader from crashing the app
  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reasonStr = String(event.reason || '');
      if (
        reasonStr.includes('mediapipe') ||
        reasonStr.includes('packed_assets') ||
        reasonStr.includes('buffer') ||
        reasonStr.includes('NotAllowedError') ||
        reasonStr.includes('Permission denied') ||
        reasonStr.includes('PermissionDismissedError') ||
        reasonStr.includes('Failed to acquire camera feed')
      ) {
        event.preventDefault();
        console.warn('Handled MediaPipe / Camera permission notice gracefully:', event.reason);
        setCameraActive(false);
      }
    };
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    return () => window.removeEventListener('unhandledrejection', handleUnhandledRejection);
  }, []);

  // Initialize MediaPipe Hands & Camera lazily when camera is active
  useEffect(() => {
    if (!cameraActive || !videoRef.current) {
      if (cameraRef.current) {
        try {
          cameraRef.current.stop();
        } catch (e) {
          // ignore
        }
        cameraRef.current = null;
      }
      if (handsRef.current) {
        try {
          handsRef.current.close();
        } catch (e) {
          // ignore
        }
        handsRef.current = null;
      }
      return;
    }

    let isMounted = true;

    async function initMediaPipeCamera() {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } });
            stream.getTracks().forEach((track) => track.stop());
          } catch (permErr: any) {
            console.warn('Camera permission denied or unavailable, switching to Touch/Mouse drag mode:', permErr?.message || permErr);
            if (isMounted) setCameraActive(false);
            return;
          }
        }

        const hands = new Hands({
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${file}`,
        });

        hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 1,
          minDetectionConfidence: 0.55,
          minTrackingConfidence: 0.55,
        });

        hands.onResults((results: Results) => {
          if (isMounted) {
            latestResultsRef.current = results;
          }
        });

        await hands.initialize();
        if (!isMounted) return;
        handsRef.current = hands;

        if (!videoRef.current) return;

        // High Precision HD Camera Processing Loop at 1280x720 Resolution with zero-lag frame protection
        const camera = new Camera(videoRef.current, {
          onFrame: async () => {
            if (videoRef.current && handsRef.current && isMounted) {
              if (isProcessingFrameRef.current) return; // Drop frame if previous AI inference is still busy
              isProcessingFrameRef.current = true;
              try {
                await handsRef.current.send({ image: videoRef.current });
              } catch (e) {
                // Ignore frame drop
              } finally {
                isProcessingFrameRef.current = false;
              }
            }
          },
          width: 1280,
          height: 720,
        });

        cameraRef.current = camera;
        await camera.start().catch((err: any) => {
          console.warn('camera.start() caught permission error:', err?.message || err);
          if (isMounted) setCameraActive(false);
        });
      } catch (err: any) {
        console.warn('Camera or MediaPipe CDN assets unavailable, falling back to mouse/touch drag mode:', err?.message || err);
        if (isMounted) setCameraActive(false);
      }
    }

    initMediaPipeCamera();

    return () => {
      isMounted = false;
      if (cameraRef.current) {
        try {
          cameraRef.current.stop();
        } catch (e) {
          // ignore
        }
        cameraRef.current = null;
      }
      if (handsRef.current) {
        try {
          handsRef.current.close();
        } catch (e) {
          // ignore
        }
        handsRef.current = null;
      }
    };
  }, [cameraActive]);

  // Unified 60 FPS animation frame loop for continuous mission rendering
  useEffect(() => {
    if (currentView !== 'mission') return;

    let animId: number;
    const renderLoop = () => {
      renderFrame(latestResultsRef.current);
      animId = requestAnimationFrame(renderLoop);
    };

    animId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animId);
  }, [currentView, cameraActive]);

  // Toggle Camera Mode On / Off
  const toggleCamera = () => {
    setCameraActive((prev) => !prev);
  };

  // Launch Teacher Custom Prompt Mission
  const handleLaunchCustomMission = (customMission: any) => {
    isMissionCompletingRef.current = false;
    setIsTaskComplete(false);
    setHoveredFact(undefined);
    setActivityCount(0);
    setCorrectCount(0);

    const mTitle = customMission.title || customMission.missionTitle || 'Custom Story Mission';
    const mDesc = customMission.story || customMission.description || `Mimo Bear and Barnaby Bunny need your help in ${mTitle}!`;

    const activeW: WorldItem = {
      id: 'custom_ai_world',
      title: customMission.subject || 'Custom Curriculum',
      subtitle: mTitle,
      icon: 'Atom',
      bgGradient: 'from-amber-500 to-indigo-600',
      borderColor: 'border-amber-400',
      accentColor: '#f59e0b',
      environment: customMission.environment || 'space_observatory',
      missions: [],
    };

    const activeM: MissionItem = {
      id: `m_custom_${Date.now()}`,
      title: mTitle,
      concept: customMission.subject || 'Custom Concept',
      ageGroup: playerStats.ageGroup,
      difficulty: customMission.difficulty || 'Easy',
      xpReward: 150,
      coinsReward: 50,
      requiredQuestions: 1,
      description: mDesc,
    };

    setActiveWorld(activeW);
    setActiveMission(activeM);

    // Compile Scene Objects and Slots (auto-synthesizes if raw array is empty)
    const compiled = compileMissionToScene(customMission, 1280, 720);
    gameObjectsRef.current = compiled.gameObjects;
    targetSlotsRef.current = compiled.targetSlots;

    assessmentEngineRef.current = new AssessmentEngine(compiled.mission.tasks, compiled.targetSlots);
    setAssessmentState(assessmentEngineRef.current.getState());

    const taskSpec: DragTaskSpecification = {
      questionId: `custom_q_${Date.now()}`,
      taskTitle: customMission.title || customMission.missionTitle || 'Custom Mission',
      questionText: 'Place items into matching slots',
      concept: customMission.subject || 'Custom Curriculum',
      story: customMission.story || customMission.description || `Mimo Bear and Barnaby Bunny are exploring ${customMission.title}! Help them place each item where it belongs.`,
      draggableObjects: compiled.gameObjects.map((o) => ({
        id: o.id,
        type: o.type,
        label: o.label,
        spawnPosition: 'left',
        infoFact: o.infoFact,
      })),
      targetSlots: compiled.targetSlots,
      requiredTasks: compiled.mission.tasks,
      hint: customMission.hints?.[0] || 'Drag objects into glowing target slots!',
      explanation: 'Outstanding! Custom curriculum mission completed perfectly!',
    };

    setCurrentTaskSpec(taskSpec);

    // Set MIMO Guidance
    setMimoEmotion('happy');
    setMimoSpeech(taskSpec.questionText);
    setMimoHint(taskSpec.hint);

    setIntroMissionData({
      title: customMission.title || 'Custom Story Mission',
      subject: customMission.subject || 'Preschool Curriculum',
      difficulty: customMission.difficulty || 'Easy',
      story: customMission.story || customMission.description || `Mimo Bear and Barnaby Bunny need your help with ${customMission.title}!`,
      xpReward: 150,
      coinsReward: 50,
      goals: compiled.mission.tasks.map((t: any) => t.instruction || 'Complete interactive placement'),
    });
    setCurrentView('mission');
    setIsMissionIntroOpen(true);
  };

  // Start Mission from Seed List
  const startMission = async (world: WorldItem, mission: MissionItem) => {
    isMissionCompletingRef.current = false;
    setActiveWorld(world);
    setActiveMission(mission);
    setActivityCount(0);
    setCorrectCount(0);
    setAskedQuestionIds([]);
    setIsTaskComplete(false);
    setHoveredFact(undefined);

    // ⚡ INSTANT SPARK LOADING: Pre-compile mission scene objects locally so images & objects render in 0ms!
    const mAny = mission as any;
    const rawObjsCandidate = (mAny.interactiveObjects && mAny.interactiveObjects.length > 0)
      ? mAny.interactiveObjects
      : (mAny.objects && mAny.objects.length > 0)
      ? mAny.objects
      : null;
    const rawSlotsCandidate = (mAny.targetSlots && mAny.targetSlots.length > 0) ? mAny.targetSlots : null;
    const rawTasksCandidate = (mAny.missionSteps && mAny.missionSteps.length > 0)
      ? mAny.missionSteps
      : (mAny.tasks && mAny.tasks.length > 0)
      ? mAny.tasks
      : null;

    const instantMissionSpec = {
      title: mission.title,
      subject: world.title,
      description: mission.description || mission.concept,
      environment: world.environment || 'fruit_garden',
      difficulty: mission.difficulty || 'easy',
      interactiveObjects: rawObjsCandidate,
      targetSlots: rawSlotsCandidate,
      tasks: rawTasksCandidate,
    };

    const compiledInstant = compileMissionToScene(instantMissionSpec as any, 1280, 720);
    gameObjectsRef.current = compiledInstant.gameObjects;
    targetSlotsRef.current = compiledInstant.targetSlots;

    assessmentEngineRef.current = new AssessmentEngine(compiledInstant.mission.tasks, compiledInstant.targetSlots);
    setAssessmentState(assessmentEngineRef.current.getState());

    setCurrentTaskSpec({
      questionId: `q_instant_${Date.now()}`,
      taskTitle: mission.title,
      questionText: 'Place items into matching slots',
      concept: mission.concept || world.title,
      story: mission.story || mission.description || `Mimo Bear and Barnaby Bunny are on an adventure in ${mission.title}! Help them place each item where it belongs.`,
      draggableObjects: compiledInstant.gameObjects.map((o) => ({
        id: o.id,
        type: o.type,
        label: o.label,
        spawnPosition: 'left',
        infoFact: o.infoFact,
      })),
      targetSlots: compiledInstant.targetSlots,
      requiredTasks: compiledInstant.mission.tasks,
      hint: 'Use pinch gesture with index finger and thumb!',
      explanation: 'Great job matching objects!',
    });

    setMimoEmotion('happy');
    setMimoSpeech(`Welcome to ${mission.title}! Drag objects into matching target slots!`);
    setMimoHint('Pinch with your index finger and thumb to pick up objects!');

    setIntroMissionData({
      title: mission.title,
      subject: world.title,
      difficulty: mission.difficulty || 'Easy',
      story: mission.story || `Mimo Bear and Barnaby Bunny are exploring ${mission.title}! Help them complete today's story mission!`,
      xpReward: mission.xpReward || 150,
      coinsReward: mission.coinsReward || 50,
      goals: [
        `Explore ${world.title} scene`,
        `Find target objects for ${mission.concept}`,
        `Place items in glowing target slots`,
      ],
    });
    setCurrentView('mission');
    setIsMissionIntroOpen(true);

    try {
      const res = await fetch('/api/attempts/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'explorer_1',
          worldId: world.id,
          missionId: mission.id,
          ageGroup: playerStats.ageGroup,
          subject: world.title,
          concept: mission.concept,
          difficulty: mission.difficulty,
        }),
      });

      const data = await res.json();
      if (data.success && data.attempt) {
        setAttemptId(data.attempt.id);
        // Load AI variant asynchronously in background
        loadNextDragTask(mission, data.attempt.id, []);
      }
    } catch (err) {
      console.warn('Backend attempt start notice (using instant local mission spec):', err);
    }
  };

  const handleStartMissionFromIntro = () => {
    setIsMissionIntroOpen(false);
    audioManager.playSuccess();
    setCameraActive(true);
    setCurrentView('mission');
  };

  const handleNextMission = () => {
    setCurrentView('mission');
    isMissionCompletingRef.current = false;

    const targetWorld = activeWorld || worlds[0];
    if (targetWorld && targetWorld.missions && targetWorld.missions.length > 0) {
      const currentIndex = targetWorld.missions.findIndex((m) => m.id === activeMission?.id);
      const nextIndex = currentIndex !== -1 ? (currentIndex + 1) % targetWorld.missions.length : 0;
      const nextMission = targetWorld.missions[nextIndex];
      if (nextMission) {
        startMission(targetWorld, nextMission);
        return;
      }
    }

    if (activeWorld && activeMission) {
      startMission(activeWorld, activeMission);
    } else if (worlds.length > 0 && worlds[0].missions.length > 0) {
      startMission(worlds[0], worlds[0].missions[0]);
    } else {
      setCurrentView('island');
    }
  };

  // Load Fresh AI Drag & Drop Task Variant
  const loadNextDragTask = async (
    mission: MissionItem,
    attId: string | null,
    historyIds: string[]
  ) => {
    setIsGenerating(true);
    setIsTaskComplete(false);
    setHoveredFact(undefined);

    try {
      const res = await fetch('/api/generate-question-variant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: mission.subject || activeWorld?.title || 'Preschool',
          topic: mission.title,
          concept: mission.concept || mission.title,
          ageGroup: playerStats.ageGroup,
          difficulty: mission.difficulty || 'Easy',
          askedQuestionIds: historyIds,
          attemptId: attId,
          interactiveObjects: (mission as any).interactiveObjects || (mission as any).objects,
          targetSlots: (mission as any).targetSlots,
          missionSteps: (mission as any).missionSteps || (mission as any).tasks,
          story: mission.story || mission.description,
        }),
      });

      const data = await res.json();
      if (data.success && data.question) {
        const spec: DragTaskSpecification = data.question;
        const rawObjsCandidate = spec.draggableObjects?.length ? spec.draggableObjects : (spec as any).interactiveObjects?.length ? (spec as any).interactiveObjects : (spec as any).objects;
        const rawSlotsCandidate = spec.targetSlots?.length ? spec.targetSlots : null;
        const rawTasksCandidate = spec.requiredTasks?.length ? spec.requiredTasks : (spec as any).missionSteps;

        // Compile Scene Objects and Slots (auto-synthesizes if raw array is empty)
        const rawMissionSpec = {
          title: spec.taskTitle || 'Preschool Task',
          subject: spec.concept || mission.subject || 'Fruits',
          description: spec.questionText || 'Drag object to matching slot',
          environment: activeWorld?.environment || 'fruit_garden',
          difficulty: mission.difficulty || 'easy',
          interactiveObjects: rawObjsCandidate,
          targetSlots: rawSlotsCandidate,
          tasks: rawTasksCandidate,
        };

        const compiled = compileMissionToScene(rawMissionSpec as any, 1280, 720);
        gameObjectsRef.current = compiled.gameObjects;
        targetSlotsRef.current = compiled.targetSlots;

        spec.draggableObjects = compiled.gameObjects.map((o) => ({
          id: o.id,
          type: o.type,
          label: o.label,
          spawnPosition: 'left',
          infoFact: o.infoFact,
        }));
        spec.targetSlots = compiled.targetSlots;
        spec.requiredTasks = compiled.mission.tasks;
        spec.story = spec.story || mission.story || mission.description || `Mimo Bear & Barnaby Bunny need your help in ${mission.title}! Place each item in its slot.`;
        spec.questionText = 'Place items into matching slots';

        setCurrentTaskSpec(spec);
        setAskedQuestionIds((prev) => [...prev, spec.questionId || `q_${Date.now()}`]);

        // Set MIMO Guidance
        setMimoEmotion('happy');
        setMimoSpeech(spec.questionText || 'Drag the object to the target slot!');
        setMimoHint(spec.hint || 'Pinch with your fingers!');

        // Initialize AssessmentEngine for Drag & Drop
        assessmentEngineRef.current = new AssessmentEngine(compiled.mission.tasks, compiled.targetSlots);
        setAssessmentState(assessmentEngineRef.current.getState());
      }
    } catch (err) {
      console.warn('AI question variant notice (using existing instant objects):', err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Progress to Next Activity or Finish Mission
  const handleNextActivity = () => {
    const nextCount = activityCount + 1;
    setActivityCount(nextCount);

    const required = activeMission?.requiredQuestions || 3;
    if (nextCount >= required) {
      completeMission();
    } else if (activeMission) {
      loadNextDragTask(activeMission, attemptId, askedQuestionIds);
    }
  };

  // Complete Mission Attempt
  const completeMission = async () => {
    const objs = currentTaskSpec?.draggableObjects || [];
    const items = objs.map((o) => o.label || o.type);
    const learned = items.length > 0 ? items : ['🍎 Red Apple', '🍌 Yellow Banana', '🍊 Fresh Orange'];
    setLearnedItemsList(learned);

    if (assessmentEngineRef.current) {
      const finalAssessment = assessmentEngineRef.current.getState();
      setAssessmentState(finalAssessment);
    }

    setPlayerStats((prev) => ({
      ...prev,
      xp: prev.xp + (assessmentEngineRef.current?.xpEarned || 150),
      coins: prev.coins + (assessmentEngineRef.current?.coinsEarned || 50),
    }));

    audioManager.playSuccess();

    if (!attemptId) {
      setMimoEmotion('celebrating');
      setMimoSpeech("Superstar! You completed today's story mission!");
      setCurrentView('summary');
      return;
    }

    try {
      const res = await fetch('/api/attempts/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attemptId,
          accuracyPercentage: assessmentEngineRef.current?.accuracyPercentage ?? 100,
          mistakesCount: assessmentEngineRef.current?.mistakesCount ?? 0,
          starsEarned: assessmentEngineRef.current?.starsEarned ?? 3,
          score: assessmentEngineRef.current?.score ?? 0,
          xpEarned: assessmentEngineRef.current?.xpEarned ?? 150,
          coinsEarned: assessmentEngineRef.current?.coinsEarned ?? 50,
        }),
      });

      const data = await res.json();
      if (data.success && data.summary) {
        setMimoEmotion('celebrating');
        setMimoSpeech(data.summary.feedbackMessage);
        setCurrentView('summary');
      }
    } catch (err) {
      console.error('Error completing mission:', err);
      setCurrentView('summary');
    }
  };

  // Canvas Mouse & Touch Dragging Handlers
  const handlePointerDown = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const mouseX = (clientX - rect.left) * scaleX;
    const mouseY = (clientY - rect.top) * scaleY;

    // Find clicked object using containsPoint or radius
    const hitObj = gameObjectsRef.current.find((obj) => obj.containsPoint(mouseX, mouseY));

    if (hitObj) {
      draggedObjRef.current = hitObj;
      hitObj.setGrabbed(mouseX, mouseY);
    }
  };

  const handlePointerMove = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const mouseX = (clientX - rect.left) * scaleX;
    const mouseY = (clientY - rect.top) * scaleY;

    // Check hovered object fact
    const hoverObj = gameObjectsRef.current.find((obj) => obj.containsPoint(mouseX, mouseY));

    if (hoverObj && hoverObj.infoFact) {
      setHoveredFact(hoverObj.infoFact);
    }

    if (draggedObjRef.current) {
      draggedObjRef.current.updateDrag(mouseX, mouseY, 0, 0, 0.016);
    }
  };

  const handlePointerUp = () => {
    if (draggedObjRef.current) {
      draggedObjRef.current.release();
      draggedObjRef.current = null;
    }
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    handlePointerDown(e.clientX, e.clientY);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    handlePointerMove(e.clientX, e.clientY);
  };

  const handleCanvasMouseUp = () => {
    handlePointerUp();
  };

  const handleCanvasTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length > 0) {
      const t = e.touches[0];
      handlePointerDown(t.clientX, t.clientY);
    }
  };

  const handleCanvasTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length > 0) {
      const t = e.touches[0];
      handlePointerMove(t.clientX, t.clientY);
    }
  };

  const handleCanvasTouchEnd = () => {
    handlePointerUp();
  };

  // Render Target Slots on Canvas
  const drawTargetSlots = (
    ctx: CanvasRenderingContext2D,
    targetSlots: TargetSlotConfig[],
    now: number,
    isLightBg: boolean,
    gameObjects: GameObject[] = []
  ) => {
    const grabbedObj = gameObjects.find((o) => o.state === 'grabbed');

    targetSlots.forEach((slot) => {
      if (slot.x === undefined || slot.y === undefined) return;

      ctx.save();
      const radius = slot.radius || 65;

      // Trajectory Guidance Line if an object is actively pinched/dragged
      if (grabbedObj && !slot.isFilled) {
        const isMatch = isObjectMatchingSlot(grabbedObj, slot);
        const dist = Math.hypot(grabbedObj.x - slot.x, grabbedObj.y - slot.y);

        if (isMatch) {
          // Dynamic connecting vector line
          ctx.save();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([10, 8]);
          ctx.beginPath();
          ctx.moveTo(grabbedObj.x, grabbedObj.y);
          ctx.lineTo(slot.x, slot.y);
          ctx.stroke();

          // Animated particle moving along vector line towards slot
          const progress = (now * 2.2) % 1.0;
          const dotX = grabbedObj.x + (slot.x - grabbedObj.x) * progress;
          const dotY = grabbedObj.y + (slot.y - grabbedObj.y) * progress;

          ctx.fillStyle = '#00ffcc';
          ctx.beginPath();
          ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Magnetic Suction Aura when dragged close to slot frame
          if (dist < radius + 90) {
            ctx.save();
            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 4;
            ctx.shadowColor = '#10b981';
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.arc(slot.x, slot.y, radius + 15 + Math.sin(now * 8) * 5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        } else if (dist < radius + 80) {
          // Subtle soft red warning ring when dragged over wrong slot
          ctx.save();
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.65)';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 6]);
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(slot.x, slot.y, radius + 10, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Draw Relatable Target Slot Container Illustration (Barn, Bowl, Pond, Launchpad, Body, etc.)
      drawRelatableTargetSlotContainer({
        ctx,
        x: slot.x,
        y: slot.y,
        radius,
        label: slot.label || 'Target Slot',
        acceptsType: slot.acceptsType || '',
        isFilled: !!slot.isFilled,
        isLightBg,
        animTime: now,
      });

      ctx.restore();
    });
  };

  // MediaPipe / Canvas Rendering Frame Loop
  const lastTimeRef = useRef<number>(performance.now());
  const renderFrame = (results: Results | null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    const now = performance.now();
    const dt = Math.min((now - lastTimeRef.current) / 1000.0, 0.1);
    lastTimeRef.current = now;

    ctx.save();
    ctx.clearRect(0, 0, width, height);

    const isVideoReady = cameraActive && videoRef.current && videoRef.current.readyState >= 2 && !videoRef.current.paused;
    const activeEnv = activeWorld?.environment || 'nursery_wonderland';
    const isCameraWorking = isVideoReady || (cameraActive && !!results?.image);

    // Render Live Webcam Feed or World Illustrated Background based on Framing Mode
    if (cameraFramingMode === 'pip_window') {
      // In Picture-in-Picture mode, draw full vibrant illustrated environment on main canvas
      renderEnvironmentBackground(ctx, width, height, activeEnv, now / 1000);
      ctx.restore();
    } else {
      // Full AR Mirror Mode
      if (isVideoReady && videoRef.current) {
        ctx.save();
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
        if (enhanceLightMode) {
          ctx.filter = 'brightness(1.08) contrast(1.06) saturate(1.10)';
        }
        ctx.drawImage(videoRef.current, 0, 0, width, height);
        ctx.filter = 'none';
        ctx.restore();

        ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
        ctx.fillRect(0, 0, width, height);
      } else if (cameraActive && results?.image) {
        ctx.save();
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
        if (enhanceLightMode) {
          ctx.filter = 'brightness(1.08) contrast(1.06) saturate(1.10)';
        }
        ctx.drawImage(results.image, 0, 0, width, height);
        ctx.filter = 'none';
        ctx.restore();

        ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
        ctx.fillRect(0, 0, width, height);
      } else {
        renderEnvironmentBackground(ctx, width, height, activeEnv, now / 1000);
        ctx.restore();
      }
    }

    // Render Environment Decorative Frame Overlay
    renderEnvironmentFrameOverlay(ctx, width, height, activeEnv, now / 1000, isCameraWorking);

    // Render Optical Framing Alignment Guide Box
    if (showFramingGuide && isCameraWorking) {
      ctx.save();
      const marginX = width * 0.08;
      const marginY = height * 0.08;
      const boxW = width - marginX * 2;
      const boxH = height - marginY * 2;

      // Dashed tracking boundary
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.40)';
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.roundRect(marginX, marginY, boxW, boxH, 20);
      ctx.stroke();
      ctx.setLineDash([]);

      // Corner Crosshair Reticles
      const rLen = 22;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      const corners = [
        { x: marginX, y: marginY, dx: 1, dy: 1 },
        { x: marginX + boxW, y: marginY, dx: -1, dy: 1 },
        { x: marginX, y: marginY + boxH, dx: 1, dy: -1 },
        { x: marginX + boxW, y: marginY + boxH, dx: -1, dy: -1 },
      ];
      corners.forEach((c) => {
        ctx.beginPath();
        ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + c.dx * rLen, c.y);
        ctx.moveTo(c.x, c.y); ctx.lineTo(c.x, c.y + c.dy * rLen);
        ctx.stroke();
      });

      // Framing Status Header Badge
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(width / 2 - 125, marginY - 14, 250, 28, 8);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('📷 1280x720 HD OPTICAL FRAMING ZONE', width / 2, marginY);
      ctx.restore();
    }

    // Render Target Snap Slots with Trajectory Guidance Vectors
    drawTargetSlots(ctx, targetSlotsRef.current, now / 1000, !isCameraWorking, gameObjectsRef.current);

    // Process Hand Gestures with Exponential Smoothing (LERP) and Pinch Hysteresis
    const detectedHands: WebHandData[] = [];
    if (results?.multiHandLandmarks && results?.multiHandedness) {
      results.multiHandLandmarks.forEach((landmarks, index) => {
        const handednessLabel = (results.multiHandedness[index]?.label || 'Right') as 'Left' | 'Right';
        const rawLandmarksPx = landmarks.map((lm) => ({
          x: (1.0 - lm.x) * width,
          y: lm.y * height,
        }));

        // Velocity-adaptive exponential smoothing (LERP) for zero lag & zero jitter
        let prevLandmarks = smoothedHandLandmarksRef.current.get(handednessLabel);
        if (!prevLandmarks || prevLandmarks.length !== rawLandmarksPx.length) {
          prevLandmarks = rawLandmarksPx;
        } else {
          // Calculate movement velocity of index finger tip
          const moveDist = Math.hypot(rawLandmarksPx[8].x - prevLandmarks[8].x, rawLandmarksPx[8].y - prevLandmarks[8].y);
          // When moving fast (>20px), boost LERP factor up to 0.90 for immediate reaction
          const alpha = Math.min(0.92, Math.max(0.55, 0.55 + (moveDist / 35.0) * 0.35));

          prevLandmarks = rawLandmarksPx.map((pt, i) => ({
            x: prevLandmarks![i].x + (pt.x - prevLandmarks![i].x) * alpha,
            y: prevLandmarks![i].y + (pt.y - prevLandmarks![i].y) * alpha,
          }));
        }
        smoothedHandLandmarksRef.current.set(handednessLabel, prevLandmarks);
        const landmarksPx = prevLandmarks;

        const indexTip = landmarksPx[8];
        const middleTip = landmarksPx[12];
        const thumbTip = landmarksPx[4];
        const wristPt = landmarksPx[0];
        const middleMcp = landmarksPx[9];
        const handScalePx = Math.max(20, Math.hypot(wristPt.x - middleMcp.x, wristPt.y - middleMcp.y));

        // Measure both index-thumb and middle-thumb pinch distances
        const idxPinchDist = Math.hypot(indexTip.x - thumbTip.x, indexTip.y - thumbTip.y);
        const midPinchDist = Math.hypot(middleTip.x - thumbTip.x, middleTip.y - thumbTip.y);
        const minPinchDist = Math.min(idxPinchDist, midPinchDist);

        // Hand-scale adaptive pinch threshold with hysteresis
        const scaleFactor = Math.max(0.7, Math.min(1.4, handScalePx / 75.0));
        const pinchEnterDist = 48 * scaleFactor;
        const pinchExitDist = 62 * scaleFactor;

        const wasPinching = previousPinchStateRef.current.get(handednessLabel) || false;
        const isPinching = wasPinching ? minPinchDist < pinchExitDist : minPinchDist < pinchEnterDist;
        previousPinchStateRef.current.set(handednessLabel, isPinching);

        const pinchedFinger = isPinching ? (idxPinchDist < midPinchDist ? 'index' : 'middle') : 'none';
        const activeTip = pinchedFinger === 'middle' ? middleTip : indexTip;
        const pinchCenter = {
          x: (activeTip.x + thumbTip.x) / 2,
          y: (activeTip.y + thumbTip.y) / 2,
        };

        detectedHands.push({
          handedness: handednessLabel,
          indexTip,
          middleTip,
          thumbTip,
          pinchCenter,
          pinchDistancePx: minPinchDist,
          handScalePx,
          pinchRatio: minPinchDist / 80,
          isPinching,
          pinchedFinger,
          landmarksPx,
        });
      });

      if (detectedHands.length > 0) {
        setDebugHandData({
          isPinching: detectedHands.some((h) => h.isPinching),
          pinchDist: Math.round(detectedHands[0].pinchDistancePx),
          handCount: detectedHands.length,
        });
      }
    } else {
      setDebugHandData({
        isPinching: false,
        pinchDist: 0,
        handCount: 0,
      });
    }

    // Process Interactions & Canvas GameObjects
    const gameObjects = gameObjectsRef.current;
    interactionManagerRef.current.processInteractions(detectedHands, gameObjects, dt);

    gameObjects.forEach((obj) => {
      obj.update(dt);
      obj.draw(ctx, heartImgRef.current);
    });

    // Evaluate Assessment Engine for Drag & Drop
    if (assessmentEngineRef.current) {
      const state = assessmentEngineRef.current.update(gameObjects);
      setAssessmentState(state);

      // Trigger real-time rewards immediately when object is placed in proper position
      if (state.lastPlacementReward && state.lastPlacementReward.timestamp > lastProcessedRewardTimeRef.current) {
        lastProcessedRewardTimeRef.current = state.lastPlacementReward.timestamp;
        const reward = state.lastPlacementReward;

        // 1. Award immediate XP and coins
        setPlayerStats((prev) => ({
          ...prev,
          xp: prev.xp + reward.xp,
          coins: prev.coins + reward.coins,
        }));

        // 2. Play drop audio chime
        audioManager.playDrop();

        // 3. Set Mimo Mascot emotion & praise speech
        setMimoEmotion('celebrating');
        setMimoSpeech(`Super job! You placed ${reward.label} in the right position! (+${reward.xp} XP, +${reward.coins} Coins 🪙)`);

        // 4. Trigger Placement Reward Floating Banner
        setPlacementToast({
          label: reward.label,
          xp: reward.xp,
          coins: reward.coins,
        });

        setTimeout(() => {
          setPlacementToast(null);
        }, 3200);
      }

      if (state.isMissionComplete && !isTaskComplete && !isMissionCompletingRef.current) {
        isMissionCompletingRef.current = true;
        setIsTaskComplete(true);
        setCorrectCount((prev) => prev + 1);
        setMimoEmotion('celebrating');
        setMimoSpeech(currentTaskSpec?.explanation || '🎉 Superstar! All objects placed in proper position!');
        audioManager.playSuccess();

        // Automatically trigger mission end and show result summary page directly
        setTimeout(() => {
          completeMission();
        }, 800);
      }
    }

    // Draw Hand Pinch Skeletons and Glowing Visual Pinch Cursor
    detectedHands.forEach((hand) => {
      ctx.save();
      ctx.strokeStyle = hand.isPinching ? '#00ffaa' : '#00ccff';
      ctx.lineWidth = 2.5;

      HAND_CONNECTIONS.forEach(([i, j]) => {
        const pt1 = hand.landmarksPx[i];
        const pt2 = hand.landmarksPx[j];
        if (pt1 && pt2) {
          ctx.beginPath();
          ctx.moveTo(pt1.x, pt1.y);
          ctx.lineTo(pt2.x, pt2.y);
          ctx.stroke();
        }
      });

      // Draw Glowing Pinch Center Cursor Ring
      const { x: px, y: py } = hand.pinchCenter;
      ctx.beginPath();
      ctx.arc(px, py, hand.isPinching ? 18 : 26, 0, Math.PI * 2);
      ctx.fillStyle = hand.isPinching ? 'rgba(0, 255, 170, 0.35)' : 'rgba(0, 204, 255, 0.20)';
      ctx.strokeStyle = hand.isPinching ? '#00ffaa' : '#00ccff';
      ctx.lineWidth = 3;
      ctx.fill();
      ctx.stroke();

      if (hand.isPinching) {
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#00ffaa';
        ctx.fill();
      }

      ctx.restore();
    });

    // Draw Edge Proximity Framing Warning
    const isNearEdge = detectedHands.some(
      (h) => h.pinchCenter.x < 45 || h.pinchCenter.x > width - 45 || h.pinchCenter.y < 45 || h.pinchCenter.y > height - 45
    );
    if (isNearEdge) {
      ctx.save();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.90)';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(width / 2 - 160, height - 52, 320, 32, 10);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚠️ Hand near frame edge — move towards center!', width / 2, height - 36);
      ctx.restore();
    }
  };

  return (
    <div className="relative w-screen h-screen bg-amber-50/50 overflow-hidden select-none font-sans text-slate-800">
      {/* Hidden Video Feed */}
      <video ref={videoRef} className="hidden" playsInline muted />

      {/* VIEW 1: MIMICQUEST ISLAND EXPLORER */}
      {currentView === 'island' && (
        <div className="w-full h-full overflow-y-auto bg-amber-50/30 p-4 md:p-6">
          <IslandNavigator
            worlds={worlds}
            playerStats={playerStats}
            onSelectGrade={(grade) => setPlayerStats((prev) => ({ ...prev, gradeLevel: grade }))}
            onSelectMission={startMission}
            onOpenTeacherStudio={() => setIsTeacherStudioOpen(true)}
            onOpenCurriculumBrowser={() => setIsCurriculumBrowserOpen(true)}
          />
        </div>
      )}

      {/* TEACHER / PARENT AI MISSION STUDIO PROMPT MODAL */}
      <TeacherPromptModal
        isOpen={isTeacherStudioOpen}
        onClose={() => setIsTeacherStudioOpen(false)}
        onLaunchMission={handleLaunchCustomMission}
      />

      {/* CURRICULUM ARCHITECTURE & MISSION TEMPLATES BROWSER */}
      <CurriculumBrowserModal
        isOpen={isCurriculumBrowserOpen}
        onClose={() => setIsCurriculumBrowserOpen(false)}
        onLaunchMission={handleLaunchCustomMission}
      />

      {/* VIEW 2: INTERACTIVE GAMEPLAY MISSION STAGE */}
      {currentView === 'mission' && (
        <div className="relative w-full h-full overflow-hidden">
          {/* Main Canvas Stage with Mouse & Touch Drag Handlers */}
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            onTouchStart={handleCanvasTouchStart}
            onTouchMove={handleCanvasTouchMove}
            onTouchEnd={handleCanvasTouchEnd}
            className="w-full h-full object-cover cursor-grab active:cursor-grabbing touch-none"
          />

          {/* TOP HEADER HUD */}
          <header className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2 bg-white/95 backdrop-blur-xl border-2 border-amber-300 rounded-2xl px-4 py-2.5 shadow-xl">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setCurrentView('island')}
                className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 rounded-xl text-slate-800 text-xs transition flex items-center gap-1.5 font-black border border-amber-300 shrink-0"
              >
                <ArrowLeft className="w-4 h-4 text-sky-600" /> Exit
              </button>
              <div className="min-w-0">
                <h1 className="text-xs md:text-sm font-black text-slate-900 flex items-center gap-2 truncate">
                  <span className="truncate">{activeMission?.title}</span>
                  <span className="hidden sm:inline-block px-2 py-0.5 bg-sky-100 border border-sky-300 text-sky-900 text-[10px] font-black rounded-lg shrink-0">
                    {activeMission?.concept}
                  </span>
                </h1>
                <p className="text-[10px] text-slate-600 font-bold">
                  Activity {activityCount + 1} of {activeMission?.requiredQuestions || 3}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setShowMinimalText(!showMinimalText)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 transition flex items-center gap-1.5 shadow-sm ${
                  showMinimalText
                    ? 'bg-amber-100 border-amber-300 text-amber-950'
                    : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                }`}
                title="Toggle Minimal Text / Detailed Text Mode"
              >
                <FileText className="w-3.5 h-3.5 text-amber-600" />
                <span className="hidden md:inline">{showMinimalText ? 'Minimal Text' : 'Detailed Text'}</span>
              </button>

              <button
                onClick={() => setShowDebugConsole(!showDebugConsole)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 transition flex items-center gap-1.5 shadow-sm ${
                  showDebugConsole
                    ? 'bg-amber-200 border-amber-400 text-amber-950'
                    : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                }`}
                title="Toggle Mission Processing & Diagnostic Console"
              >
                <Bug className="w-3.5 h-3.5 text-amber-600" />
                <span className="hidden md:inline">Debug Engine</span>
              </button>

              <button
                onClick={() => setIsCameraSettingsOpen(!isCameraSettingsOpen)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 transition flex items-center gap-1.5 shadow-sm ${
                  isCameraSettingsOpen
                    ? 'bg-sky-200 border-sky-400 text-sky-950'
                    : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                }`}
                title="Camera Quality & Optical Framing Controls"
              >
                <Sliders className="w-3.5 h-3.5 text-sky-600" />
                <span className="hidden md:inline">Camera Framing</span>
              </button>

              <button
                onClick={toggleCamera}
                className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 transition flex items-center gap-1.5 shadow-sm ${
                  cameraActive
                    ? 'bg-emerald-100 border-emerald-400 text-emerald-950'
                    : 'bg-sky-100 border-sky-300 text-sky-950 hover:bg-sky-200'
                }`}
                title="Toggle Camera or White Website Mode"
              >
                {cameraActive ? <Video className="w-3.5 h-3.5 text-emerald-600" /> : <VideoOff className="w-3.5 h-3.5 text-sky-600" />}
                <span className="hidden md:inline">{cameraActive ? 'Camera On' : 'Camera Off (White Mode)'}</span>
              </button>

              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl text-slate-700 transition"
                title="Toggle Sound Effects"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4 text-sky-600" /> : <VolumeX className="w-4 h-4 text-rose-500" />}
              </button>
            </div>
          </header>

          {/* CAMERA QUALITY & FRAMING CONTROL PANEL */}
          {isCameraSettingsOpen && (
            <div className="absolute top-16 right-3 md:right-28 z-30 w-84 bg-white/95 border-2 border-sky-300 backdrop-blur-2xl rounded-2xl p-4 text-xs shadow-2xl space-y-3 text-slate-800 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-2 border-b border-sky-200 font-black text-sky-900">
                <span className="flex items-center gap-1.5">
                  <CameraIcon className="w-4 h-4 text-sky-600" />
                  <span>Camera Quality & Framing Studio</span>
                </span>
                <span className="text-[10px] bg-emerald-100 border border-emerald-300 text-emerald-900 px-2 py-0.5 rounded-full font-black">
                  1280×720 HD
                </span>
              </div>

              {/* FRAMING DISPLAY MODE */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                  Framing Display Mode
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setCameraFramingMode('full_ar')}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border flex flex-col items-center gap-1 transition ${
                      cameraFramingMode === 'full_ar'
                        ? 'bg-sky-500 text-white border-sky-600 shadow-md'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Maximize2 className="w-4 h-4" />
                    <span>Full AR Stage</span>
                  </button>

                  <button
                    onClick={() => setCameraFramingMode('pip_window')}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border flex flex-col items-center gap-1 transition ${
                      cameraFramingMode === 'pip_window'
                        ? 'bg-sky-500 text-white border-sky-600 shadow-md'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Minimize2 className="w-4 h-4" />
                    <span>Corner PIP Window</span>
                  </button>
                </div>
              </div>

              {/* ENHANCE LOW LIGHT & SATURATION BOOST */}
              <div className="pt-2 border-t border-sky-100 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sun className="w-4 h-4 text-amber-500" />
                    <div>
                      <div className="font-bold text-slate-900">HD Auto Lighting Boost</div>
                      <div className="text-[10px] text-slate-500">Enhance brightness & contrast in dark rooms</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={enhanceLightMode}
                    onChange={(e) => setEnhanceLightMode(e.target.checked)}
                    className="w-4 h-4 accent-sky-600 cursor-pointer"
                  />
                </div>
              </div>

              {/* OPTICAL FRAMING ALIGNMENT GUIDE */}
              <div className="pt-2 border-t border-sky-100 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Focus className="w-4 h-4 text-sky-600" />
                    <div>
                      <div className="font-bold text-slate-900">Optical Alignment Frame</div>
                      <div className="text-[10px] text-slate-500">Overlay target zone & edge warnings</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={showFramingGuide}
                    onChange={(e) => setShowFramingGuide(e.target.checked)}
                    className="w-4 h-4 accent-sky-600 cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-sky-100 text-[10px] text-slate-500 font-bold flex justify-between items-center">
                <span>60 FPS Zero-Lag AI Inference</span>
                <span className="text-emerald-600 font-black">✓ Stream Calibrated</span>
              </div>
            </div>
          )}

          {/* FLOATING CORNER PIP CAMERA PREVIEW WINDOW */}
          {cameraActive && cameraFramingMode === 'pip_window' && (
            <div className="absolute top-20 right-3 z-30 w-64 bg-slate-900/90 border-2 border-sky-400 backdrop-blur-xl rounded-2xl p-2.5 shadow-2xl space-y-2">
              <div className="flex items-center justify-between text-[11px] font-black text-white">
                <span className="flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  <span>LIVE CAMERA FEED</span>
                </span>
                <button
                  onClick={() => setCameraFramingMode('full_ar')}
                  className="px-2 py-0.5 bg-sky-500/30 hover:bg-sky-500/50 border border-sky-400 rounded text-[10px] text-sky-200 transition font-bold"
                  title="Expand to Full Stage AR"
                >
                  Expand Full
                </button>
              </div>

              <div className="relative w-full h-36 bg-black rounded-xl overflow-hidden border border-slate-700">
                <video
                  ref={(el) => {
                    if (el && videoRef.current && el.srcObject !== videoRef.current.srcObject) {
                      el.srcObject = videoRef.current.srcObject;
                      el.play().catch(() => {});
                    }
                  }}
                  className="w-full h-full object-cover -scale-x-100"
                  autoPlay
                  playsInline
                  muted
                />
                <div className="absolute bottom-1.5 left-1.5 bg-slate-950/80 px-2 py-0.5 rounded text-[9px] font-mono font-bold text-emerald-400 border border-emerald-500/40">
                  HD 1280x720 • {debugHandData.handCount > 0 ? `${debugHandData.handCount} Hand Active` : 'Center Hands'}
                </div>
              </div>
            </div>
          )}

          {/* MISSION PROCESSING & DIAGNOSTIC CONSOLE PANEL */}
          {showDebugConsole && (
            <div className="absolute top-16 right-3 z-30 w-80 bg-white/95 border-2 border-amber-300 backdrop-blur-2xl rounded-2xl p-4 text-xs font-mono shadow-2xl space-y-3 text-slate-800">
              <div className="flex items-center justify-between pb-2 border-b border-amber-200 font-black text-amber-900">
                <span className="flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-amber-600" />
                  <span>Mission Engine Diagnostic</span>
                </span>
                <span className="text-[10px] bg-amber-100 border border-amber-300 text-amber-900 px-1.5 py-0.5 rounded font-black">
                  LIVE
                </span>
              </div>

              <div className="space-y-1.5 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-500">Target Group:</span>
                  <span className="font-bold text-sky-800">{playerStats.ageGroup}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Environment:</span>
                  <span className="font-bold text-emerald-800">{activeWorld?.environment || 'lab'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Step Index:</span>
                  <span className="font-bold text-amber-800">
                    {assessmentState ? `${assessmentState.currentStepIndex + 1} / ${assessmentState.totalSteps}` : '0 / 0'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Gesture Pinch:</span>
                  <span className={`font-bold ${debugHandData.isPinching ? 'text-emerald-600' : 'text-slate-500'}`}>
                    {debugHandData.handCount > 0
                      ? `${debugHandData.isPinching ? 'PINCHING' : 'OPEN'} (${debugHandData.pinchDist}px)`
                      : 'MOUSE MODE'}
                  </span>
                </div>
              </div>

              {/* Objects Processing List */}
              <div className="pt-2 border-t border-amber-200 space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                  Objects Loaded ({gameObjectsRef.current.length})
                </span>
                <div className="max-h-24 overflow-y-auto space-y-1 pr-1 text-[10px]">
                  {gameObjectsRef.current.map((obj, i) => (
                    <div key={i} className="flex items-center justify-between bg-amber-50 px-2 py-1 rounded border border-amber-200">
                      <span className="truncate max-w-[130px] text-slate-800 font-bold">{obj.label} ({obj.type})</span>
                      <span className={obj.isSnapped ? 'text-emerald-700 font-black' : obj.state === 'grabbed' ? 'text-amber-700 font-black' : 'text-slate-400'}>
                        {obj.isSnapped ? 'SNAPPED' : obj.state === 'grabbed' ? 'GRABBED' : 'FLOAT'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Target Slots List */}
              <div className="pt-2 border-t border-amber-200 space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                  Target Slots ({targetSlotsRef.current.length})
                </span>
                <div className="max-h-20 overflow-y-auto space-y-1 pr-1 text-[10px]">
                  {targetSlotsRef.current.map((slot, i) => (
                    <div key={i} className="flex items-center justify-between bg-sky-50 px-2 py-1 rounded border border-sky-200">
                      <span className="truncate max-w-[140px] text-slate-800 font-bold">{slot.label}</span>
                      <span className={slot.isFilled ? 'text-emerald-700 font-black' : 'text-slate-400'}>
                        {slot.isFilled ? 'FILLED' : 'EMPTY'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* FLOATING PROPER PLACEMENT REWARD BANNER TOAST */}
          {placementToast && (
            <div className="absolute top-20 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 text-white px-6 py-3.5 rounded-2xl border-2 border-emerald-300 shadow-2xl animate-bounce">
              <Sparkles className="w-6 h-6 text-amber-300 animate-spin shrink-0" />
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-100">
                  ✨ PROPER PLACEMENT REWARD!
                </div>
                <div className="text-sm md:text-base font-black flex items-center gap-2">
                  <span>Placed {placementToast.label}!</span>
                  <span className="px-2 py-0.5 bg-amber-400 text-slate-950 rounded-lg text-xs font-black shadow-sm">
                    +{placementToast.xp} XP
                  </span>
                  <span className="px-2 py-0.5 bg-yellow-300 text-slate-950 rounded-lg text-xs font-black shadow-sm">
                    +{placementToast.coins} Coins 🪙
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STREAMLINED MISSION GUIDANCE BANNER */}
          {showMinimalText ? (
            <div className="absolute top-16 left-3 md:left-6 z-20 bg-white/95 border border-amber-300 backdrop-blur-xl rounded-xl px-3 py-1.5 shadow-lg flex items-center gap-2 text-xs font-bold text-slate-800 animate-fadeIn">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="truncate max-w-xs font-extrabold text-slate-900">
                {typedInstruction || currentTaskSpec?.requiredTasks?.[assessmentState?.currentStepIndex || 0]?.instruction || 'Place item in slot'}
              </span>
              <span className="text-[10px] bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded font-mono font-black shrink-0">
                {Math.min((assessmentState?.currentStepIndex || 0) + 1, assessmentState?.totalSteps || 1)}/
                {assessmentState?.totalSteps || 1}
              </span>
            </div>
          ) : (
            <div className="absolute top-16 left-3 right-3 md:left-6 md:right-auto md:max-w-md z-20 bg-white/95 border-2 border-amber-300 backdrop-blur-xl rounded-2xl p-3 shadow-xl space-y-1 text-slate-800">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-amber-950">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>MISSION GOAL</span>
                </span>
                <span className="px-2 py-0.5 bg-amber-100 border border-amber-300 text-amber-900 text-[10px] rounded font-mono font-black">
                  {Math.min((assessmentState?.currentStepIndex || 0) + 1, assessmentState?.totalSteps || 1)} / {assessmentState?.totalSteps || 1}
                </span>
              </div>

              <p className="text-xs font-bold text-slate-900 min-h-[1.5rem] leading-snug">
                {typedInstruction || currentTaskSpec?.requiredTasks?.[assessmentState?.currentStepIndex || 0]?.instruction || 'Place item in slot'}
                <span className="animate-pulse text-amber-600">|</span>
              </p>

              <div className="pt-1 border-t border-amber-200 flex items-center justify-between text-[10px] text-slate-600 font-bold">
                <span className="flex items-center gap-1 text-sky-800 font-black">
                  <Hand className="w-3 h-3 text-sky-600" /> Pinch index & thumb
                </span>
                <span className="text-amber-800 font-black">Release on slot</span>
              </div>
            </div>
          )}

          {/* FLOATING MIMO MASCOT COMPANION (TOP-RIGHT) */}
          <div className="absolute top-16 right-3 z-20 max-w-sm w-full hidden lg:block">
            <MimoMascot emotion={mimoEmotion} speechText={mimoSpeech} hintText={mimoHint} compactText={showMinimalText} />
          </div>

          {/* BOTTOM LEFT TASK SPECIFICATION CARD */}
          {currentTaskSpec && (
            <div className="absolute bottom-4 left-3 right-3 md:left-6 md:right-auto md:w-[420px] z-20">
              <DragTaskCard
                taskSpec={currentTaskSpec}
                currentStepIndex={assessmentState?.currentStepIndex || 0}
                completedSteps={assessmentState?.completedSteps || 0}
                totalSteps={assessmentState?.totalSteps || 1}
                isTaskComplete={isTaskComplete}
                feedbackMessage={assessmentState?.feedbackMessage || 'Drag items into slots'}
                hoveredObjectFact={hoveredFact}
                compactMode={showMinimalText}
                onNextActivity={handleNextActivity}
                onShowHint={() => {
                  setMimoEmotion('thinking');
                  setMimoSpeech(currentTaskSpec.hint);
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* MISSION INTRO STORY OVERLAY */}
      <MissionIntroModal
        isOpen={isMissionIntroOpen}
        mission={introMissionData}
        onStartMission={handleStartMissionFromIntro}
        onClose={() => setIsMissionIntroOpen(false)}
      />

      {/* TEACHER PROMPT AI STUDIO MODAL */}
      <TeacherPromptModal
        isOpen={isTeacherStudioOpen}
        onClose={() => setIsTeacherStudioOpen(false)}
        onLaunchMission={handleLaunchCustomMission}
      />

      {/* CURRICULUM BROWSER MODAL */}
      <CurriculumBrowserModal
        isOpen={isCurriculumBrowserOpen}
        onClose={() => setIsCurriculumBrowserOpen(false)}
        onLaunchMission={(mission) => {
          setIsCurriculumBrowserOpen(false);
          handleLaunchCustomMission(mission);
        }}
      />

      {/* MISSION SUMMARY & LEARNING SUMMARY MODAL */}
      <LearningSummaryModal
        isOpen={currentView === 'summary'}
        missionTitle={activeMission?.title || 'Story Mission'}
        subject={activeWorld?.title || 'Preschool Curriculum'}
        topic={activeMission?.concept}
        score={assessmentState?.score || correctCount * 100}
        xpEarned={assessmentState?.xpEarned || 150}
        coinsEarned={assessmentState?.coinsEarned || 50}
        starsEarned={assessmentState?.starsEarned ?? 3}
        accuracyPercentage={assessmentState?.accuracyPercentage}
        mistakesCount={assessmentState?.mistakesCount}
        learnedItems={learnedItemsList}
        mimoMessage={mimoSpeech}
        onNextMission={handleNextMission}
        onReturnToWorlds={() => setCurrentView('island')}
      />
    </div>
  );
}
