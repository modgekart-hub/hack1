import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";
import { PRESCHOOL_CURRICULUM } from "./src/data/curriculumData";
import { compileMissionFromCurriculum } from "./src/engine/compiler/missionGenerator";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined in environment variables.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

const generateContentWithFallback = async (ai: GoogleGenAI, contents: any, config?: any) => {
  const models = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash", "gemini-2.0-flash-lite"];
  let lastErr: any = null;
  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config,
      });
      if (response && response.text) {
        return response;
      }
    } catch (err: any) {
      const isQuota = err?.status === 429 || String(err?.message || '').includes('429') || String(err?.message || '').includes('Quota');
      if (isQuota) {
        console.warn(`Model ${model} quota reached (429), trying next fallback model...`);
      } else {
        console.warn(`Model ${model} call failed (${err?.status || err?.message}), trying next fallback...`);
      }
      lastErr = err;
    }
  }
  throw lastErr || new Error("Gemini AI models unavailable");
};

const SUPPORTED_OBJECT_TYPES = [
  "apple",
  "banana",
  "orange",
  "strawberry",
  "carrot",
  "bear",
  "bunny",
  "duck",
  "puppy",
  "cat",
  "circle",
  "square",
  "triangle",
  "star",
  "heart",
  "diamond",
  "palette",
  "crayon",
  "paint_splash",
  "brush",
  "number_1",
  "number_2",
  "number_3",
  "number_4",
  "number_5",
  "car",
  "bus",
  "boat",
  "train",
  "plane",
  "cloud",
  "sun",
  "rain_drop",
  "tree",
  "flower",
  "leaf",
  "eye",
  "hand",
  "ear",
  "smile",
  "bowl",
  "soap",
  "shirt",
  "cube",
  "rocket",
  "planet",
  "atom",
  "gear",
];

const SUPPORTED_ENVIRONMENTS = [
  "nursery_wonderland",
  "enchanted_forest",
  "rainbow_art_studio",
  "playful_farm",
  "ocean_playhouse",
  "toy_workshop",
  "space_playground",
  "dino_valley",
  "music_park",
  "fruit_garden",
  "daily_village",
];

const PRESCHOOL_SUBJECTS = [
  "Math",
  "English",
  "Science",
  "Art",
  "Logic",
  "Shapes",
  "Colors",
  "Animals",
  "Fruits",
  "Vegetables",
  "Transportation",
  "Body Parts",
  "Nature",
  "Emotions",
  "Daily Life Skills",
];

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    targetAudience: "Preschool Children (Ages 3–6)",
    supportedObjects: SUPPORTED_OBJECT_TYPES,
    supportedEnvironments: SUPPORTED_ENVIRONMENTS,
    supportedSubjects: PRESCHOOL_SUBJECTS,
  });
});

// In-memory attempts database for MimicQuest session tracking
const activeAttempts: Record<string, {
  id: string;
  userId: string;
  worldId: string;
  missionId: string;
  ageGroup: string;
  subject: string;
  concept: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  score: number;
  xpEarned: number;
  coinsEarned: number;
  starsEarned: number;
  stickers: string[];
  correctAnswers: number;
  wrongAnswers: number;
  askedQuestionIds: string[];
  status: 'active' | 'completed';
  startTime: number;
}> = {};

// Dynamically compile MimicQuest Preschool Worlds & Missions from PRESCHOOL_CURRICULUM
const MIMICQUEST_WORLDS = PRESCHOOL_CURRICULUM.map((subj, subjIdx) => {
  const iconMap: Record<string, string> = {
    me_and_my_body: "Heart",
    food_and_nutrition: "Apple",
    numbers_and_math: "Compass",
    nature_and_animals: "Sparkles",
    family_and_community: "Heart",
    environment_and_earth: "Globe",
    language_and_alphabet: "BookOpen",
    transport_and_safety: "Compass",
    space_and_science: "Sparkles",
  };

  const missions: any[] = [];

  // Generate 5 core missions for each topic in the subject
  subj.topics.forEach((topic) => {
    const archetypes: Array<{ type: string; diff: 'Easy' | 'Medium' | 'Hard' }> = [
      { type: 'assemble', diff: 'Easy' },
      { type: 'sort', diff: 'Easy' },
      { type: 'count', diff: 'Medium' },
      { type: 'feed', diff: 'Medium' },
      { type: 'boss_challenge', diff: 'Hard' },
    ];

    archetypes.forEach((arch) => {
      const compiled = compileMissionFromCurriculum(subj.id, topic.id, arch.type, arch.diff);
      missions.push({
        id: `m_${subj.id}_${topic.id}_${arch.type}`,
        title: compiled.missionTitle,
        subject: subj.name,
        concept: topic.name,
        topic: topic.name,
        difficulty: arch.diff,
        story: compiled.story,
        description: compiled.story,
        xpReward: compiled.rewards.xp,
        coinsReward: compiled.rewards.coins,
        starsReward: compiled.rewards.stars,
        environment: compiled.environment,
        interactiveObjects: compiled.interactiveObjects,
        targetSlots: compiled.targetSlots,
        missionSteps: compiled.missionSteps,
        tasks: compiled.missionSteps,
      });
    });
  });

  return {
    id: `world_${subj.id}`,
    title: `${subj.name}`,
    subtitle: `Ages 3–6 • ${subj.description}`,
    icon: iconMap[subj.id] || "Sparkles",
    bgGradient: subj.bgGradient,
    borderColor: subj.borderColor,
    accentColor: subj.color,
    environment: subj.topics[0]?.environment || "nursery_wonderland",
    missions,
  };
});

