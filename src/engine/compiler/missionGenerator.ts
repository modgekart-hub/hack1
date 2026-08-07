import { PRESCHOOL_CURRICULUM, MissionArchetype } from '../../data/curriculumData';

export interface CompiledMissionPackage {
  id: string;
  missionTitle: string;
  subject: string;
  topic: string;
  templateType: string;
  difficulty: string;
  story: string;
  environment: string;
  interactiveObjects: Array<{
    id: string;
    type: string;
    label: string;
    spawnPosition: string;
    size?: string;
    infoFact?: string;
  }>;
  targetSlots: Array<{
    id: string;
    label: string;
    spawnPosition: string;
    acceptsType: string;
  }>;
  missionSteps: Array<{
    step: number;
    action: string;
    objectId: string;
    targetSlotId: string;
    instruction: string;
    hint: string;
  }>;
  hints: string[];
  mimoDialogue?: string;
  rewards: {
    stars: number;
    xp: number;
    coins: number;
  };
}

export interface FeaturedTopicMission {
  id: string;
  type: string;
  title: string;
  badge: string;
  desc: string;
  compiled: CompiledMissionPackage;
}

// Rich Topic-Specific Configurations for Curriculum Topics
interface TopicMissionSpec {
  environment: string;
  assemble: {
    title: string;
    story: string;
    objects: Array<{ type: string; label: string; infoFact?: string }>;
    slots: Array<{ label: string; acceptsType: string }>;
    instructions: string[];
  };
  sort: {
    title: string;
    story: string;
    objects: Array<{ type: string; label: string; infoFact?: string }>;
    slots: Array<{ label: string; acceptsType: string }>;
    instructions: string[];
  };
  count: {
    title: string;
    story: string;
    objects: Array<{ type: string; label: string; infoFact?: string }>;
    slots: Array<{ label: string; acceptsType: string }>;
    instructions: string[];
  };
  feed: {
    title: string;
    story: string;
    objects: Array<{ type: string; label: string; infoFact?: string }>;
    slots: Array<{ label: string; acceptsType: string }>;
    instructions: string[];
  };
  boss_challenge: {
    title: string;
    story: string;
    objects: Array<{ type: string; label: string; infoFact?: string }>;
    slots: Array<{ label: string; acceptsType: string }>;
    instructions: string[];
  };
}