// Endpoint: Fetch Available Preschool Worlds
app.get("/api/content/worlds", (req, res) => {
  res.json({ success: true, worlds: MIMICQUEST_WORLDS });
});

// Endpoint: Start Mission Attempt
app.post("/api/attempts/start", (req, res) => {
  const { userId, worldId, missionId, subject, difficulty } = req.body;
  const attemptId = `att_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  activeAttempts[attemptId] = {
    id: attemptId,
    userId: userId || "preschooler_1",
    worldId: worldId || "world_preschool_fruits",
    missionId: missionId || "m_feed_bear",
    ageGroup: "3-6 Years",
    subject: subject || "Fruits",
    concept: "Preschool Mixed Reality Learning",
    difficulty: difficulty || "Easy",
    score: 0,
    xpEarned: 0,
    coinsEarned: 0,
    starsEarned: 3,
    stickers: ["⭐", "🍎", "🐻"],
    correctAnswers: 0,
    wrongAnswers: 0,
    askedQuestionIds: [],
    status: "active",
    startTime: Date.now(),
  };

  res.json({ success: true, attempt: activeAttempts[attemptId] });
});

// Smart Topic Mission Generator for ultra-fast compilation and robust fallbacks
function generateSmartTopicMission(
  topic: string = "Fun Preschool Activity",
  subject: string = "Preschool",
  difficulty: string = "Easy",
  archetype: string = "drag"
) {
  // 1. Try exact matching against PRESCHOOL_CURRICULUM
  const lowerTopic = (topic + " " + subject).toLowerCase();

  for (const subj of PRESCHOOL_CURRICULUM) {
    if (
      subj.id.toLowerCase() === subject.toLowerCase() ||
      subj.name.toLowerCase().includes(subject.toLowerCase()) ||
      subj.name.toLowerCase().includes(topic.toLowerCase())
    ) {
      for (const top of subj.topics) {
        if (
          top.id.toLowerCase() === topic.toLowerCase() ||
          top.name.toLowerCase().includes(topic.toLowerCase()) ||
          top.missionTitle.toLowerCase().includes(topic.toLowerCase())
        ) {
          const compiled = compileMissionFromCurriculum(subj.id, top.id, archetype, difficulty as any);
          return {
            title: compiled.missionTitle,
            subject: subj.name,
            topic: top.name,
            concept: top.name,
            difficulty,
            story: compiled.story,
            environment: compiled.environment,
            interactiveObjects: compiled.interactiveObjects,
            targetSlots: compiled.targetSlots,
            missionSteps: compiled.missionSteps,
            hints: compiled.hints,
          };
        }
      }
      if (subj.topics.length > 0) {
        const top = subj.topics[0];
        const compiled = compileMissionFromCurriculum(subj.id, top.id, archetype, difficulty as any);
        return {
          title: compiled.missionTitle,
          subject: subj.name,
          topic: top.name,
          concept: top.name,
          difficulty,
          story: compiled.story,
          environment: compiled.environment,
          interactiveObjects: compiled.interactiveObjects,
          targetSlots: compiled.targetSlots,
          missionSteps: compiled.missionSteps,
          hints: compiled.hints,
        };
      }
    }
  }

  let env = "nursery_wonderland";
  let primaryType = "star";
  let secondaryType = "heart";
  let primaryName = "Gold Star";
  let secondaryName = "Sweet Heart";
  let story = `Mimo Bear and Barnaby Bunny are exploring ${topic}! Place each item into its matching slot.`;

  if (lowerTopic.includes("dino") || lowerTopic.includes("jurassic")) {
    env = "dino_valley";
    primaryType = "tree";
    secondaryType = "star";
    primaryName = "Jungle Tree";
    secondaryName = "Star Fossil";
    story = `Roar! Mimo Bear met a friendly Little Dino in Dino Valley! Help place the jungle trees and star fossils where they belong.`;
  } else if (
    lowerTopic.includes("space") ||
    lowerTopic.includes("rocket") ||
    lowerTopic.includes("planet") ||
    lowerTopic.includes("moon")
  ) {
    env = "space_playground";
    primaryType = "rocket";
    secondaryType = "planet";
    primaryName = "Toy Rocket";
    secondaryName = "Glowing Planet";
    story = `3, 2, 1, Blast off! Mimo Bear is flying through the galaxy in a rocket. Help dock the rocket and planet!`;
  } else if (
    lowerTopic.includes("car") ||
    lowerTopic.includes("vehicle") ||
    lowerTopic.includes("bus") ||
    lowerTopic.includes("train") ||
    lowerTopic.includes("drive") ||
    lowerTopic.includes("traffic")
  ) {
    env = "toy_workshop";
    primaryType = "car";
    secondaryType = "bus";
    primaryName = "Red Toy Car";
    secondaryName = "Yellow Bus";
    story = `Vroom vroom! Mimo Bear is building a toy road! Park the red car and yellow bus into their garages.`;
  } else if (
    lowerTopic.includes("fruit") ||
    lowerTopic.includes("apple") ||
    lowerTopic.includes("banana") ||
    lowerTopic.includes("food") ||
    lowerTopic.includes("eat") ||
    lowerTopic.includes("feed") ||
    lowerTopic.includes("snack")
  ) {
    env = "fruit_garden";
    primaryType = "apple";
    secondaryType = "banana";
    primaryName = "Red Apple";
    secondaryName = "Yellow Banana";
    story = `Yum yum! Mimo Bear is hungry after a big play day! Feed Mimo fresh juicy apples and bananas.`;
  } else if (
    lowerTopic.includes("animal") ||
    lowerTopic.includes("dog") ||
    lowerTopic.includes("puppy") ||
    lowerTopic.includes("cat") ||
    lowerTopic.includes("duck") ||
    lowerTopic.includes("farm")
  ) {
    env = "playful_farm";
    primaryType = "puppy";
    secondaryType = "duck";
    primaryName = "Cute Puppy";
    secondaryName = "Yellow Duckling";
    story = `Quack & Woof! Mimo Bear is visiting the playful animal farm! Bring the cute puppy and duckling to their cozy barn.`;
  } else if (
    lowerTopic.includes("shape") ||
    lowerTopic.includes("circle") ||
    lowerTopic.includes("square") ||
    lowerTopic.includes("triangle")
  ) {
    env = "nursery_wonderland";
    primaryType = "circle";
    secondaryType = "square";
    primaryName = "Blue Circle";
    secondaryName = "Green Square";
    story = `Shape matching time! Help Mimo Bear organize colorful circles and squares into glowing outlines.`;
  } else if (
    lowerTopic.includes("math") ||
    lowerTopic.includes("count") ||
    lowerTopic.includes("number")
  ) {
    env = "nursery_wonderland";
    primaryType = "number_1";
    secondaryType = "number_2";
    primaryName = "Number 1 Block";
    secondaryName = "Number 2 Block";
    story = `1, 2, 3! Count along with Mimo Bear as we line up number blocks in order.`;
  } else if (
    lowerTopic.includes("art") ||
    lowerTopic.includes("color") ||
    lowerTopic.includes("paint") ||
    lowerTopic.includes("draw")
  ) {
    env = "rainbow_art_studio";
    primaryType = "palette";
    secondaryType = "crayon";
    primaryName = "Paint Palette";
    secondaryName = "Bright Crayon";
    story = `Let's paint a rainbow! Help Mimo Bear place paint palettes and crayons onto the easel.`;
  } else if (
    lowerTopic.includes("body") ||
    lowerTopic.includes("face") ||
    lowerTopic.includes("eye") ||
    lowerTopic.includes("heart") ||
    lowerTopic.includes("organ") ||
    lowerTopic.includes("tooth") ||
    lowerTopic.includes("teeth")
  ) {
    env = "nursery_wonderland";
    primaryType = "heart";
    secondaryType = "eye";
    primaryName = "Red Heart";
    secondaryName = "Seeing Eye";
    story = `Me & My Body! Mimo Bear is learning about how our bodies work. Place the heart and eyes in position!`;
  }

  // Dynamic Keyword Extraction as Fallback
  const keywordMap: Array<{ key: string; type: string; name: string }> = [
    { key: "apple", type: "apple", name: "Red Apple" },
    { key: "banana", type: "banana", name: "Yellow Banana" },
    { key: "orange", type: "orange", name: "Juicy Orange" },
    { key: "strawberry", type: "strawberry", name: "Sweet Strawberry" },
    { key: "carrot", type: "carrot", name: "Crunchy Carrot" },
    { key: "rocket", type: "rocket", name: "Toy Rocket" },
    { key: "planet", type: "planet", name: "Glowing Planet" },
    { key: "car", type: "car", name: "Red Toy Car" },
    { key: "bus", type: "bus", name: "Yellow Bus" },
    { key: "puppy", type: "puppy", name: "Cute Puppy" },
    { key: "duck", type: "duck", name: "Yellow Duck" },
    { key: "bear", type: "bear", name: "Mimo Bear" },
    { key: "bunny", type: "bunny", name: "Barnaby Bunny" },
    { key: "cat", type: "cat", name: "Playful Kitten" },
    { key: "star", type: "star", name: "Gold Star" },
    { key: "heart", type: "heart", name: "Kind Heart" },
    { key: "lungs", type: "lungs", name: "Breathing Lungs" },
    { key: "brain", type: "brain", name: "Smart Brain" },
    { key: "eye", type: "eye", name: "Seeing Eye" },
    { key: "sun", type: "sun", name: "Warm Sun" },
    { key: "flower", type: "flower", name: "Pretty Flower" },
    { key: "tree", type: "tree", name: "Green Tree" },
    { key: "circle", type: "circle", name: "Blue Circle" },
    { key: "square", type: "square", name: "Green Square" },
    { key: "triangle", type: "triangle", name: "Yellow Triangle" },
    { key: "palette", type: "palette", name: "Paint Palette" },
    { key: "crayon", type: "crayon", name: "Bright Crayon" },
  ];

  const matched = keywordMap.filter((item) => lowerTopic.includes(item.key));
  if (matched.length >= 2) {
    primaryType = matched[0].type;
    primaryName = matched[0].name;
    secondaryType = matched[1].type;
    secondaryName = matched[1].name;
    story = `Fun preschool activity with ${primaryName} and ${secondaryName}! Place each item in its matching slot.`;
  }

  const cleanTopicTitle = topic.trim()
    ? topic.charAt(0).toUpperCase() + topic.slice(1)
    : "Preschool Learning";

  const objects = [
    {
      id: `obj_${primaryType}_1`,
      name: primaryName,
      type: primaryType,
      label: primaryName,
      spawnPosition: "left",
      size: "large",
      targetSlot: `slot_${primaryType}_1`,
      infoFact: `Interactive ${primaryName} for ${cleanTopicTitle}!`,
    },
    {
      id: `obj_${secondaryType}_2`,
      name: secondaryName,
      type: secondaryType,
      label: secondaryName,
      spawnPosition: "top_left",
      size: "medium",
      targetSlot: `slot_${secondaryType}_2`,
      infoFact: `Awesome ${secondaryName} discovery!`,
    },
  ];

  const targetSlots = [
    {
      id: `slot_${primaryType}_1`,
      label: `${primaryName} Slot`,
      spawnPosition: "right",
      acceptsType: primaryType,
    },
    {
      id: `slot_${secondaryType}_2`,
      label: `${secondaryName} Slot`,
      spawnPosition: "bottom_right",
      acceptsType: secondaryType,
    },
  ];

  const missionSteps = [
    {
      stepNumber: 1,
      step: 1,
      action: archetype || "drag",
      objectId: objects[0].id,
      targetSlotId: targetSlots[0].id,
      instruction: `Pinch and drag ${primaryName} into its slot!`,
      hint: `Look for the glowing target slot for ${primaryName}!`,
    },
    {
      stepNumber: 2,
      step: 2,
      action: archetype || "drag",
      objectId: objects[1].id,
      targetSlotId: targetSlots[1].id,
      instruction: `Place ${secondaryName} into its matching slot!`,
      hint: `Drag the ${secondaryName} to the target slot on the right!`,
    },
  ];

  return {
    missionTitle: `✨ ${cleanTopicTitle}`,
    title: `✨ ${cleanTopicTitle}`,
    subject: subject || "Preschool Story",
    topic: cleanTopicTitle,
    difficulty: difficulty || "Easy",
    recommendedAge: "3-6 Years",
    estimatedDuration: "2-3 Minutes",
    learningObjective: `Explore ${cleanTopicTitle} through interactive drag & drop mixed reality.`,
    learningOutcome: `Identifies and classifies items related to ${cleanTopicTitle}.`,
    requiredSkills: ["Observation", "Matching", "Fine Motor Pinch"],
    story,
    mimoIntroduction: `Hi! I'm MIMO! Let's explore ${cleanTopicTitle} together!`,
    missionGoal: `Place items into matching glowing target slots!`,
    rewardStory: `Hooray! You completed the ${cleanTopicTitle} adventure!`,
    environment: env,
    backgroundTheme: `${cleanTopicTitle} Wonderland`,
    interactiveObjects: objects,
    objects: objects,
    targetSlots: targetSlots,
    missionSteps: missionSteps,
    tasks: missionSteps,
    hints: [`Pinch with two fingers and move items to glowing target slots!`],
    mimoDialogue: `Yay! Excellent job exploring ${cleanTopicTitle}!`,
    rewards: {
      stars: 3,
      xp: difficulty === "Hard" ? 200 : 120,
      coins: difficulty === "Hard" ? 50 : 30,
      stickers: ["⭐", "🎈", "🐻"],
      badge: `${cleanTopicTitle} Explorer`,
    },
    completionConditions: { requiredSnaps: 2, maxErrorsAllowed: 3 },
    evaluationCriteria: { accuracyWeight: 0.8, speedWeight: 0.2, maxTimeSeconds: 60 },
  };
}

// Endpoint: AI Preschool Mission Generator
app.post("/api/generate-mission", async (req, res) => {
  const { subject = "Fruits", difficulty = "Easy", topic = "Feeding Friends", archetype = "drag" } = req.body;

  try {
    const ai = getGeminiClient();

    const systemInstruction = `You are MissionForge AI, generating preschool mixed-reality missions based on the Preschool Mission Design Template (Ages 3–6). Keep responses concise for fast generation.

IMPORTANT: Every mission MUST contain AT LEAST 2 distinct items in interactiveObjects, AT LEAST 2 matching targetSlots, and AT LEAST 2 missionSteps.

JSON OUTPUT STRUCTURE REQUIRED:
{
  "missionTitle": "string",
  "subject": "${subject}",
  "topic": "${topic}",
  "difficulty": "${difficulty}",
  "recommendedAge": "3-6 Years",
  "estimatedDuration": "2-3 Minutes",
  "learningObjective": "string",
  "learningOutcome": "string",
  "story": "string (1-2 sentences age-appropriate short story)",
  "mimoIntroduction": "Hi! I'm Mimo! Let's explore together!",
  "missionGoal": "string",
  "rewardStory": "Yippee! You did it!",
  "environment": "nursery_wonderland" | "enchanted_forest" | "rainbow_art_studio" | "playful_farm" | "ocean_playhouse" | "fruit_garden" | "toy_workshop" | "space_playground" | "dino_valley" | "music_park" | "daily_village",
  "backgroundTheme": "string",
  "interactiveObjects": [
    {
      "id": "obj_1",
      "name": "Red Apple",
      "category": "${subject}",
      "type": "apple" | "banana" | "orange" | "star" | "heart" | "bear" | "bunny" | "duck" | "puppy" | "car" | "rocket" | "planet" | "flower" | "sun" | "eye" | "number_1" | "circle" | "square" | "triangle" | "palette" | "crayon" | "tree",
      "label": "Red Apple",
      "spawnPosition": "left" | "top_left",
      "size": "large" | "medium",
      "targetSlot": "slot_1",
      "infoFact": "Fun educational fact"
    },
    {
      "id": "obj_2",
      "name": "Yellow Banana",
      "category": "${subject}",
      "type": "banana",
      "label": "Yellow Banana",
      "spawnPosition": "top_left",
      "size": "medium",
      "targetSlot": "slot_2",
      "infoFact": "Fun educational fact"
    }
  ],
  "targetSlots": [
    {
      "id": "slot_1",
      "label": "Target Slot 1",
      "spawnPosition": "right",
      "acceptsType": "apple"
    },
    {
      "id": "slot_2",
      "label": "Target Slot 2",
      "spawnPosition": "bottom_right",
      "acceptsType": "banana"
    }
  ],
  "missionSteps": [
    {
      "stepNumber": 1,
      "step": 1,
      "instruction": "Pinch and drop Apple into slot 1!",
      "action": "${archetype}",
      "objectId": "obj_1",
      "targetSlotId": "slot_1",
      "hint": "Look for slot 1!"
    },
    {
      "stepNumber": 2,
      "step": 2,
      "instruction": "Pinch and drop Banana into slot 2!",
      "action": "${archetype}",
      "objectId": "obj_2",
      "targetSlotId": "slot_2",
      "hint": "Look for slot 2!"
    }
  ],
  "hints": ["Pinch with two fingers and move items to slots!"]
}`;

    const prompt = `Generate a preschool mixed reality mission with AT LEAST 2 interactive objects for Topic: "${topic}", Subject: "${subject}", Difficulty: "${difficulty}".`;

    const response = await generateContentWithFallback(
      ai,
      prompt,
      {
        systemInstruction,
        responseMimeType: "application/json",
      }
    );

    const jsonText = response.text;
    if (!jsonText) throw new Error("Empty response from AI engine");

    const missionData = JSON.parse(jsonText);

    // Ensure compatibility mapping for engine renderer
    missionData.title = missionData.missionTitle || missionData.title || topic;
    missionData.description = missionData.story || missionData.description || `Fun preschool activity for ${topic}.`;
    missionData.objects = missionData.interactiveObjects || missionData.objects || [];
    missionData.tasks = missionData.missionSteps || missionData.tasks || [];
    missionData.targetSlots = missionData.targetSlots || [];

    // MINIMUM 2 OBJECTS GUARANTEE
    if (missionData.objects.length < 2) {
      if (missionData.objects.length === 0) {
        const smartFallback = generateSmartTopicMission(topic, subject, difficulty, archetype);
        missionData.objects = smartFallback.objects;
        missionData.targetSlots = smartFallback.targetSlots;
        missionData.tasks = smartFallback.tasks;
      } else {
        const obj1 = missionData.objects[0];
        const type1 = (obj1.type || 'star').toLowerCase();
        let type2 = 'star';
        let name2 = 'Gold Star';
        if (type1.includes('apple')) { type2 = 'banana'; name2 = 'Yellow Banana'; }
        else if (type1.includes('heart')) { type2 = 'eye'; name2 = 'Bright Eye'; }
        else if (type1.includes('star')) { type2 = 'heart'; name2 = 'Sweet Heart'; }
        else if (type1.includes('car')) { type2 = 'bus'; name2 = 'Yellow Bus'; }
        else if (type1.includes('rocket')) { type2 = 'planet'; name2 = 'Glowing Planet'; }
        else { type2 = 'heart'; name2 = 'Sweet Heart'; }

        const obj2 = {
          id: `obj_${type2}_2`,
          name: name2,
          type: type2,
          label: name2,
          spawnPosition: "top_left",
          size: "medium",
          targetSlot: `slot_${type2}_2`,
          infoFact: `Interactive ${name2}!`,
        };
        const slot2 = {
          id: `slot_${type2}_2`,
          label: `${name2} Slot`,
          spawnPosition: "bottom_right",
          acceptsType: type2,
        };
        const step2 = {
          stepNumber: 2,
          step: 2,
          action: archetype || "drag",
          objectId: obj2.id,
          targetSlotId: slot2.id,
          instruction: `Place ${name2} into matching slot!`,
          hint: `Look for the target slot for ${name2}!`,
        };

        missionData.objects.push(obj2);
        missionData.targetSlots.push(slot2);
        missionData.tasks.push(step2);
      }
    }

    missionData.interactiveObjects = missionData.objects;
    missionData.missionSteps = missionData.tasks;

    res.json({ success: true, mission: missionData });
  } catch (error: any) {
    console.warn("AI generation fallback triggered for topic:", topic, error?.message || error);
    // Instant, topic-aware high-quality mission fallback
    const smartMission = generateSmartTopicMission(topic, subject, difficulty, archetype);
    res.json({
      success: true,
      mission: smartMission,
    });
  }
});