const TOPIC_SPECS: Record<string, TopicMissionSpec> = {
  // --- ME & MY BODY ---
  body_parts: {
    environment: 'nursery_wonderland',
    assemble: {
      title: '🧩 Build & Assemble My Body',
      story: 'Help Mimo Bear place eyes, ears, heart, and a happy smile in position!',
      objects: [
        { type: 'eye', label: 'Seeing Eye', infoFact: 'Eyes help us see bright colors and shapes!' },
        { type: 'ear', label: 'Listening Ear', infoFact: 'Ears help us hear songs and sounds!' },
        { type: 'heart', label: 'Red Heart', infoFact: 'The heart beats inside our chest!' },
        { type: 'smile', label: 'Happy Smile', infoFact: 'Smiling shows when we feel happy!' },
      ],
      slots: [
        { label: 'Eye Slot', acceptsType: 'eye' },
        { label: 'Ear Slot', acceptsType: 'ear' },
        { label: 'Chest Slot', acceptsType: 'heart' },
        { label: 'Mouth Slot', acceptsType: 'smile' },
      ],
      instructions: [
        'Assemble Seeing Eye onto face!',
        'Assemble Listening Ear onto head!',
        'Assemble Red Heart into chest!',
        'Assemble Happy Smile onto mouth!',
      ],
    },
    sort: {
      title: '🗂️ Sort Head Parts vs Body Parts',
      story: 'Classify body parts! Sort eyes and ears to Head Box, heart and hands to Body Box.',
      objects: [
        { type: 'eye', label: 'Seeing Eye', infoFact: 'Eyes stay on the head.' },
        { type: 'ear', label: 'Listening Ear', infoFact: 'Ears stay on the head.' },
        { type: 'heart', label: 'Red Heart', infoFact: 'The heart stays in the chest.' },
        { type: 'hand', label: 'Waving Hand', infoFact: 'Hands stay on the arms.' },
      ],
      slots: [
        { label: 'Head Parts Box', acceptsType: 'eye' },
        { label: 'Ear Slot', acceptsType: 'ear' },
        { label: 'Body Parts Box', acceptsType: 'heart' },
        { label: 'Arm Slot', acceptsType: 'hand' },
      ],
      instructions: [
        'Sort Seeing Eye to Head Parts Box!',
        'Sort Listening Ear to Ear Slot!',
        'Sort Red Heart to Body Parts Box!',
        'Sort Waving Hand to Arm Slot!',
      ],
    },
    count: {
      title: '🔢 Count 1 to 5 Body Parts',
      story: 'Count healthy body parts 1, 2, 3 into Mimo\'s wellness jar!',
      objects: [
        { type: 'eye', label: 'Eye #1', infoFact: 'Body part count #1!' },
        { type: 'ear', label: 'Ear #2', infoFact: 'Body part count #2!' },
        { type: 'hand', label: 'Hand #3', infoFact: 'Body part count #3!' },
      ],
      slots: [
        { label: 'Wellness Jar #1', acceptsType: 'eye' },
        { label: 'Wellness Jar #2', acceptsType: 'ear' },
        { label: 'Wellness Jar #3', acceptsType: 'hand' },
      ],
      instructions: [
        'Count 1: Place Eye into Wellness Jar #1!',
        'Count 2: Place Ear into Wellness Jar #2!',
        'Count 3: Place Hand into Wellness Jar #3!',
      ],
    },
    feed: {
      title: '🍎 Nurture Body with Healthy Energy',
      story: 'Give Mimo a red apple and water to keep his body strong and active!',
      objects: [
        { type: 'apple', label: 'Red Apple', infoFact: 'Apples give healthy energy!' },
        { type: 'water', label: 'Clean Water', infoFact: 'Water keeps our body hydrated!' },
      ],
      slots: [
        { label: 'Mimo\'s Body Plate', acceptsType: 'apple' },
        { label: 'Mimo\'s Cup', acceptsType: 'water' },
      ],
      instructions: [
        'Feed Red Apple to Mimo!',
        'Give Clean Water to Mimo!',
      ],
    },
    boss_challenge: {
      title: '👑 Grand Body Doctor Boss Challenge',
      story: 'Doctor Mimo Master Challenge! Assemble the body model, sort face parts, and check organ health.',
      objects: [
        { type: 'eye', label: 'Doctor Eye', infoFact: 'Face vision check!' },
        { type: 'ear', label: 'Doctor Ear', infoFact: 'Hearing check!' },
        { type: 'heart', label: 'Doctor Heart', infoFact: 'Heartbeat check!' },
        { type: 'hand', label: 'Doctor Hand', infoFact: 'Motor skill check!' },
      ],
      slots: [
        { label: 'Doctor Face Station 1', acceptsType: 'eye' },
        { label: 'Doctor Face Station 2', acceptsType: 'ear' },
        { label: 'Doctor Chest Station', acceptsType: 'heart' },
        { label: 'Doctor Hand Station', acceptsType: 'hand' },
      ],
      instructions: [
        'Place Doctor Eye into Station 1!',
        'Place Doctor Ear into Station 2!',
        'Place Doctor Heart into Chest Station!',
        'Place Doctor Hand into Hand Station!',
      ],
    },
  },

  internal_organs: {
    environment: 'nursery_wonderland',
    assemble: {
      title: '🫀 Assemble Doctor Organ Model',
      story: 'Doctor Mimo Adventure! Place Heart, Lungs, and Brain into Doctor Mimo\'s chest model.',
      objects: [
        { type: 'heart', label: 'Pumping Heart', infoFact: 'The heart pumps oxygenated blood!' },
        { type: 'eye', label: 'Seeing Eye', infoFact: 'Eyes send visual cues to the brain!' },
        { type: 'ear', label: 'Hearing Ear', infoFact: 'Ears send sound signals to the brain!' },
      ],
      slots: [
        { label: 'Chest Heart Cavity', acceptsType: 'heart' },
        { label: 'Head Eye Slot', acceptsType: 'eye' },
        { label: 'Head Ear Slot', acceptsType: 'ear' },
      ],
      instructions: [
        'Assemble Heart into Chest Cavity!',
        'Assemble Eye into Face Slot!',
        'Assemble Ear into Head Slot!',
      ],
    },
    sort: {
      title: '🗂️ Sort Chest Organs vs Head Organs',
      story: 'Sort organs by location! Heart belongs in Chest Tray, Eye and Ear belong in Head Tray.',
      objects: [
        { type: 'heart', label: 'Pumping Heart', infoFact: 'Heart stays in the chest.' },
        { type: 'eye', label: 'Seeing Eye', infoFact: 'Eyes stay on the head.' },
        { type: 'ear', label: 'Hearing Ear', infoFact: 'Ears stay on the head.' },
      ],
      slots: [
        { label: 'Chest Organ Tray', acceptsType: 'heart' },
        { label: 'Head Sense Tray 1', acceptsType: 'eye' },
        { label: 'Head Sense Tray 2', acceptsType: 'ear' },
      ],
      instructions: [
        'Sort Heart to Chest Organ Tray!',
        'Sort Eye to Head Sense Tray 1!',
        'Sort Ear to Head Sense Tray 2!',
      ],
    },
    count: {
      title: '🔢 Count 1 to 5 Organ Cards',
      story: 'Count internal organs 1, 2, 3 into the Doctor\'s Medical Box!',
      objects: [
        { type: 'heart', label: 'Heart #1', infoFact: 'Organ count #1' },
        { type: 'eye', label: 'Eye #2', infoFact: 'Organ count #2' },
        { type: 'ear', label: 'Ear #3', infoFact: 'Organ count #3' },
      ],
      slots: [
        { label: 'Medical Box #1', acceptsType: 'heart' },
        { label: 'Medical Box #2', acceptsType: 'eye' },
        { label: 'Medical Box #3', acceptsType: 'ear' },
      ],
      instructions: [
        'Count 1: Place Heart into Medical Box #1!',
        'Count 2: Place Eye into Medical Box #2!',
        'Count 3: Place Ear into Medical Box #3!',
      ],
    },
    feed: {
      title: '🍎 Give Healthy Energy to Organs',
      story: 'Feed water and apples to keep Mimo\'s heart and organs running strong!',
      objects: [
        { type: 'water', label: 'Clean Water', infoFact: 'Water flushes out toxins!' },
        { type: 'apple', label: 'Red Apple', infoFact: 'Apples nourish organ cells!' },
      ],
      slots: [
        { label: 'Hydration Tank', acceptsType: 'water' },
        { label: 'Nutrient Tray', acceptsType: 'apple' },
      ],
      instructions: [
        'Give Clean Water to Hydration Tank!',
        'Give Red Apple to Nutrient Tray!',
      ],
    },
    boss_challenge: {
      title: '👑 Grand Doctor Organ Inspection Boss',
      story: 'Master Medical Boss! Inspect heart rhythm, sort organ cards, and complete the organ assembly.',
      objects: [
        { type: 'heart', label: 'Master Heart', infoFact: 'Pumping 70 bpm!' },
        { type: 'eye', label: 'Master Eye', infoFact: '20/20 vision!' },
        { type: 'ear', label: 'Master Ear', infoFact: 'Clear hearing!' },
        { type: 'smile', label: 'Master Smile', infoFact: 'Healthy patient!' },
      ],
      slots: [
        { label: 'Doctor Station 1', acceptsType: 'heart' },
        { label: 'Doctor Station 2', acceptsType: 'eye' },
        { label: 'Doctor Station 3', acceptsType: 'ear' },
        { label: 'Doctor Station 4', acceptsType: 'smile' },
      ],
      instructions: [
        'Inspect Heart at Station 1!',
        'Inspect Eye at Station 2!',
        'Inspect Ear at Station 3!',
        'Inspect Smile at Station 4!',
      ],
    },
  },

  five_senses: {
    environment: 'fruit_garden',
    assemble: {
      title: '🧩 Assemble Five Senses Machine',
      story: 'Magic Sense Machine! Connect Eye (Seeing), Ear (Hearing), and Flower (Smelling).',
      objects: [
        { type: 'eye', label: 'Eye (Sight)', infoFact: 'Seeing colors and shapes!' },
        { type: 'ear', label: 'Ear (Sound)', infoFact: 'Hearing music and birds!' },
        { type: 'flower', label: 'Flower (Smell)', infoFact: 'Smelling sweet floral perfume!' },
        { type: 'apple', label: 'Apple (Taste)', infoFact: 'Tasting crisp delicious apples!' },
      ],
      slots: [
        { label: 'Sight Receiver Slot', acceptsType: 'eye' },
        { label: 'Sound Receiver Slot', acceptsType: 'ear' },
        { label: 'Smell Receiver Slot', acceptsType: 'flower' },
        { label: 'Taste Receiver Slot', acceptsType: 'apple' },
      ],
      instructions: [
        'Connect Eye to Sight Receiver!',
        'Connect Ear to Sound Receiver!',
        'Connect Flower to Smell Receiver!',
        'Connect Apple to Taste Receiver!',
      ],
    },
    sort: {
      title: '🗂️ Sort Sight vs Sound vs Smell Items',
      story: 'Sort items by sense! Put Eye into Sight Zone, Ear into Sound Zone, Flower into Smell Zone.',
      objects: [
        { type: 'eye', label: 'Seeing Eye', infoFact: 'Sight sense!' },
        { type: 'ear', label: 'Listening Ear', infoFact: 'Sound sense!' },
        { type: 'flower', label: 'Pretty Flower', infoFact: 'Smell sense!' },
      ],
      slots: [
        { label: 'Sight Zone', acceptsType: 'eye' },
        { label: 'Sound Zone', acceptsType: 'ear' },
        { label: 'Smell Zone', acceptsType: 'flower' },
      ],
      instructions: [
        'Sort Seeing Eye into Sight Zone!',
        'Sort Listening Ear into Sound Zone!',
        'Sort Pretty Flower into Smell Zone!',
      ],
    },
    count: {
      title: '🔢 Count 1 to 5 Senses Icons',
      story: 'Count 5 sensory discovery items into Mimo\'s Senses Basket!',
      objects: [
        { type: 'eye', label: 'Eye #1', infoFact: 'Sense #1' },
        { type: 'ear', label: 'Ear #2', infoFact: 'Sense #2' },
        { type: 'flower', label: 'Flower #3', infoFact: 'Sense #3' },
      ],
      slots: [
        { label: 'Senses Basket #1', acceptsType: 'eye' },
        { label: 'Senses Basket #2', acceptsType: 'ear' },
        { label: 'Senses Basket #3', acceptsType: 'flower' },
      ],
      instructions: [
        'Count 1: Place Eye into Senses Basket #1!',
        'Count 2: Place Ear into Senses Basket #2!',
        'Count 3: Place Flower into Senses Basket #3!',
      ],
    },
    feed: {
      title: '🍎 Sensory Feast with Mimo',
      story: 'Use taste and smell! Feed Mimo fresh apples to taste and flowers to smell.',
      objects: [
        { type: 'apple', label: 'Tasty Apple', infoFact: 'Taste sense!' },
        { type: 'flower', label: 'Fragrant Flower', infoFact: 'Smell sense!' },
      ],
      slots: [
        { label: 'Mimo\'s Tasting Plate', acceptsType: 'apple' },
        { label: 'Mimo\'s Smelling Vase', acceptsType: 'flower' },
      ],
      instructions: [
        'Give Tasty Apple to Tasting Plate!',
        'Give Fragrant Flower to Smelling Vase!',
      ],
    },
    boss_challenge: {
      title: '👑 Grand Five Senses Master Boss',
      story: 'Master Senses Challenge! Match all 5 senses: Eye to Sight, Ear to Sound, Flower to Smell, Apple to Taste.',
      objects: [
        { type: 'eye', label: 'Master Eye', infoFact: 'Sight sense' },
        { type: 'ear', label: 'Master Ear', infoFact: 'Hearing sense' },
        { type: 'flower', label: 'Master Flower', infoFact: 'Smell sense' },
        { type: 'apple', label: 'Master Apple', infoFact: 'Taste sense' },
      ],
      slots: [
        { label: 'Sight Hub', acceptsType: 'eye' },
        { label: 'Sound Hub', acceptsType: 'ear' },
        { label: 'Smell Hub', acceptsType: 'flower' },
        { label: 'Taste Hub', acceptsType: 'apple' },
      ],
      instructions: [
        'Match Master Eye to Sight Hub!',
        'Match Master Ear to Sound Hub!',
        'Match Master Flower to Smell Hub!',
        'Match Master Apple to Taste Hub!',
      ],
    },
  },

  personal_hygiene: {
    environment: 'daily_village',
    assemble: {
      title: '🧼 Assemble Clean Wash Station',
      story: 'Clean Up Time! Place Soap, Water Drop, and T-Shirt at Mimo\'s morning wash sink.',
      objects: [
        { type: 'soap', label: 'Bubbly Soap Bar', infoFact: 'Soap washes away germs!' },
        { type: 'rain_drop', label: 'Clean Water Drop', infoFact: 'Rinse hands with clean water for 20 seconds!' },
        { type: 'shirt', label: 'Fresh Clean Shirt', infoFact: 'Put on clean clothes after washing!' },
      ],
      slots: [
        { label: 'Soap Dish Slot', acceptsType: 'soap' },
        { label: 'Water Sink Faucet', acceptsType: 'rain_drop' },
        { label: 'Clothes Rack', acceptsType: 'shirt' },
      ],
      instructions: [
        'Place Bubbly Soap Bar on Soap Dish Slot!',
        'Place Clean Water Drop in Water Sink Faucet!',
        'Place Fresh Clean Shirt on Clothes Rack!',
      ],
    },
    sort: {
      title: '🗂️ Sort Handwashing vs Clothes Tools',
      story: 'Sort cleanliness tools! Soap and Water go to Wash Basin, Clothes go to Wardrobe.',
      objects: [
        { type: 'soap', label: 'Bubbly Soap', infoFact: 'Soap cleans hands.' },
        { type: 'rain_drop', label: 'Water Drop', infoFact: 'Water rinses soap.' },
        { type: 'shirt', label: 'Clean Shirt', infoFact: 'Shirt is for dressing.' },
      ],
      slots: [
        { label: 'Wash Basin Bin 1', acceptsType: 'soap' },
        { label: 'Wash Basin Bin 2', acceptsType: 'rain_drop' },
        { label: 'Wardrobe Rack', acceptsType: 'shirt' },
      ],
      instructions: [
        'Sort Bubbly Soap to Wash Basin Bin 1!',
        'Sort Water Drop to Wash Basin Bin 2!',
        'Sort Clean Shirt to Wardrobe Rack!',
      ],
    },
    count: {
      title: '🔢 Count 1 to 5 Soap Bubbles',
      story: 'Count 5 bubbly soap bubbles while washing hands!',
      objects: [
        { type: 'soap', label: 'Bubble #1', infoFact: 'Scrub scrub #1!' },
        { type: 'rain_drop', label: 'Drop #2', infoFact: 'Rinse rinse #2!' },
        { type: 'soap', label: 'Bubble #3', infoFact: 'Scrub scrub #3!' },
      ],
      slots: [
        { label: 'Bubble Jar #1', acceptsType: 'soap' },
        { label: 'Bubble Jar #2', acceptsType: 'rain_drop' },
        { label: 'Bubble Jar #3', acceptsType: 'soap' },
      ],
      instructions: [
        'Count 1: Place Bubble #1 into Jar #1!',
        'Count 2: Place Drop #2 into Jar #2!',
        'Count 3: Place Bubble #3 into Jar #3!',
      ],
    },
    feed: {
      title: '🪥 Wash Hands & Clean Up Mimo',
      story: 'Help Mimo Bear scrub hands with soap and rinse with water before eating lunch!',
      objects: [
        { type: 'soap', label: 'Bubbly Soap', infoFact: 'Apply soap!' },
        { type: 'rain_drop', label: 'Water Rinse', infoFact: 'Rinse with water!' },
      ],
      slots: [
        { label: 'Mimo\'s Soapy Hands', acceptsType: 'soap' },
        { label: 'Mimo\'s Water Basin', acceptsType: 'rain_drop' },
      ],
      instructions: [
        'Apply Bubbly Soap to Mimo\'s Hands!',
        'Rinse Mimo\'s hands with Water Basin!',
      ],
    },
    boss_challenge: {
      title: '👑 Grand Clean Up Hero Boss',
      story: 'Clean Up Hero Challenge! Lather soap, rinse water, put on clean clothes, and smile clean!',
      objects: [
        { type: 'soap', label: 'Hero Soap', infoFact: 'Germ fighter!' },
        { type: 'rain_drop', label: 'Hero Water', infoFact: 'Rinse clean!' },
        { type: 'shirt', label: 'Hero Clothes', infoFact: 'Dressed clean!' },
        { type: 'smile', label: 'Hero Smile', infoFact: 'Sparkling clean!' },
      ],
      slots: [
        { label: 'Clean Step 1 (Soap)', acceptsType: 'soap' },
        { label: 'Clean Step 2 (Water)', acceptsType: 'rain_drop' },
        { label: 'Clean Step 3 (Shirt)', acceptsType: 'shirt' },
        { label: 'Clean Step 4 (Smile)', acceptsType: 'smile' },
      ],
      instructions: [
        'Complete Step 1: Soap lather!',
        'Complete Step 2: Water rinse!',
        'Complete Step 3: Fresh shirt!',
        'Complete Step 4: Clean smile!',
      ],
    },
  },

  // --- FOOD & NUTRITION ---
  fruits: {
    environment: 'fruit_garden',
    assemble: {
      title: '🧩 Assemble Fruit Salad',
      story: 'Help Mimo Bear chop fresh apples, bananas, and oranges into the salad bowl!',
      objects: [
        { type: 'apple', label: 'Crisp Red Apple', infoFact: 'Apples are full of healthy vitamins!' },
        { type: 'banana', label: 'Sweet Yellow Banana', infoFact: 'Bananas give energy for running!' },
        { type: 'orange', label: 'Juicy Orange', infoFact: 'Oranges are packed with Vitamin C!' },
      ],
      slots: [
        { label: 'Salad Bowl (Apples)', acceptsType: 'apple' },
        { label: 'Salad Bowl (Bananas)', acceptsType: 'banana' },
        { label: 'Salad Bowl (Oranges)', acceptsType: 'orange' },
      ],
      instructions: [
        'Drop Red Apple into salad bowl!',
        'Drop Yellow Banana into salad bowl!',
        'Drop Orange into salad bowl!',
      ],
    },
    sort: {
      title: '🗂️ Sort Apples vs Bananas',
      story: 'Sort fresh fruits! Put Red Apples into Apple Basket, Bananas into Banana Basket.',
      objects: [
        { type: 'apple', label: 'Red Apple', infoFact: 'Red apples go to Apple Basket.' },
        { type: 'banana', label: 'Yellow Banana', infoFact: 'Yellow bananas go to Banana Basket.' },
        { type: 'orange', label: 'Juicy Orange', infoFact: 'Oranges go to Citrus Tray.' },
      ],
      slots: [
        { label: 'Apple Basket', acceptsType: 'apple' },
        { label: 'Banana Basket', acceptsType: 'banana' },
        { label: 'Citrus Tray', acceptsType: 'orange' },
      ],
      instructions: [
        'Sort Red Apple into Apple Basket!',
        'Sort Yellow Banana into Banana Basket!',
        'Sort Orange into Citrus Tray!',
      ],
    },
    count: {
      title: '🔢 Count 1 to 5 Fresh Fruits',
      story: 'Harvest time! Count fresh fruits 1, 2, 3 into Barnaby Bunny\'s harvest jar.',
      objects: [
        { type: 'apple', label: 'Apple #1', infoFact: 'Fruit count #1' },
        { type: 'banana', label: 'Banana #2', infoFact: 'Fruit count #2' },
        { type: 'orange', label: 'Orange #3', infoFact: 'Fruit count #3' },
      ],
      slots: [
        { label: 'Harvest Jar #1', acceptsType: 'apple' },
        { label: 'Harvest Jar #2', acceptsType: 'banana' },
        { label: 'Harvest Jar #3', acceptsType: 'orange' },
      ],
      instructions: [
        'Count 1: Place Apple into Harvest Jar #1!',
        'Count 2: Place Banana into Harvest Jar #2!',
        'Count 3: Place Orange into Harvest Jar #3!',
      ],
    },
    feed: {
      title: '🍎 Feed Juicy Fruits to Mimo',
      story: 'Mimo Bear is hungry after playing outside! Feed Mimo delicious apples, bananas, and oranges.',
      objects: [
        { type: 'apple', label: 'Juicy Red Apple', infoFact: 'Mimo loves crisp apples!' },
        { type: 'banana', label: 'Ripe Yellow Banana', infoFact: 'Mimo loves sweet bananas!' },
      ],
      slots: [
        { label: 'Mimo\'s Fruit Bowl', acceptsType: 'apple' },
        { label: 'Mimo\'s Snack Plate', acceptsType: 'banana' },
      ],
      instructions: [
        'Feed Red Apple to hungry Mimo!',
        'Feed Banana to Mimo!',
      ],
    },
    boss_challenge: {
      title: '👑 Grand Fruit Master Chef Challenge',
      story: 'Master Fruit Challenge! Prepare the ultimate fruit salad feast, sort fruit baskets, and feed all friends!',
      objects: [
        { type: 'apple', label: 'Master Apple', infoFact: 'Crisp red apple' },
        { type: 'banana', label: 'Master Banana', infoFact: 'Sweet yellow banana' },
        { type: 'orange', label: 'Master Orange', infoFact: 'Juicy orange' },
        { type: 'strawberry', label: 'Master Strawberry', infoFact: 'Sweet strawberry' },
      ],
      slots: [
        { label: 'Feast Plate 1', acceptsType: 'apple' },
        { label: 'Feast Plate 2', acceptsType: 'banana' },
        { label: 'Feast Plate 3', acceptsType: 'orange' },
        { label: 'Feast Plate 4', acceptsType: 'strawberry' },
      ],
      instructions: [
        'Place Master Apple on Feast Plate 1!',
        'Place Master Banana on Feast Plate 2!',
        'Place Master Orange on Feast Plate 3!',
        'Place Master Strawberry on Feast Plate 4!',
      ],
    },
  },

  vegetables: {
    environment: 'playful_farm',
    assemble: {
      title: '🧩 Assemble Veggie Soup Pot',
      story: 'Farmer Ben needs help gathering carrots, leaves, and mixing bowl for vegetable soup!',
      objects: [
        { type: 'carrot', label: 'Crunchy Orange Carrot', infoFact: 'Carrots are great for eyesight!' },
        { type: 'leaf', label: 'Green Leaf Lettuce', infoFact: 'Green leaves have iron and fiber!' },
        { type: 'bowl', label: 'Soup Bowl', infoFact: 'Mixing bowl holds all garden veggies!' },
      ],
      slots: [
        { label: 'Soup Pot (Carrots)', acceptsType: 'carrot' },
        { label: 'Soup Pot (Leaves)', acceptsType: 'leaf' },
        { label: 'Soup Pot (Bowl)', acceptsType: 'bowl' },
      ],
      instructions: [
        'Assemble Carrot into Soup Pot!',
        'Assemble Green Leaf into Soup Pot!',
        'Assemble Soup Bowl onto Counter!',
      ],
    },
    sort: {
      title: '🗂️ Sort Orange Carrots vs Green Leaves',
      story: 'Sort fresh garden harvest! Carrots go to Orange Bin, Green Leaves go to Greens Basket.',
      objects: [
        { type: 'carrot', label: 'Orange Carrot', infoFact: 'Carrots belong in Orange Bin.' },
        { type: 'leaf', label: 'Green Leaf', infoFact: 'Leaves belong in Greens Basket.' },
        { type: 'bowl', label: 'Veggie Bowl', infoFact: 'Bowl belongs in Kitchen Rack.' },
      ],
      slots: [
        { label: 'Orange Carrot Bin', acceptsType: 'carrot' },
        { label: 'Greens Basket', acceptsType: 'leaf' },
        { label: 'Kitchen Rack', acceptsType: 'bowl' },
      ],
      instructions: [
        'Sort Orange Carrot into Carrot Bin!',
        'Sort Green Leaf into Greens Basket!',
        'Sort Veggie Bowl into Kitchen Rack!',
      ],
    },
    count: {
      title: '🔢 Count 1 to 5 Crunchy Carrots',
      story: 'Count 1, 2, 3 crunchy carrots from Farmer Ben\'s vegetable garden!',
      objects: [
        { type: 'carrot', label: 'Carrot #1', infoFact: 'Veggie count #1' },
        { type: 'carrot', label: 'Carrot #2', infoFact: 'Veggie count #2' },
        { type: 'leaf', label: 'Leaf #3', infoFact: 'Veggie count #3' },
      ],
      slots: [
        { label: 'Farmer Box #1', acceptsType: 'carrot' },
        { label: 'Farmer Box #2', acceptsType: 'carrot' },
        { label: 'Farmer Box #3', acceptsType: 'leaf' },
      ],
      instructions: [
        'Count 1: Place Carrot #1 into Box #1!',
        'Count 2: Place Carrot #2 into Box #2!',
        'Count 3: Place Leaf #3 into Box #3!',
      ],
    },
    feed: {
      title: '🥕 Feed Crunchy Carrots to Barnaby Bunny',
      story: 'Barnaby Bunny loves fresh crunchy carrots! Feed Barnaby carrots and leafy greens.',
      objects: [
        { type: 'carrot', label: 'Crunchy Carrot', infoFact: 'Barnaby\'s favorite snack!' },
        { type: 'leaf', label: 'Fresh Leaf', infoFact: 'Fresh greens for bunny!' },
      ],
      slots: [
        { label: 'Barnaby\'s Dish', acceptsType: 'carrot' },
        { label: 'Barnaby\'s Basket', acceptsType: 'leaf' },
      ],
      instructions: [
        'Feed Crunchy Carrot to Barnaby Bunny!',
        'Feed Fresh Leaf to Barnaby Bunny!',
      ],
    },
    boss_challenge: {
      title: '👑 Grand Farmers\' Market Boss Challenge',
      story: 'Farmers Market Master! Harvest carrots, sort leafy greens, cook soup, and feed Barnaby Bunny!',
      objects: [
        { type: 'carrot', label: 'Harvest Carrot', infoFact: 'Freshly pulled carrot' },
        { type: 'leaf', label: 'Harvest Leaf', infoFact: 'Garden lettuce' },
        { type: 'bowl', label: 'Harvest Bowl', infoFact: 'Soup cauldron' },
        { type: 'apple', label: 'Farm Apple', infoFact: 'Sweet orchard apple' },
      ],
      slots: [
        { label: 'Market Stall 1', acceptsType: 'carrot' },
        { label: 'Market Stall 2', acceptsType: 'leaf' },
        { label: 'Market Stall 3', acceptsType: 'bowl' },
        { label: 'Market Stall 4', acceptsType: 'apple' },
      ],
      instructions: [
        'Place Harvest Carrot at Stall 1!',
        'Place Harvest Leaf at Stall 2!',
        'Place Harvest Bowl at Stall 3!',
        'Place Farm Apple at Stall 4!',
      ],
    },
  },

  // --- NUMBERS & MATH ---
  counting: {
    environment: 'playful_farm',
    assemble: {
      title: '🧩 Assemble Number Blocks 1 to 5',
      story: 'Count along! Place Number 1, Number 2, and Number 3 blocks into sequential slots.',
      objects: [
        { type: 'number_1', label: 'Number 1 Block', infoFact: 'Number 1 is the first counting number!' },
        { type: 'number_2', label: 'Number 2 Block', infoFact: 'Number 2 comes after number 1!' },
        { type: 'number_3', label: 'Number 3 Block', infoFact: 'Number 3 comes after number 2!' },
      ],
      slots: [
        { label: 'Number Slot 1', acceptsType: 'number_1' },
        { label: 'Number Slot 2', acceptsType: 'number_2' },
        { label: 'Number Slot 3', acceptsType: 'number_3' },
      ],
      instructions: [
        'Assemble Number 1 Block into Slot 1!',
        'Assemble Number 2 Block into Slot 2!',
        'Assemble Number 3 Block into Slot 3!',
      ],
    },
    sort: {
      title: '🗂️ Sort Low Numbers vs High Numbers',
      story: 'Sort number blocks! Put Number 1 and 2 in Low Box, Number 3 in High Box.',
      objects: [
        { type: 'number_1', label: 'Number 1', infoFact: 'Low number' },
        { type: 'number_2', label: 'Number 2', infoFact: 'Low number' },
        { type: 'number_3', label: 'Number 3', infoFact: 'High number' },
      ],
      slots: [
        { label: 'Low Number Box 1', acceptsType: 'number_1' },
        { label: 'Low Number Box 2', acceptsType: 'number_2' },
        { label: 'High Number Box', acceptsType: 'number_3' },
      ],
      instructions: [
        'Sort Number 1 into Low Box 1!',
        'Sort Number 2 into Low Box 2!',
        'Sort Number 3 into High Box!',
      ],
    },
    count: {
      title: '🔢 Count 1 to 5 Shiny Red Apples',
      story: 'Hungry Monster wants 5 apples! Count and feed apples 1, 2, 3 to Monster.',
      objects: [
        { type: 'apple', label: 'Apple #1', infoFact: 'Count #1!' },
        { type: 'apple', label: 'Apple #2', infoFact: 'Count #2!' },
        { type: 'apple', label: 'Apple #3', infoFact: 'Count #3!' },
      ],
      slots: [
        { label: 'Monster Bowl #1', acceptsType: 'apple' },
        { label: 'Monster Bowl #2', acceptsType: 'apple' },
        { label: 'Monster Bowl #3', acceptsType: 'apple' },
      ],
      instructions: [
        'Count 1: Place Apple #1 into Monster Bowl #1!',
        'Count 2: Place Apple #2 into Monster Bowl #2!',
        'Count 3: Place Apple #3 into Monster Bowl #3!',
      ],
    },
    feed: {
      title: '🍎 Feed 5 Apples to Number Monster',
      story: 'Feed Number Monster star blocks and red apples according to the magic counter!',
      objects: [
        { type: 'number_1', label: 'Number 1 Block', infoFact: 'Feed item #1' },
        { type: 'apple', label: 'Red Apple', infoFact: 'Feed item #2' },
      ],
      slots: [
        { label: 'Monster Mouth (Number 1)', acceptsType: 'number_1' },
        { label: 'Monster Mouth (Apple)', acceptsType: 'apple' },
      ],
      instructions: [
        'Feed Number 1 Block to Monster Mouth!',
        'Feed Red Apple to Monster Mouth!',
      ],
    },
    boss_challenge: {
      title: '👑 Grand Math Counting Wizard Boss',
      story: 'Math Wizard Challenge! Count numbers 1 to 5, match number blocks, and unlock the magic treasure!',
      objects: [
        { type: 'number_1', label: 'Wizard Number 1', infoFact: 'First key' },
        { type: 'number_2', label: 'Wizard Number 2', infoFact: 'Second key' },
        { type: 'number_3', label: 'Wizard Number 3', infoFact: 'Third key' },
        { type: 'star', label: 'Wizard Gold Star', infoFact: 'Final reward' },
      ],
      slots: [
        { label: 'Wizard Gate 1', acceptsType: 'number_1' },
        { label: 'Wizard Gate 2', acceptsType: 'number_2' },
        { label: 'Wizard Gate 3', acceptsType: 'number_3' },
        { label: 'Wizard Star Lock', acceptsType: 'star' },
      ],
      instructions: [
        'Unlock Gate 1 with Number 1!',
        'Unlock Gate 2 with Number 2!',
        'Unlock Gate 3 with Number 3!',
        'Place Gold Star on Star Lock!',
      ],
    },
  },

  shapes: {
    environment: 'nursery_wonderland',
    assemble: {
      title: '🧩 Assemble Shape House',
      story: 'Help Barnaby Bunny build a house with Square base, Triangle roof, and Circle window!',
      objects: [
        { type: 'square', label: 'Green Square Base', infoFact: 'Squares have 4 equal straight sides!' },
        { type: 'triangle', label: 'Yellow Triangle Roof', infoFact: 'Triangles have 3 pointed corners!' },
        { type: 'circle', label: 'Blue Circle Window', infoFact: 'Circles are perfectly round!' },
        { type: 'star', label: 'Gold Star Chimney', infoFact: 'Stars have 5 pointed tips!' },
      ],
      slots: [
        { label: 'House Base Outline', acceptsType: 'square' },
        { label: 'Roof Triangle Outline', acceptsType: 'triangle' },
        { label: 'Window Circle Outline', acceptsType: 'circle' },
        { label: 'Top Star Outline', acceptsType: 'star' },
      ],
      instructions: [
        'Assemble Square into House Base Outline!',
        'Assemble Triangle into Roof Outline!',
        'Assemble Circle into Window Outline!',
        'Assemble Star into Top Star Outline!',
      ],
    },
    sort: {
      title: '🗂️ Sort Round Shapes vs Corner Shapes',
      story: 'Sort geometric shapes! Put Circle in Round Bin, Square and Triangle in Corner Bin.',
      objects: [
        { type: 'circle', label: 'Blue Circle', infoFact: 'Round shape with zero corners.' },
        { type: 'square', label: 'Green Square', infoFact: '4 corners shape.' },
        { type: 'triangle', label: 'Yellow Triangle', infoFact: '3 corners shape.' },
      ],
      slots: [
        { label: 'Round Bin', acceptsType: 'circle' },
        { label: 'Corner Bin 1', acceptsType: 'square' },
        { label: 'Corner Bin 2', acceptsType: 'triangle' },
      ],
      instructions: [
        'Sort Circle into Round Bin!',
        'Sort Square into Corner Bin 1!',
        'Sort Triangle into Corner Bin 2!',
      ],
    },
    count: {
      title: '🔢 Count 1 to 5 Magic Shapes',
      story: 'Count 5 colorful geometric shapes into the shape sorter box!',
      objects: [
        { type: 'circle', label: 'Circle #1', infoFact: 'Shape #1' },
        { type: 'square', label: 'Square #2', infoFact: 'Shape #2' },
        { type: 'triangle', label: 'Triangle #3', infoFact: 'Shape #3' },
      ],
      slots: [
        { label: 'Shape Sorter #1', acceptsType: 'circle' },
        { label: 'Shape Sorter #2', acceptsType: 'square' },
        { label: 'Shape Sorter #3', acceptsType: 'triangle' },
      ],
      instructions: [
        'Count 1: Place Circle into Sorter #1!',
        'Count 2: Place Square into Sorter #2!',
        'Count 3: Place Triangle into Sorter #3!',
      ],
    },
    feed: {
      title: '⭐ Feed Shape Blocks to Shape Monster',
      story: 'Feed Circle, Square, and Triangle blocks into the hungry Shape Monster mouth!',
      objects: [
        { type: 'circle', label: 'Blue Circle', infoFact: 'Feed round circle!' },
        { type: 'square', label: 'Green Square', infoFact: 'Feed square block!' },
      ],
      slots: [
        { label: 'Shape Monster (Circle)', acceptsType: 'circle' },
        { label: 'Shape Monster (Square)', acceptsType: 'square' },
      ],
      instructions: [
        'Feed Blue Circle to Shape Monster!',
        'Feed Green Square to Shape Monster!',
      ],
    },
    boss_challenge: {
      title: '👑 Grand Shape Architect Boss Challenge',
      story: 'Shape Architect Master! Build the shape castle, sort round vs pointed shapes, and collect gold stars.',
      objects: [
        { type: 'square', label: 'Castle Square', infoFact: 'Castle wall' },
        { type: 'triangle', label: 'Castle Triangle', infoFact: 'Castle roof' },
        { type: 'circle', label: 'Castle Circle', infoFact: 'Castle window' },
        { type: 'star', label: 'Castle Star', infoFact: 'Castle flag' },
      ],
      slots: [
        { label: 'Castle Slot 1', acceptsType: 'square' },
        { label: 'Castle Slot 2', acceptsType: 'triangle' },
        { label: 'Castle Slot 3', acceptsType: 'circle' },
        { label: 'Castle Slot 4', acceptsType: 'star' },
      ],
      instructions: [
        'Assemble Castle Wall Square!',
        'Assemble Castle Roof Triangle!',
        'Assemble Castle Window Circle!',
        'Assemble Castle Flag Star!',
      ],
    },
  },

  // --- NATURE & ANIMALS ---
  animals: {
    environment: 'playful_farm',
    assemble: {
      title: '🦁 Assemble Farm & Jungle Homes',
      story: 'Help lost animals! Place Puppy in Barn, Duck in Pond, and Tree in Forest.',
      objects: [
        { type: 'puppy', label: 'Cute Puppy', infoFact: 'Dogs live in houses and farms!' },
        { type: 'duck', label: 'Yellow Duckling', infoFact: 'Ducks swim in farm ponds!' },
        { type: 'tree', label: 'Jungle Tree', infoFact: 'Trees provide shade for wild animals!' },
      ],
      slots: [
        { label: 'Farm Barn Slot', acceptsType: 'puppy' },
        { label: 'Pond Water Slot', acceptsType: 'duck' },
        { label: 'Forest Tree Slot', acceptsType: 'tree' },
      ],
      instructions: [
        'Place Cute Puppy into Farm Barn Slot!',
        'Place Yellow Duckling into Pond Water Slot!',
        'Place Jungle Tree into Forest Tree Slot!',
      ],
    },
    sort: {
      title: '🗂️ Sort Farm Animals vs Wild Animals',
      story: 'Sort animals! Puppies and Ducks belong in Farm Yard, Trees and Flowers in Nature Reserve.',
      objects: [
        { type: 'puppy', label: 'Cute Puppy', infoFact: 'Farm animal' },
        { type: 'duck', label: 'Yellow Duck', infoFact: 'Farm bird' },
        { type: 'tree', label: 'Wild Tree', infoFact: 'Forest nature' },
      ],
      slots: [
        { label: 'Farm Yard Bin 1', acceptsType: 'puppy' },
        { label: 'Farm Yard Bin 2', acceptsType: 'duck' },
        { label: 'Nature Reserve Bin', acceptsType: 'tree' },
      ],
      instructions: [
        'Sort Puppy to Farm Yard Bin 1!',
        'Sort Duck to Farm Yard Bin 2!',
        'Sort Tree to Nature Reserve Bin!',
      ],
    },
    count: {
      title: '🔢 Count 1 to 5 Farm Animals',
      story: 'Count 5 friendly animals visiting the farmyard 1, 2, 3!',
      objects: [
        { type: 'puppy', label: 'Puppy #1', infoFact: 'Animal #1' },
        { type: 'duck', label: 'Duck #2', infoFact: 'Animal #2' },
        { type: 'cat', label: 'Kitten #3', infoFact: 'Animal #3' },
      ],
      slots: [
        { label: 'Farm Shelter #1', acceptsType: 'puppy' },
        { label: 'Farm Shelter #2', acceptsType: 'duck' },
        { label: 'Farm Shelter #3', acceptsType: 'cat' },
      ],
      instructions: [
        'Count 1: Place Puppy into Shelter #1!',
        'Count 2: Place Duck into Shelter #2!',
        'Count 3: Place Kitten into Shelter #3!',
      ],
    },
    feed: {
      title: '🍎 Feed Farm Friends with Mimo',
      story: 'Animals are hungry! Feed crunchy carrots to Barnaby Bunny and yellow bananas to friends.',
      objects: [
        { type: 'carrot', label: 'Crunchy Carrot', infoFact: 'Bunny food!' },
        { type: 'banana', label: 'Sweet Banana', infoFact: 'Monkey food!' },
      ],
      slots: [
        { label: 'Bunny Trough', acceptsType: 'carrot' },
        { label: 'Monkey Dish', acceptsType: 'banana' },
      ],
      instructions: [
        'Feed Carrot to Bunny Trough!',
        'Feed Banana to Monkey Dish!',
      ],
    },
    boss_challenge: {
      title: '👑 Grand Safari Ranger Boss Challenge',
      story: 'Safari Ranger Master! Guide animals to natural habitats, sort farm vs wild creatures, and feed them all.',
      objects: [
        { type: 'puppy', label: 'Ranger Puppy', infoFact: 'Farm dog' },
        { type: 'duck', label: 'Ranger Duck', infoFact: 'Pond duckling' },
        { type: 'cat', label: 'Ranger Cat', infoFact: 'Meadow kitten' },
        { type: 'tree', label: 'Ranger Tree', infoFact: 'Forest habitat' },
      ],
      slots: [
        { label: 'Ranger Station 1', acceptsType: 'puppy' },
        { label: 'Ranger Station 2', acceptsType: 'duck' },
        { label: 'Ranger Station 3', acceptsType: 'cat' },
        { label: 'Ranger Station 4', acceptsType: 'tree' },
      ],
      instructions: [
        'Guide Puppy to Station 1!',
        'Guide Duck to Station 2!',
        'Guide Cat to Station 3!',
        'Place Tree at Station 4!',
      ],
    },
  },

  // --- TRANSPORT & SAFETY ---
  vehicles: {
    environment: 'toy_workshop',
    assemble: {
      title: '🚗 Assemble Transport Station',
      story: 'Vroom! Build the transport hub by placing Toy Car, Yellow Bus, and Steam Train into position!',
      objects: [
        { type: 'car', label: 'Red Toy Car', infoFact: 'Cars drive along city streets!' },
        { type: 'bus', label: 'Yellow Bus', infoFact: 'Buses take passengers to school and work!' },
        { type: 'train', label: 'Steam Train', infoFact: 'Trains run on long metal tracks!' },
        { type: 'plane', label: 'Toy Airplane', infoFact: 'Airplanes fly through clouds in the sky!' },
      ],
      slots: [
        { label: 'Road Highway Slot', acceptsType: 'car' },
        { label: 'Bus Stop Slot', acceptsType: 'bus' },
        { label: 'Railway Track Slot', acceptsType: 'train' },
        { label: 'Helipad Runway Slot', acceptsType: 'plane' },
      ],
      instructions: [
        'Place Red Toy Car onto Road Highway Slot!',
        'Place Yellow Bus onto Bus Stop Slot!',
        'Place Steam Train onto Railway Track Slot!',
        'Place Toy Airplane onto Helipad Runway Slot!',
      ],
    },
    sort: {
      title: '🗂️ Sort Road vs Air Vehicles',
      story: 'Sort transportation! Cars and Buses go to Highway, Airplanes go to Runway.',
      objects: [
        { type: 'car', label: 'Red Car', infoFact: 'Road vehicle' },
        { type: 'bus', label: 'Yellow Bus', infoFact: 'Road vehicle' },
        { type: 'plane', label: 'Toy Airplane', infoFact: 'Air vehicle' },
      ],
      slots: [
        { label: 'Highway Lane 1', acceptsType: 'car' },
        { label: 'Highway Lane 2', acceptsType: 'bus' },
        { label: 'Airport Runway', acceptsType: 'plane' },
      ],
      instructions: [
        'Sort Red Car to Highway Lane 1!',
        'Sort Yellow Bus to Highway Lane 2!',
        'Sort Toy Airplane to Airport Runway!',
      ],
    },
    count: {
      title: '🔢 Count 1 to 5 Red Toy Cars',
      story: 'Count 1, 2, 3 toy vehicles parking into Mimo\'s garage!',
      objects: [
        { type: 'car', label: 'Car #1', infoFact: 'Vehicle count #1' },
        { type: 'bus', label: 'Bus #2', infoFact: 'Vehicle count #2' },
        { type: 'train', label: 'Train #3', infoFact: 'Vehicle count #3' },
      ],
      slots: [
        { label: 'Garage Bay #1', acceptsType: 'car' },
        { label: 'Garage Bay #2', acceptsType: 'bus' },
        { label: 'Garage Bay #3', acceptsType: 'train' },
      ],
      instructions: [
        'Count 1: Park Car into Garage Bay #1!',
        'Count 2: Park Bus into Garage Bay #2!',
        'Count 3: Park Train into Garage Bay #3!',
      ],
    },
    feed: {
      title: '⛽ Refuel Toy Vehicles at Station',
      story: 'Vehicles need fuel energy! Park Red Car and Yellow Bus at the fuel pump.',
      objects: [
        { type: 'car', label: 'Red Toy Car', infoFact: 'Fueling up car!' },
        { type: 'bus', label: 'Yellow Bus', infoFact: 'Fueling up bus!' },
      ],
      slots: [
        { label: 'Car Fuel Pump', acceptsType: 'car' },
        { label: 'Bus Fuel Pump', acceptsType: 'bus' },
      ],
      instructions: [
        'Park Red Car at Car Fuel Pump!',
        'Park Yellow Bus at Bus Fuel Pump!',
      ],
    },
    boss_challenge: {
      title: '👑 Grand Transport Station Master Boss',
      story: 'Transport Station Master! Sort land, air, and track vehicles, park them safely, and launch the airplane!',
      objects: [
        { type: 'car', label: 'Master Car', infoFact: 'Street vehicle' },
        { type: 'bus', label: 'Master Bus', infoFact: 'Transit vehicle' },
        { type: 'train', label: 'Master Train', infoFact: 'Rail vehicle' },
        { type: 'plane', label: 'Master Plane', infoFact: 'Flight vehicle' },
      ],
      slots: [
        { label: 'Master Station 1 (Road)', acceptsType: 'car' },
        { label: 'Master Station 2 (Bus)', acceptsType: 'bus' },
        { label: 'Master Station 3 (Track)', acceptsType: 'train' },
        { label: 'Master Station 4 (Sky)', acceptsType: 'plane' },
      ],
      instructions: [
        'Park Car at Master Station 1!',
        'Park Bus at Master Station 2!',
        'Park Train at Master Station 3!',
        'Dock Plane at Master Station 4!',
      ],
    },
  },

  // --- SPACE & SCIENCE ---
  solar_system: {
    environment: 'space_playground',
    assemble: {
      title: '🚀 Assemble Planet Orbit',
      story: 'Blast off into space! Help Astronaut Mimo place Glowing Sun, Blue Planet, and Space Rocket into orbit!',
      objects: [
        { type: 'sun', label: 'Glowing Sun', infoFact: 'The Sun is at the center of our solar system!' },
        { type: 'planet', label: 'Blue Planet', infoFact: 'Planets revolve smoothly around the Sun!' },
        { type: 'rocket', label: 'Space Rocket', infoFact: 'Rockets fly super fast into space!' },
        { type: 'star', label: 'Shining Star', infoFact: 'Stars twinkle in distant galaxies!' },
      ],
      slots: [
        { label: 'Center Solar Orbit', acceptsType: 'sun' },
        { label: 'Planet Track Slot', acceptsType: 'planet' },
        { label: 'Rocket Docking Bay', acceptsType: 'rocket' },
        { label: 'Galaxy Sky Slot', acceptsType: 'star' },
      ],
      instructions: [
        'Assemble Glowing Sun into Center Orbit!',
        'Assemble Blue Planet into Planet Track Slot!',
        'Assemble Space Rocket into Docking Bay!',
        'Assemble Shining Star into Galaxy Sky Slot!',
      ],
    },
    sort: {
      title: '🗂️ Sort Planets vs Space Rockets',
      story: 'Sort space items! Planets go to Galaxy Box, Rockets go to Launchpad.',
      objects: [
        { type: 'planet', label: 'Blue Planet', infoFact: 'Planet object' },
        { type: 'rocket', label: 'Space Rocket', infoFact: 'Rocket vehicle' },
        { type: 'star', label: 'Gold Star', infoFact: 'Star object' },
      ],
      slots: [
        { label: 'Galaxy Orbit Box', acceptsType: 'planet' },
        { label: 'Space Launchpad', acceptsType: 'rocket' },
        { label: 'Star Vault', acceptsType: 'star' },
      ],
      instructions: [
        'Sort Blue Planet to Galaxy Orbit Box!',
        'Sort Space Rocket to Space Launchpad!',
        'Sort Gold Star to Star Vault!',
      ],
    },
    count: {
      title: '🔢 Count 1 to 5 Shining Stars',
      story: 'Count 1, 2, 3 shining stars in outer space through Astronaut Mimo\'s telescope!',
      objects: [
        { type: 'star', label: 'Star #1', infoFact: 'Space count #1' },
        { type: 'star', label: 'Star #2', infoFact: 'Space count #2' },
        { type: 'planet', label: 'Planet #3', infoFact: 'Space count #3' },
      ],
      slots: [
        { label: 'Telescope Jar #1', acceptsType: 'star' },
        { label: 'Telescope Jar #2', acceptsType: 'star' },
        { label: 'Telescope Jar #3', acceptsType: 'planet' },
      ],
      instructions: [
        'Count 1: Place Star #1 into Jar #1!',
        'Count 2: Place Star #2 into Jar #2!',
        'Count 3: Place Planet #3 into Jar #3!',
      ],
    },
    feed: {
      title: '⭐ Refuel Space Rocket for Launch',
      story: 'Give star power to fuel the rocket for blast-off through the solar system!',
      objects: [
        { type: 'star', label: 'Star Power', infoFact: 'Star energy fuel!' },
        { type: 'sun', label: 'Sun Energy', infoFact: 'Solar radiation fuel!' },
      ],
      slots: [
        { label: 'Rocket Energy Core', acceptsType: 'star' },
        { label: 'Solar Collector', acceptsType: 'sun' },
      ],
      instructions: [
        'Load Star Power into Rocket Core!',
        'Load Sun Energy into Solar Collector!',
      ],
    },
    boss_challenge: {
      title: '👑 Grand Space Astronaut Boss Challenge',
      story: 'Master Astronaut Boss! Orbit planets around Sun, dock rocket ship, and collect twinkling stars.',
      objects: [
        { type: 'sun', label: 'Master Sun', infoFact: 'Solar core' },
        { type: 'planet', label: 'Master Planet', infoFact: 'Orbiting planet' },
        { type: 'rocket', label: 'Master Rocket', infoFact: 'Space shuttle' },
        { type: 'star', label: 'Master Star', infoFact: 'Galaxy star' },
      ],
      slots: [
        { label: 'Mission Orbit 1 (Sun)', acceptsType: 'sun' },
        { label: 'Mission Orbit 2 (Planet)', acceptsType: 'planet' },
        { label: 'Mission Orbit 3 (Rocket)', acceptsType: 'rocket' },
        { label: 'Mission Orbit 4 (Star)', acceptsType: 'star' },
      ],
      instructions: [
        'Place Sun into Mission Orbit 1!',
        'Place Planet into Mission Orbit 2!',
        'Dock Rocket at Mission Orbit 3!',
        'Place Star into Mission Orbit 4!',
      ],
    },
  },
};

function getTopicSpecForTopic(topic: any, subject: any): TopicMissionSpec {
  if (TOPIC_SPECS[topic.id]) {
    return TOPIC_SPECS[topic.id];
  }

  // Dynamic spec generation based on suggestedObjects and vocabulary
  const suggested = (topic.suggestedObjects && topic.suggestedObjects.length > 0)
    ? topic.suggestedObjects
    : ['star', 'heart', 'smile', 'apple'];

  const objTypes = suggested.map((o: string) => o.toLowerCase().replace(/[^a-z0-9_]/g, ''));
  const vocab = topic.vocabulary || [topic.name];

  const obj1 = { type: objTypes[0] || 'star', label: vocab[0] || `${topic.name} Item 1`, infoFact: `Exploring ${vocab[0] || topic.name}!` };
  const obj2 = { type: objTypes[1] || objTypes[0] || 'heart', label: vocab[1] || `${topic.name} Item 2`, infoFact: `Exploring ${vocab[1] || topic.name}!` };
  const obj3 = { type: objTypes[2] || objTypes[0] || 'smile', label: vocab[2] || `${topic.name} Item 3`, infoFact: `Exploring ${vocab[2] || topic.name}!` };
  const obj4 = { type: objTypes[3] || objTypes[0] || 'sun', label: vocab[3] || `${topic.name} Item 4`, infoFact: `Exploring ${vocab[3] || topic.name}!` };

  return {
    environment: topic.environment || 'nursery_wonderland',
    assemble: {
      title: `🧩 Assemble ${topic.name}`,
      story: topic.storyPrompt || `Help Mimo Bear assemble items for ${topic.name}!`,
      objects: [obj1, obj2, obj3],
      slots: [
        { label: `${obj1.label} Slot`, acceptsType: obj1.type },
        { label: `${obj2.label} Slot`, acceptsType: obj2.type },
        { label: `${obj3.label} Slot`, acceptsType: obj3.type },
      ],
      instructions: [
        `Assemble ${obj1.label} into matching slot!`,
        `Assemble ${obj2.label} into matching slot!`,
        `Assemble ${obj3.label} into matching slot!`,
      ],
    },
    sort: {
      title: `🗂️ Sort ${topic.name} Items`,
      story: `Sort items for ${topic.name} into their correct places!`,
      objects: [obj1, obj2, obj3],
      slots: [
        { label: `${obj1.label} Bin`, acceptsType: obj1.type },
        { label: `${obj2.label} Bin`, acceptsType: obj2.type },
        { label: `${obj3.label} Bin`, acceptsType: obj3.type },
      ],
      instructions: [
        `Sort ${obj1.label} into its bin!`,
        `Sort ${obj2.label} into its bin!`,
        `Sort ${obj3.label} into its bin!`,
      ],
    },
    count: {
      title: `🔢 Count 1 to 5 ${topic.name}`,
      story: `Count ${topic.name} items 1, 2, 3 into Mimo's collection jar!`,
      objects: [
        { ...obj1, label: `${obj1.label} #1` },
        { ...obj2, label: `${obj2.label} #2` },
        { ...obj3, label: `${obj3.label} #3` },
      ],
      slots: [
        { label: `Collection Jar #1`, acceptsType: obj1.type },
        { label: `Collection Jar #2`, acceptsType: obj2.type },
        { label: `Collection Jar #3`, acceptsType: obj3.type },
      ],
      instructions: [
        `Count 1: Place ${obj1.label} into Jar #1!`,
        `Count 2: Place ${obj2.label} into Jar #2!`,
        `Count 3: Place ${obj3.label} into Jar #3!`,
      ],
    },
    feed: {
      title: `🍎 Feed & Care for ${topic.name}`,
      story: `Nurture Mimo Bear and friends with ${topic.name} items!`,
      objects: [obj1, obj2],
      slots: [
        { label: `Mimo's ${obj1.label} Plate`, acceptsType: obj1.type },
        { label: `Mimo's ${obj2.label} Cup`, acceptsType: obj2.type },
      ],
      instructions: [
        `Give ${obj1.label} to Mimo!`,
        `Give ${obj2.label} to Mimo!`,
      ],
    },
    boss_challenge: {
      title: `👑 Grand ${topic.name} Master Boss`,
      story: `Grand Master Challenge for ${topic.name}! Place all items into their master stations.`,
      objects: [obj1, obj2, obj3, obj4],
      slots: [
        { label: `Master Station 1`, acceptsType: obj1.type },
        { label: `Master Station 2`, acceptsType: obj2.type },
        { label: `Master Station 3`, acceptsType: obj3.type },
        { label: `Master Station 4`, acceptsType: obj4.type },
      ],
      instructions: [
        `Master Challenge 1: Place ${obj1.label} into Station 1!`,
        `Master Challenge 2: Place ${obj2.label} into Station 2!`,
        `Master Challenge 3: Place ${obj3.label} into Station 3!`,
        `Master Challenge 4: Place ${obj4.label} into Station 4!`,
      ],
    },
  };
}