// Endpoint: AI Question & Variant Generator for Preschool
app.post("/api/generate-question-variant", async (req, res) => {
  try {
    const {
      subject = "Fruits",
      topic = "Learning Activity",
      concept = "Preschool Learning",
      difficulty = "Easy",
      askedQuestionIds = [],
      interactiveObjects: bodyObjs,
      targetSlots: bodySlots,
      missionSteps: bodyTasks,
      story,
    } = req.body;

    // If initial task call (activity 1) and pre-built interactive objects are provided by mission data
    if (askedQuestionIds.length === 0 && bodyObjs && Array.isArray(bodyObjs) && bodyObjs.length > 0) {
      const draggableObjects = bodyObjs.map((o: any, idx: number) => ({
        id: o.id || `obj_${o.type || 'apple'}_${idx + 1}`,
        type: o.type || "apple",
        label: o.label || o.name || o.type || "Item",
        spawnPosition: o.spawnPosition || (idx === 0 ? "left" : "top_left"),
        infoFact: o.infoFact || o.description || `Interactive ${o.label || o.type} for ${topic}!`,
      }));

      const targetSlots = bodySlots && Array.isArray(bodySlots) && bodySlots.length > 0
        ? bodySlots.map((s: any, idx: number) => ({
            id: s.id || `slot_${s.acceptsType || 'target'}_${idx + 1}`,
            label: s.label || `${s.acceptsType || 'Target'} Slot`,
            spawnPosition: s.spawnPosition || (idx === 0 ? "right" : "bottom_right"),
            acceptsType: s.acceptsType || draggableObjects[idx]?.type || "apple",
          }))
        : draggableObjects.map((o: any, idx: number) => ({
            id: `slot_${o.type}_${idx + 1}`,
            label: `${o.label} Slot`,
            spawnPosition: idx === 0 ? "right" : "bottom_right",
            acceptsType: o.type,
          }));

      const requiredTasks = bodyTasks && Array.isArray(bodyTasks) && bodyTasks.length > 0
        ? bodyTasks.map((t: any, idx: number) => ({
            step: t.step || t.stepNumber || idx + 1,
            objectId: t.objectId || draggableObjects[idx]?.id || draggableObjects[0].id,
            targetSlotId: t.targetSlotId || targetSlots[idx]?.id || targetSlots[0].id,
            instruction: t.instruction || `Place ${draggableObjects[idx]?.label || 'item'} in slot`,
          }))
        : draggableObjects.map((o: any, idx: number) => ({
            step: idx + 1,
            objectId: o.id,
            targetSlotId: targetSlots[idx]?.id || targetSlots[0].id,
            instruction: `Place ${o.label} in slot`,
          }));

      return res.json({
        success: true,
        question: {
          questionId: `q_prebuilt_${Date.now()}`,
          taskTitle: topic || "Preschool Learning Task",
          questionText: `Place items into matching slots`,
          concept: concept || subject,
          story: story || `Mimo Bear and Barnaby Bunny need your help in ${topic}! Place each item in its slot.`,
          draggableObjects,
          targetSlots,
          requiredTasks,
          hint: "Pinch with index finger and thumb, then release over glowing slot!",
          explanation: `Yay! Excellent job completing ${topic}!`,
        },
      });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are MIMO, the friendly mascot for MimicQuest Preschool (Ages 3–6).
Generate a simple interactive drag & drop preschool activity for Subject: ${subject}, Topic: ${topic}, Concept: ${concept}, Difficulty: ${difficulty}. Language must be super simple, friendly, and playful for toddlers/preschoolers.

Return JSON in this EXACT structure:
{
  "questionId": "q_123",
  "taskTitle": "${topic}",
  "questionText": "Drag the item into the slot!",
  "concept": "${concept}",
  "draggableObjects": [
    { "id": "obj_1", "type": "apple" | "star" | "car" | "bear" | "heart" | "rocket" | "sun" | "flower" | "eye" | "duck" | "number_1", "label": "Red Apple", "spawnPosition": "left", "infoFact": "Fun fact about this item!" }
  ],
  "targetSlots": [
    { "id": "slot_1", "label": "Target Slot", "spawnPosition": "right", "acceptsType": "apple" }
  ],
  "requiredTasks": [
    { "step": 1, "objectId": "obj_1", "targetSlotId": "slot_1", "instruction": "Drag the item into the target slot!" }
  ],
  "hint": "Pinch the item with two fingers!",
  "explanation": "Yay! Great job!"
}`;

    const response = await generateContentWithFallback(
      ai,
      `Generate a preschool task for Subject: ${subject}, Topic: ${topic}, Concept: ${concept}, Difficulty: ${difficulty}`,
      { systemInstruction, responseMimeType: "application/json" }
    );

    const jsonText = response.text;
    const parsed = JSON.parse(jsonText || "{}");

    const rawObjs = parsed.draggableObjects || parsed.interactiveObjects || parsed.objects || [];
    const rawSlots = parsed.targetSlots || [];
    const rawTasks = parsed.requiredTasks || parsed.missionSteps || parsed.tasks || [];

    const draggableObjects = rawObjs.length > 0 ? rawObjs.map((o: any, idx: number) => ({
      id: o.id || `obj_${idx + 1}`,
      type: o.type || "star",
      label: o.label || o.name || "Item",
      spawnPosition: o.spawnPosition || "left",
      infoFact: o.infoFact || o.voiceLabel || `A lovely ${o.label || "item"}!`
    })) : [
      { id: "obj_star_1", type: "star", label: "Gold Star", spawnPosition: "left", infoFact: "Stars shine bright in the sky!" }
    ];

    const targetSlots = rawSlots.length > 0 ? rawSlots.map((s: any, idx: number) => ({
      id: s.id || `slot_${idx + 1}`,
      label: s.label || "Target Slot",
      spawnPosition: s.spawnPosition || "right",
      acceptsType: s.acceptsType || s.accepts || draggableObjects[0]?.type || "star"
    })) : [
      { id: "slot_star_1", label: "Star Slot", spawnPosition: "right", acceptsType: "star" }
    ];

    const requiredTasks = rawTasks.length > 0 ? rawTasks.map((t: any, idx: number) => ({
      step: t.step || t.stepNumber || idx + 1,
      objectId: t.objectId || draggableObjects[0].id,
      targetSlotId: t.targetSlotId || targetSlots[0].id,
      instruction: t.instruction || "Drag the object into the slot!"
    })) : [
      { step: 1, objectId: draggableObjects[0].id, targetSlotId: targetSlots[0].id, instruction: `Drag ${draggableObjects[0].label} into the target slot!` }
    ];

    const questionObj = {
      questionId: parsed.questionId || `q_preschool_${Date.now()}`,
      taskTitle: parsed.taskTitle || topic || "Preschool Activity",
      questionText: parsed.questionText || `Drag ${draggableObjects[0].label} into the slot!`,
      concept: parsed.concept || concept || subject,
      draggableObjects,
      targetSlots,
      requiredTasks,
      hint: parsed.hint || (parsed.hints && parsed.hints[0]) || "Pinch the item with two fingers!",
      explanation: parsed.explanation || "Yay! You completed the task!",
    };

    res.json({ success: true, question: questionObj });
  } catch (error: any) {
    const subjLower = String(req.body?.subject || "").toLowerCase();
    const isMath = subjLower.includes("math") || subjLower.includes("number");
    const isBody = subjLower.includes("body") || subjLower.includes("organ");
    const isSpace = subjLower.includes("space") || subjLower.includes("planet");
    const isAnimal = subjLower.includes("animal") || subjLower.includes("nature");
    const isTransport = subjLower.includes("transport") || subjLower.includes("vehicle");

    const fallbackType = isMath ? "number_1" : isBody ? "heart" : isSpace ? "rocket" : isAnimal ? "puppy" : isTransport ? "car" : "star";
    const fallbackLabel = isMath ? "Number 1" : isBody ? "Heart Organ" : isSpace ? "Toy Rocket" : isAnimal ? "Cute Puppy" : isTransport ? "Toy Car" : "Gold Star";

    res.json({
      success: true,
      question: {
        questionId: `q_fallback_${Date.now()}`,
        taskTitle: req.body?.topic || "Preschool Learning Task",
        questionText: `Drag the ${fallbackLabel} into the glowing slot!`,
        concept: req.body?.concept || req.body?.subject || "Preschool Activity",
        draggableObjects: [
          { id: `obj_${fallbackType}`, type: fallbackType, label: fallbackLabel, spawnPosition: "left", infoFact: `Interactive ${fallbackLabel} for preschool learning!` },
        ],
        targetSlots: [
          { id: `slot_${fallbackType}`, label: `${fallbackLabel} Slot`, spawnPosition: "center", acceptsType: fallbackType },
        ],
        requiredTasks: [
          { step: 1, objectId: `obj_${fallbackType}`, targetSlotId: `slot_${fallbackType}`, instruction: `Pinch and drag ${fallbackLabel} into the slot!` },
        ],
        hint: "Pinch with your fingers and move it to the matching slot!",
        explanation: `Yippee! You completed the ${fallbackLabel} activity perfectly!`,
      },
    });
  }
});

// Endpoint: Complete Attempt & Award Rewards
app.post("/api/attempts/complete", (req, res) => {
  const {
    accuracyPercentage = 100,
    mistakesCount = 0,
    starsEarned = 3,
    xpEarned = 150,
    coinsEarned = 50,
  } = req.body || {};

  let feedback = "🎉 Super Star! You completed the mission with 3 Stars!";
  if (accuracyPercentage >= 95) {
    feedback = "🌟 Outstanding! Perfect placement accuracy on your first try!";
  } else if (accuracyPercentage >= 70) {
    feedback = `🎉 Great job! Completed with ${accuracyPercentage}% accuracy!`;
  } else {
    feedback = `👍 Good practice! ${accuracyPercentage}% accuracy. Keep exploring to earn 3 Stars!`;
  }

  res.json({
    success: true,
    summary: {
      totalXp: xpEarned,
      totalCoins: coinsEarned,
      starsEarned: starsEarned,
      accuracyPercentage: accuracyPercentage,
      mistakesCount: mistakesCount,
      stickers: ["⭐", "🍎", "🐻", "🎈"],
      feedbackMessage: feedback,
      recommendedMission: "Next Curriculum Mission",
    },
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Preschool MimicQuest Engine running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