export function compileMissionFromCurriculum(
  subjectId: string,
  topicId: string,
  archetypeType: string,
  difficulty: 'Easy' | 'Medium' | 'Hard' = 'Easy'
): CompiledMissionPackage {
  const subject = PRESCHOOL_CURRICULUM.find((s) => s.id === subjectId) || PRESCHOOL_CURRICULUM[0];
  const topic = subject.topics.find((t) => t.id === topicId) || subject.topics[0];

  // Lookup topic specific spec or build dynamic spec
  const topicSpec = getTopicSpecForTopic(topic, subject);

  // Check if topicSpec has explicit key data or fallback to dynamic archetype compilation
  let selectedArchetypeData: any = (topicSpec as any)[archetypeType];

  const suggestedObjs = (topic.suggestedObjects && topic.suggestedObjects.length > 0)
    ? topic.suggestedObjects
    : ['star', 'heart', 'smile', 'apple'];
  const objTypes = suggestedObjs.map((o: string) => o.toLowerCase().replace(/[^a-z0-9_]/g, ''));
  const vocab = topic.vocabulary && topic.vocabulary.length > 0 ? topic.vocabulary : [topic.name];

  const baseObjs = [
    { type: objTypes[0] || 'star', label: vocab[0] || `${topic.name} Item 1`, infoFact: `Exploring ${vocab[0] || topic.name}!` },
    { type: objTypes[1] || objTypes[0] || 'heart', label: vocab[1] || `${topic.name} Item 2`, infoFact: `Exploring ${vocab[1] || topic.name}!` },
    { type: objTypes[2] || objTypes[0] || 'smile', label: vocab[2] || `${topic.name} Item 3`, infoFact: `Exploring ${vocab[2] || topic.name}!` },
    { type: objTypes[3] || objTypes[0] || 'sun', label: vocab[3] || `${topic.name} Item 4`, infoFact: `Exploring ${vocab[3] || topic.name}!` },
  ];

  if (!selectedArchetypeData) {
    switch (archetypeType) {
      case 'find':
      case 'touch':
      case 'point_select':
      case 'find_hidden':
        selectedArchetypeData = {
          title: `🔍 Touch & Point: ${topic.name}`,
          story: `Mimo Bear asks: "Can you touch or point at the correct ${topic.name} item in the scene?"`,
          objects: [baseObjs[0], baseObjs[1], baseObjs[2]],
          slots: [
            { label: `${baseObjs[0].label} Spot`, acceptsType: baseObjs[0].type },
            { label: `${baseObjs[1].label} Spot`, acceptsType: baseObjs[1].type },
            { label: `${baseObjs[2].label} Spot`, acceptsType: baseObjs[2].type },
          ],
          instructions: [
            `Touch or point directly at ${baseObjs[0].label}!`,
            `Touch or point directly at ${baseObjs[1].label}!`,
            `Touch or point directly at ${baseObjs[2].label}!`,
          ],
        };
        break;

      case 'match':
      case 'concept_match':
      case 'before_after':
        selectedArchetypeData = {
          title: `🧩 Concept Match: ${topic.name}`,
          story: `Match each ${topic.name} item to its corresponding shadow or partner!`,
          objects: [baseObjs[0], baseObjs[1], baseObjs[2]],
          slots: [
            { label: `${baseObjs[0].label} Matching Slot`, acceptsType: baseObjs[0].type },
            { label: `${baseObjs[1].label} Matching Slot`, acceptsType: baseObjs[1].type },
            { label: `${baseObjs[2].label} Matching Slot`, acceptsType: baseObjs[2].type },
          ],
          instructions: [
            `Match ${baseObjs[0].label} to its corresponding slot!`,
            `Match ${baseObjs[1].label} to its corresponding slot!`,
            `Match ${baseObjs[2].label} to its corresponding slot!`,
          ],
        };
        break;

      case 'drag':
      case 'build_picture':
        selectedArchetypeData = {
          title: `🎯 Drag & Build Scene: ${topic.name}`,
          story: `Pinch and drag ${topic.name} items to construct the full picture!`,
          objects: [baseObjs[0], baseObjs[1], baseObjs[2]],
          slots: [
            { label: `${baseObjs[0].label} Drop Spot`, acceptsType: baseObjs[0].type },
            { label: `${baseObjs[1].label} Drop Spot`, acceptsType: baseObjs[1].type },
            { label: `${baseObjs[2].label} Drop Spot`, acceptsType: baseObjs[2].type },
          ],
          instructions: [
            `Pinch and drag ${baseObjs[0].label} into position!`,
            `Pinch and drag ${baseObjs[1].label} into position!`,
            `Pinch and drag ${baseObjs[2].label} into position!`,
          ],
        };
        break;

      case 'paint':
      case 'color':
        selectedArchetypeData = {
          title: `🎨 Paint & Color: ${topic.name}`,
          story: `Use finger paint brush to color and design ${topic.name}!`,
          objects: [baseObjs[0], baseObjs[1]],
          slots: [
            { label: `${baseObjs[0].label} Art Canvas`, acceptsType: baseObjs[0].type },
            { label: `${baseObjs[1].label} Art Canvas`, acceptsType: baseObjs[1].type },
          ],
          instructions: [
            `Paint ${baseObjs[0].label} on the art canvas!`,
            `Paint ${baseObjs[1].label} on the art canvas!`,
          ],
        };
        break;

      case 'trace':
      case 'follow_path':
      case 'trace_shapes':
        selectedArchetypeData = {
          title: `✏️ Trace Path & Outline: ${topic.name}`,
          story: `Trace finger along the smooth path for ${topic.name}!`,
          objects: [baseObjs[0], baseObjs[1]],
          slots: [
            { label: `${baseObjs[0].label} Path Guide`, acceptsType: baseObjs[0].type },
            { label: `${baseObjs[1].label} Path Guide`, acceptsType: baseObjs[1].type },
          ],
          instructions: [
            `Trace finger along path for ${baseObjs[0].label}!`,
            `Trace finger along path for ${baseObjs[1].label}!`,
          ],
        };
        break;

      case 'build':
      case 'connect_dots':
        selectedArchetypeData = {
          title: `🏗️ Build & Connect Dots: ${topic.name}`,
          story: `Connect dots 1 → 2 → 3 or stack blocks to complete ${topic.name}!`,
          objects: [
            { ...baseObjs[0], label: `${baseObjs[0].label} Dot #1` },
            { ...baseObjs[1], label: `${baseObjs[1].label} Dot #2` },
            { ...baseObjs[2], label: `${baseObjs[2].label} Dot #3` },
          ],
          slots: [
            { label: `Dot Connector #1`, acceptsType: baseObjs[0].type },
            { label: `Dot Connector #2`, acceptsType: baseObjs[1].type },
            { label: `Dot Connector #3`, acceptsType: baseObjs[2].type },
          ],
          instructions: [
            `Connect Dot #1: Place ${baseObjs[0].label}!`,
            `Connect Dot #2: Place ${baseObjs[1].label}!`,
            `Connect Dot #3: Place ${baseObjs[2].label}!`,
          ],
        };
        break;

      case 'sequence':
      case 'pattern':
        selectedArchetypeData = {
          title: `🔤 Sequence & Pattern: ${topic.name}`,
          story: `Arrange ${topic.name} steps in order: First → Next → Last!`,
          objects: [
            { ...baseObjs[0], label: `Step 1: ${baseObjs[0].label}` },
            { ...baseObjs[1], label: `Step 2: ${baseObjs[1].label}` },
            { ...baseObjs[2], label: `Step 3: ${baseObjs[2].label}` },
          ],
          slots: [
            { label: `Sequence Slot 1`, acceptsType: baseObjs[0].type },
            { label: `Sequence Slot 2`, acceptsType: baseObjs[1].type },
            { label: `Sequence Slot 3`, acceptsType: baseObjs[2].type },
          ],
          instructions: [
            `Step 1: Arrange ${baseObjs[0].label} first!`,
            `Step 2: Arrange ${baseObjs[1].label} next!`,
            `Step 3: Arrange ${baseObjs[2].label} last!`,
          ],
        };
        break;

      case 'grow':
      case 'lifecycle':
        selectedArchetypeData = {
          title: `🌱 Plant & Grow: ${topic.name}`,
          story: `Follow the lifecycle for ${topic.name}: Seed → Water → Sunlight → Bloom!`,
          objects: [
            { ...baseObjs[0], label: `Seed: ${baseObjs[0].label}` },
            { ...baseObjs[1], label: `Water: ${baseObjs[1].label}` },
            { ...baseObjs[2], label: `Bloom: ${baseObjs[2].label}` },
          ],
          slots: [
            { label: `Growth Plot #1`, acceptsType: baseObjs[0].type },
            { label: `Growth Plot #2`, acceptsType: baseObjs[1].type },
            { label: `Growth Plot #3`, acceptsType: baseObjs[2].type },
          ],
          instructions: [
            `Growth Step 1: Plant ${baseObjs[0].label}!`,
            `Growth Step 2: Nourish ${baseObjs[1].label}!`,
            `Growth Step 3: Watch ${baseObjs[2].label} bloom!`,
          ],
        };
        break;

      case 'catch':
      case 'pop':
      case 'shake':
        selectedArchetypeData = {
          title: `🎈 Catch & Pop: ${topic.name}`,
          story: `Floating ${topic.name} bubbles! Catch and pop the correct ones!`,
          objects: [baseObjs[0], baseObjs[1], baseObjs[2]],
          slots: [
            { label: `${baseObjs[0].label} Pop Net`, acceptsType: baseObjs[0].type },
            { label: `${baseObjs[1].label} Pop Net`, acceptsType: baseObjs[1].type },
            { label: `${baseObjs[2].label} Pop Net`, acceptsType: baseObjs[2].type },
          ],
          instructions: [
            `Catch and pop ${baseObjs[0].label}!`,
            `Catch and pop ${baseObjs[1].label}!`,
            `Catch and pop ${baseObjs[2].label}!`,
          ],
        };
        break;

      case 'experiment':
        selectedArchetypeData = {
          title: `🧪 Science Experiment: ${topic.name}`,
          story: `Test cause & effect for ${topic.name}! Predict and place each item into its reaction zone!`,
          objects: [baseObjs[0], baseObjs[1], baseObjs[2]],
          slots: [
            { label: `Reaction Zone 1`, acceptsType: baseObjs[0].type },
            { label: `Reaction Zone 2`, acceptsType: baseObjs[1].type },
            { label: `Reaction Zone 3`, acceptsType: baseObjs[2].type },
          ],
          instructions: [
            `Test ${baseObjs[0].label} in Reaction Zone 1!`,
            `Test ${baseObjs[1].label} in Reaction Zone 2!`,
            `Test ${baseObjs[2].label} in Reaction Zone 3!`,
          ],
        };
        break;

      case 'copy_mimo':
        selectedArchetypeData = {
          title: `🖐️ Copy MIMO: ${topic.name}`,
          story: `MIMO Bear performs gestures! Copy MIMO's hand movements and actions for ${topic.name}!`,
          objects: [
            { ...baseObjs[0], label: `Hand Open 🖐️` },
            { ...baseObjs[1], label: `Point Finger ☝️` },
            { ...baseObjs[2], label: `Clap Hands 👏` },
          ],
          slots: [
            { label: `Action Zone 1`, acceptsType: baseObjs[0].type },
            { label: `Action Zone 2`, acceptsType: baseObjs[1].type },
            { label: `Action Zone 3`, acceptsType: baseObjs[2].type },
          ],
          instructions: [
            `Copy MIMO Step 1: Open hand 🖐️!`,
            `Copy MIMO Step 2: Point index finger ☝️!`,
            `Copy MIMO Step 3: Bring hands together to clap 👏!`,
          ],
        };
        break;

      case 'simon_says':
        selectedArchetypeData = {
          title: `🗣️ Simon Says: ${topic.name}`,
          story: `Listen closely! MIMO says: "Only touch or select when MIMO says SIMON SAYS!"`,
          objects: [baseObjs[0], baseObjs[1], baseObjs[2]],
          slots: [
            { label: `Simon Target 1`, acceptsType: baseObjs[0].type },
            { label: `Simon Target 2`, acceptsType: baseObjs[1].type },
            { label: `Simon Target 3`, acceptsType: baseObjs[2].type },
          ],
          instructions: [
            `MIMO SAYS: Touch ${baseObjs[0].label}!`,
            `MIMO SAYS: Touch ${baseObjs[1].label}!`,
            `MIMO SAYS: Touch ${baseObjs[2].label}!`,
          ],
        };
        break;

      case 'memory':
        selectedArchetypeData = {
          title: `🧠 Memory Mission: ${topic.name}`,
          story: `Memorize the ${topic.name} items shown on screen before they fade away, then select them!`,
          objects: [baseObjs[0], baseObjs[1], baseObjs[2]],
          slots: [
            { label: `Memory Spot 1`, acceptsType: baseObjs[0].type },
            { label: `Memory Spot 2`, acceptsType: baseObjs[1].type },
            { label: `Memory Spot 3`, acceptsType: baseObjs[2].type },
          ],
          instructions: [
            `Recall and select ${baseObjs[0].label}!`,
            `Recall and select ${baseObjs[1].label}!`,
            `Recall and select ${baseObjs[2].label}!`,
          ],
        };
        break;

      case 'whats_missing':
        selectedArchetypeData = {
          title: `❓ What's Missing?: ${topic.name}`,
          story: `Look closely at ${topic.name}! One item disappeared — spot what's missing!`,
          objects: [baseObjs[0], baseObjs[1], baseObjs[2]],
          slots: [
            { label: `Missing Spot 1`, acceptsType: baseObjs[0].type },
            { label: `Missing Spot 2`, acceptsType: baseObjs[1].type },
            { label: `Missing Spot 3`, acceptsType: baseObjs[2].type },
          ],
          instructions: [
            `Spot and place missing ${baseObjs[0].label}!`,
            `Spot and place missing ${baseObjs[1].label}!`,
            `Spot and place missing ${baseObjs[2].label}!`,
          ],
        };
        break;

      case 'before_after':
        selectedArchetypeData = {
          title: `⏳ Before & After: ${topic.name}`,
          story: `Arrange stages for ${topic.name} in order: First → Next → Final!`,
          objects: [
            { ...baseObjs[0], label: `Beginning Stage: ${baseObjs[0].label}` },
            { ...baseObjs[1], label: `Middle Growth: ${baseObjs[1].label}` },
            { ...baseObjs[2], label: `Final Stage: ${baseObjs[2].label}` },
          ],
          slots: [
            { label: `1. First Stage`, acceptsType: baseObjs[0].type },
            { label: `2. Next Stage`, acceptsType: baseObjs[1].type },
            { label: `3. Final Outcome`, acceptsType: baseObjs[2].type },
          ],
          instructions: [
            `Place ${baseObjs[0].label} in the FIRST stage!`,
            `Place ${baseObjs[1].label} in the NEXT stage!`,
            `Place ${baseObjs[2].label} in the FINAL stage!`,
          ],
        };
        break;

      case 'build_picture':
        selectedArchetypeData = {
          title: `🖼️ Build a Picture: ${topic.name}`,
          story: `Place individual elements to complete the beautiful scene for ${topic.name}!`,
          objects: [baseObjs[0], baseObjs[1], baseObjs[2]],
          slots: [
            { label: `${baseObjs[0].label} Scene Slot`, acceptsType: baseObjs[0].type },
            { label: `${baseObjs[1].label} Scene Slot`, acceptsType: baseObjs[1].type },
            { label: `${baseObjs[2].label} Scene Slot`, acceptsType: baseObjs[2].type },
          ],
          instructions: [
            `Add ${baseObjs[0].label} to build the picture!`,
            `Add ${baseObjs[1].label} to build the picture!`,
            `Add ${baseObjs[2].label} to build the picture!`,
          ],
        };
        break;

      case 'cleanup':
      case 'rescue':
      case 'clean_up':
        selectedArchetypeData = {
          title: `🧹 Clean-Up Hero: ${topic.name}`,
          story: `Help MIMO clean up messy litter and sort clean resources into recycling bins for ${topic.name}!`,
          objects: [baseObjs[0], baseObjs[1], baseObjs[2]],
          slots: [
            { label: `Recycling Bin 1`, acceptsType: baseObjs[0].type },
            { label: `Recycling Bin 2`, acceptsType: baseObjs[1].type },
            { label: `Recycling Bin 3`, acceptsType: baseObjs[2].type },
          ],
          instructions: [
            `Clean up ${baseObjs[0].label} into recycling bin!`,
            `Clean up ${baseObjs[1].label} into recycling bin!`,
            `Clean up ${baseObjs[2].label} into recycling bin!`,
          ],
        };
        break;

      case 'boss_challenge':
        selectedArchetypeData = {
          title: `👑 Grand Boss Challenge: ${topic.name}`,
          story: `The ultimate mastery test for ${topic.name}! Combine all your skills: Find, Sort, Count, Clean, and Place!`,
          objects: [
            { ...baseObjs[0], label: `Mastery Stage 1: ${baseObjs[0].label}` },
            { ...baseObjs[1], label: `Mastery Stage 2: ${baseObjs[1].label}` },
            { ...baseObjs[2], label: `Mastery Stage 3: ${baseObjs[2].label}` },
          ],
          slots: [
            { label: `Boss Target 1`, acceptsType: baseObjs[0].type },
            { label: `Boss Target 2`, acceptsType: baseObjs[1].type },
            { label: `Boss Target 3`, acceptsType: baseObjs[2].type },
          ],
          instructions: [
            `Grand Stage 1: Find & place ${baseObjs[0].label}!`,
            `Grand Stage 2: Sort & place ${baseObjs[1].label}!`,
            `Grand Stage 3: Complete final two-hand placement for ${baseObjs[2].label}!`,
          ],
        };
        break;

      default:
        selectedArchetypeData = topicSpec.assemble || {
          title: `✨ Learning Mission: ${topic.name}`,
          story: `Mimo Bear and Barnaby Bunny are exploring ${topic.name}!`,
          objects: [baseObjs[0], baseObjs[1]],
          slots: [
            { label: `${baseObjs[0].label} Slot`, acceptsType: baseObjs[0].type },
            { label: `${baseObjs[1].label} Slot`, acceptsType: baseObjs[1].type },
          ],
          instructions: [
            `Place ${baseObjs[0].label} into matching slot!`,
            `Place ${baseObjs[1].label} into matching slot!`,
          ],
        };
        break;
    }
  }

  const titlePrefixes: Record<string, string> = {
    find: '🔍 Find & Touch',
    match: '🧩 Concept Match',
    drag: '🎯 Drag & Place',
    assemble: '🧩 Assemble Parts',
    sort: '🗂️ Sort Categories',
    feed: '🍎 Feed & Nurture',
    paint: '🎨 Paint & Color',
    trace: '✏️ Path Trace',
    count: '🔢 Count 1 to 5',
    build: '🏗️ Build & Stack',
    sequence: '🔤 Step Sequence',
    puzzle: '🧠 Memory Puzzle',
    rescue: '🆘 Rescue & Clean',
    grow: '🌱 Plant & Grow',
    catch: '🎈 Catch & Pop',
    experiment: '🧪 Science Lab',
    copy_mimo: '🖐️ Copy MIMO',
    simon_says: '🗣️ Simon Says',
    memory: '🧠 Memory Challenge',
    whats_missing: '❓ What’s Missing?',
    before_after: '⏳ Before / After',
    build_picture: '🖼️ Build a Picture',
    cleanup: '🧹 Clean-Up Hero',
    boss_challenge: '👑 Grand Challenge',
    story_adventure: '📖 Story Adventure',
    sound_rhythm: '🎵 Sound Match',
  };

  const archetypeTitle = selectedArchetypeData.title || `${titlePrefixes[archetypeType] || '✨ Learning Mission'}: ${topic.name}`;
  const environment = topic.environment || topicSpec.environment || 'nursery_wonderland';

  const spawnPositions = ['left', 'top_left', 'bottom_left', 'top_right'];
  const slotPositions = ['right', 'bottom_right', 'center', 'top'];

  const interactiveObjects: CompiledMissionPackage['interactiveObjects'] = [];
  const targetSlots: CompiledMissionPackage['targetSlots'] = [];
  const missionSteps: CompiledMissionPackage['missionSteps'] = [];

  const rawObjs = selectedArchetypeData.objects || [
    { type: 'star', label: `${topic.name} Item 1` },
    { type: 'heart', label: `${topic.name} Item 2` },
  ];
  const rawSlots = selectedArchetypeData.slots || [
    { label: `${topic.name} Slot 1`, acceptsType: rawObjs[0]?.type || 'star' },
    { label: `${topic.name} Slot 2`, acceptsType: rawObjs[1]?.type || 'heart' },
  ];
  const rawInsts = selectedArchetypeData.instructions || [
    `Place item 1 into matching slot!`,
    `Place item 2 into matching slot!`,
  ];

  rawObjs.forEach((obj: any, idx: number) => {
    const objId = `obj_${obj.type}_${idx + 1}`;
    const matchingSlot = rawSlots[idx] || rawSlots[0];
    const slotId = `slot_${matchingSlot.acceptsType}_${idx + 1}`;

    interactiveObjects.push({
      id: objId,
      type: obj.type,
      label: obj.label,
      spawnPosition: spawnPositions[idx % spawnPositions.length],
      size: idx === 0 ? 'large' : 'medium',
      infoFact: obj.infoFact || `Interactive ${obj.label} for ${topic.name}!`,
    });

    if (!targetSlots.some((s) => s.id === slotId)) {
      targetSlots.push({
        id: slotId,
        label: matchingSlot.label,
        spawnPosition: slotPositions[idx % slotPositions.length],
        acceptsType: matchingSlot.acceptsType,
      });
    }

    missionSteps.push({
      step: idx + 1,
      action: archetypeType,
      objectId: objId,
      targetSlotId: slotId,
      instruction: rawInsts[idx] || `Place ${obj.label} into matching target slot!`,
      hint: `Look for glowing target slot for ${obj.label}!`,
    });
  });

  return {
    id: `m_curr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    missionTitle: archetypeTitle,
    subject: subject.name,
    topic: topic.name,
    templateType: archetypeType,
    difficulty,
    story: selectedArchetypeData.story || topic.storyPrompt || `Mimo Bear and Barnaby Bunny are exploring ${topic.name}!`,
    environment,
    interactiveObjects,
    targetSlots,
    missionSteps,
    hints: [
      topic.learningObjectives[0] || `Pinch with two fingers and move items to glowing target slots!`,
    ],
    mimoDialogue: `Yay! Let's explore ${topic.name} together!`,
    rewards: {
      stars: archetypeType === 'boss_challenge' ? 5 : 3,
      xp: archetypeType === 'boss_challenge' ? 250 : difficulty === 'Hard' ? 200 : difficulty === 'Medium' ? 150 : 100,
      coins: archetypeType === 'boss_challenge' ? 75 : difficulty === 'Hard' ? 60 : difficulty === 'Medium' ? 40 : 20,
    },
  };
}

export function getFeaturedMissionsForTopic(
  subjectId: string,
  topicId: string,
  difficulty: 'Easy' | 'Medium' | 'Hard' = 'Easy'
): FeaturedTopicMission[] {
  const subject = PRESCHOOL_CURRICULUM.find((s) => s.id === subjectId) || PRESCHOOL_CURRICULUM[0];
  const topic = subject.topics.find((t) => t.id === topicId) || subject.topics[0];

  const featuredTypes = [
    { type: 'find', badge: '🔍 Touch/Point', defaultPrefix: '1. Touch & Tap' },
    { type: 'copy_mimo', badge: '🖐️ Copy MIMO', defaultPrefix: '2. Copy MIMO' },
    { type: 'simon_says', badge: '🗣️ Simon Says', defaultPrefix: '3. Simon Says' },
    { type: 'memory', badge: '🧠 Memory', defaultPrefix: '4. Memory Test' },
    { type: 'whats_missing', badge: '❓ What’s Missing', defaultPrefix: '5. Missing Item' },
    { type: 'before_after', badge: '⏳ Before/After', defaultPrefix: '6. Growth Sequence' },
    { type: 'build_picture', badge: '🖼️ Picture Build', defaultPrefix: '7. Scene Assembly' },
    { type: 'cleanup', badge: '🧹 Clean-Up', defaultPrefix: '8. Clean-Up Hero' },
    { type: 'boss_challenge', badge: '👑 Grand Challenge', defaultPrefix: '9. Grand Boss' },
  ];

  return featuredTypes.map((ft, idx) => {
    const compiled = compileMissionFromCurriculum(subjectId, topicId, ft.type, difficulty);
    return {
      id: `feat_${topic.id}_${ft.type}`,
      type: ft.type,
      title: compiled.missionTitle,
      badge: ft.badge,
      desc: compiled.story,
      compiled,
    };
  });
}
