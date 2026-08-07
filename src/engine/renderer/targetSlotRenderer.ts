import { objectImageCache } from './objectImageCache';

export interface TargetSlotRenderParams {
  ctx: CanvasRenderingContext2D;
  x: number;
  y: number;
  radius: number;
  label: string;
  acceptsType: string;
  isFilled: boolean;
  isLightBg: boolean;
  animTime: number;
}

export function detectContainerType(acceptsType: string = '', label: string = '', id: string = ''): string {
  const text = `${acceptsType} ${label} ${id}`.toLowerCase();

  if (text.includes('mimo') || text.includes('bear') || text.includes('feed') || text.includes('mouth') || text.includes('hungry') || text.includes('eat') || text.includes('yummy') || text.includes('snack')) return 'mimo_mouth';
  if (text.includes('barn') || text.includes('farm') || text.includes('cow') || text.includes('horse') || text.includes('pig') || text.includes('sheep') || text.includes('chick') || text.includes('tractor')) return 'barn';
  if (text.includes('pond') || text.includes('duck') || text.includes('frog') || text.includes('water_animal') || text.includes('lake') || text.includes('river')) return 'pond';
  if (text.includes('aquarium') || text.includes('ocean') || text.includes('sea') || text.includes('fish') || text.includes('shark') || text.includes('whale') || text.includes('coral')) return 'aquarium';
  if (text.includes('jungle') || text.includes('forest') || text.includes('cave') || text.includes('habitat') || text.includes('lion') || text.includes('bunny') || text.includes('puppy') || text.includes('cat') || text.includes('animal') || text.includes('safari')) return 'forest';
  if (text.includes('nest') || text.includes('bird') || text.includes('egg') || text.includes('tree')) return 'nest';
  if (text.includes('recycle') || text.includes('bin') || text.includes('trash') || text.includes('sort') || text.includes('plastic') || text.includes('paper') || text.includes('glass') || text.includes('compost')) return 'recycling';
  if (text.includes('shelf') || text.includes('book') || text.includes('library') || text.includes('reading')) return 'bookshelf';
  if (text.includes('closet') || text.includes('wardrobe') || text.includes('clothes') || text.includes('shirt') || text.includes('dress') || text.includes('pant') || text.includes('sock') || text.includes('shoe')) return 'closet';
  if (text.includes('pot') || text.includes('garden') || text.includes('flower') || text.includes('plant') || text.includes('soil') || text.includes('seed')) return 'flower_pot';
  if (text.includes('oven') || text.includes('bakery') || text.includes('bake') || text.includes('cookie') || text.includes('cake') || text.includes('pizza') || text.includes('bread')) return 'bakery_oven';
  if (text.includes('bowl') || text.includes('plate') || text.includes('basket') || text.includes('lunch') || text.includes('fruit') || text.includes('apple') || text.includes('banana') || text.includes('orange') || text.includes('carrot') || text.includes('food') || text.includes('salad') || text.includes('veg') || text.includes('picnic')) return 'bowl';
  if (text.includes('body') || text.includes('chest') || text.includes('heart') || text.includes('lungs') || text.includes('brain') || text.includes('eye') || text.includes('ear') || text.includes('doctor') || text.includes('organ') || text.includes('head') || text.includes('hand') || text.includes('face') || text.includes('kidney')) return 'body_chest';
  if (text.includes('launchpad') || text.includes('rocket') || text.includes('orbit') || text.includes('space') || text.includes('planet') || text.includes('moon') || text.includes('star') || text.includes('astro') || text.includes('galaxy')) return 'launchpad';
  if (text.includes('tub') || text.includes('soap') || text.includes('sink') || text.includes('clean') || text.includes('bath') || text.includes('hygiene') || text.includes('water') || text.includes('wash')) return 'soapy_tub';
  if (text.includes('chest') || text.includes('treasure') || text.includes('box') || text.includes('number') || text.includes('count') || text.includes('digit') || text.includes('math') || text.includes('coin') || text.includes('gem')) return 'treasure_chest';
  if (text.includes('garage') || text.includes('parking') || text.includes('car') || text.includes('bus') || text.includes('vehicle') || text.includes('track') || text.includes('road')) return 'garage';
  if (text.includes('palette') || text.includes('art') || text.includes('paint') || text.includes('color') || text.includes('canvas')) return 'palette';
  if (text.includes('circle') || text.includes('square') || text.includes('triangle') || text.includes('shape') || text.includes('puzzle') || text.includes('peg')) return 'shape_puzzle';

  return 'generic_drop_plate';
}

export function drawRelatableTargetSlotContainer(params: TargetSlotRenderParams): void {
  const { ctx, x, y, radius, label, acceptsType, isFilled, isLightBg, animTime } = params;
  const containerType = detectContainerType(acceptsType, label);

  ctx.save();
  ctx.translate(x, y);

  const pulse = Math.sin(animTime * 3.5) * 3;

  switch (containerType) {
    case 'mimo_mouth': {
      // 🐻 Hungry Mimo Bear Face & Open Mouth Feeding Slot
      ctx.save();
      // Bear Ears
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-radius * 0.7, -radius * 0.7, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(radius * 0.7, -radius * 0.7, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Inner Ear Pink
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath(); ctx.arc(-radius * 0.7, -radius * 0.7, 10, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(radius * 0.7, -radius * 0.7, 10, 0, Math.PI * 2); ctx.fill();

      // Head Base
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(0, 0, radius * 1.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Rosy Cheeks
      ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
      ctx.beginPath(); ctx.arc(-radius * 0.65, radius * 0.05, 14, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(radius * 0.65, radius * 0.05, 14, 0, Math.PI * 2); ctx.fill();

      // Happy Eyes
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(-radius * 0.35, -radius * 0.35, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(radius * 0.35, -radius * 0.35, 7, 0, Math.PI * 2); ctx.fill();

      // Cute Snout
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.ellipse(0, -radius * 0.1, radius * 0.4, radius * 0.28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.ellipse(0, -radius * 0.18, 9, 6, 0, 0, Math.PI * 2); ctx.fill();

      // Open Mouth Cavity (Feeding Zone)
      ctx.fillStyle = '#881337';
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, radius * 0.25, radius * 0.55, radius * 0.45, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Little Tongue
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.ellipse(0, radius * 0.45, radius * 0.28, radius * 0.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }

    case 'barn': {
      // 🌾 Red Farm Barn Container
      ctx.save();
      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      ctx.beginPath(); ctx.ellipse(0, radius * 0.75, radius * 1.1, radius * 0.35, 0, 0, Math.PI * 2); ctx.fill();

      // Red Barn Main Body
      ctx.fillStyle = isFilled ? '#b91c1c' : '#dc2626';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-radius * 0.9, -radius * 0.5, radius * 1.8, radius * 1.3, 10);
      ctx.fill(); ctx.stroke();

      // White Barn Trims
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-radius * 0.9, -radius * 0.5); ctx.lineTo(radius * 0.9, radius * 0.8);
      ctx.moveTo(radius * 0.9, -radius * 0.5); ctx.lineTo(-radius * 0.9, radius * 0.8);
      ctx.stroke();

      // Barn Roof
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.moveTo(-radius * 1.1, -radius * 0.5);
      ctx.lineTo(0, -radius * 1.15);
      ctx.lineTo(radius * 1.1, -radius * 0.5);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Barn Open Door Drop Hole
      ctx.fillStyle = '#450a0a';
      ctx.beginPath(); ctx.roundRect(-radius * 0.45, -radius * 0.25, radius * 0.9, radius * 0.9, [16, 16, 0, 0]); ctx.fill();

      // Barn Roof Trim
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-radius * 1.1, -radius * 0.5);
      ctx.lineTo(0, -radius * 1.15);
      ctx.lineTo(radius * 1.1, -radius * 0.5);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'pond': {
      // 🦆 Blue Farm Pond with Water Ripples
      ctx.save();
      ctx.fillStyle = '#854d0e';
      ctx.beginPath(); ctx.ellipse(0, 0, radius * 1.15, radius * 0.85, 0, 0, Math.PI * 2); ctx.fill();

      const waterGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, radius);
      waterGrad.addColorStop(0, '#38bdf8');
      waterGrad.addColorStop(1, '#0284c7');
      ctx.fillStyle = waterGrad;
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, radius * 1.05, radius * 0.75, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      const r1 = ((animTime * 30) % (radius * 0.8)) + 5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, 0, r1, r1 * 0.6, 0, 0, Math.PI * 2); ctx.stroke();

      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.arc(-radius * 0.4, -radius * 0.2, 16, 0, Math.PI * 1.75); ctx.lineTo(-radius * 0.4, -radius * 0.2); ctx.closePath(); ctx.fill();
      ctx.restore();
      break;
    }

    case 'aquarium': {
      // 🐠 Glass Ocean Aquarium
      ctx.save();
      ctx.fillStyle = '#0284c7';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(-radius * 0.95, -radius * 0.8, radius * 1.9, radius * 1.6, 18); ctx.fill(); ctx.stroke();

      // Sandy Sea Bottom
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.roundRect(-radius * 0.9, radius * 0.4, radius * 1.8, radius * 0.35, [0, 0, 14, 14]); ctx.fill();

      // Green Seaweed
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-radius * 0.6, radius * 0.4); ctx.quadraticCurveTo(-radius * 0.7, 0, -radius * 0.5, -radius * 0.3);
      ctx.moveTo(radius * 0.6, radius * 0.4); ctx.quadraticCurveTo(radius * 0.7, 0, radius * 0.5, -radius * 0.3);
      ctx.stroke();

      // Bubbles
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath(); ctx.arc(-radius * 0.2, -radius * 0.2, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(radius * 0.3, -radius * 0.4, 8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }

    case 'forest': {
      // 🌳 Cozy Woodland Habitat / Cave
      ctx.save();
      ctx.fillStyle = '#3f6212';
      ctx.beginPath(); ctx.ellipse(0, radius * 0.2, radius * 1.1, radius * 0.75, 0, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#15803d';
      ctx.beginPath(); ctx.arc(0, -radius * 0.1, radius * 0.9, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();

      ctx.fillStyle = '#1c1917';
      ctx.beginPath(); ctx.ellipse(0, radius * 0.1, radius * 0.65, radius * 0.5, 0, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#4ade80';
      ctx.beginPath(); ctx.arc(-radius * 0.6, -radius * 0.5, 14, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(radius * 0.6, -radius * 0.5, 14, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }

    case 'recycling': {
      // ♻️ Sorting Recycling Bin
      ctx.save();
      ctx.fillStyle = '#0284c7';
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(-radius * 0.85, -radius * 0.85, radius * 1.7, radius * 1.7, 16); ctx.fill(); ctx.stroke();

      // Top Lid Rim
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(-radius * 0.95, -radius * 0.85, radius * 1.9, 14);

      // Recycling Symbol Text
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('♻️', 0, radius * 0.05);
      ctx.restore();
      break;
    }

    case 'bookshelf': {
      // 📚 Wooden Bookshelf
      ctx.save();
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(-radius * 0.95, -radius * 0.8, radius * 1.9, radius * 1.6, 12); ctx.fill(); ctx.stroke();

      // Shelf Dividers
      ctx.fillStyle = '#a16207';
      ctx.fillRect(-radius * 0.9, 0, radius * 1.8, 10);

      // Cute Book Backs
      const bookColors = ['#ef4444', '#3b82f6', '#22c55e', '#a855f7'];
      bookColors.forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.fillRect(-radius * 0.7 + idx * 22, -radius * 0.6, 16, radius * 0.55);
      });
      ctx.restore();
      break;
    }

    case 'closet': {
      // 👔 Clothing Closet Wardrobe
      ctx.save();
      ctx.fillStyle = '#854d0e';
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(-radius * 0.9, -radius * 0.9, radius * 1.8, radius * 1.8, 14); ctx.fill(); ctx.stroke();

      // Hanger Bar
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-radius * 0.75, -radius * 0.5); ctx.lineTo(radius * 0.75, -radius * 0.5); ctx.stroke();

      // Hanger Icon
      ctx.beginPath();
      ctx.moveTo(0, -radius * 0.7);
      ctx.lineTo(-radius * 0.3, -radius * 0.5);
      ctx.lineTo(radius * 0.3, -radius * 0.5);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'flower_pot': {
      // 🪴 Terracotta Garden Flower Pot
      ctx.save();
      ctx.fillStyle = '#ea580c';
      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-radius * 0.7, -radius * 0.4);
      ctx.lineTo(radius * 0.7, -radius * 0.4);
      ctx.lineTo(radius * 0.5, radius * 0.8);
      ctx.lineTo(-radius * 0.5, radius * 0.8);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Pot Rim
      ctx.fillStyle = '#c2410c';
      ctx.beginPath(); ctx.roundRect(-radius * 0.8, -radius * 0.65, radius * 1.6, 20, 6); ctx.fill(); ctx.stroke();

      // Rich Soil
      ctx.fillStyle = '#451a03';
      ctx.beginPath(); ctx.ellipse(0, -radius * 0.5, radius * 0.65, radius * 0.15, 0, 0, Math.PI * 2); ctx.fill();

      // Sprout Leaf
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.ellipse(-6, -radius * 0.7, 10, 5, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(6, -radius * 0.72, 10, 5, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }

    case 'bakery_oven': {
      // 🥐 Baking Oven Tray
      ctx.save();
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(-radius * 0.95, -radius * 0.8, radius * 1.9, radius * 1.6, 14); ctx.fill(); ctx.stroke();

      // Oven Glass Window
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(-radius * 0.75, -radius * 0.55, radius * 1.5, radius * 1.1, 10); ctx.fill(); ctx.stroke();
      ctx.restore();
      break;
    }

    case 'bowl': {
      // 🥣 Woven Fruit Bowl / Plate
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.beginPath(); ctx.ellipse(0, radius * 0.4, radius * 1.05, radius * 0.4, 0, 0, Math.PI * 2); ctx.fill();

      const bowlGrad = ctx.createLinearGradient(0, -radius, 0, radius);
      bowlGrad.addColorStop(0, '#f97316');
      bowlGrad.addColorStop(1, '#c2410c');
      ctx.fillStyle = bowlGrad;
      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(0, 0, radius * 1.0, radius * 0.75, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      const innerGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, radius * 0.85);
      innerGrad.addColorStop(0, '#fef08a');
      innerGrad.addColorStop(1, '#fde047');
      ctx.fillStyle = innerGrad;
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, radius * 0.85, radius * 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, -radius * 0.1, radius * 0.9, radius * 0.65, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.restore();
      break;
    }

    case 'body_chest': {
      // 🫀 Doctor Medical Tray / Anatomical Frame
      ctx.save();
      ctx.fillStyle = isLightBg ? '#f8fafc' : '#0f172a';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-radius * 1.0, -radius * 0.8, radius * 2.0, radius * 1.6, 18); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#ef4444';
      ctx.fillRect(radius * 0.55, -radius * 0.65, 14, 4);
      ctx.fillRect(radius * 0.55 + 5, -radius * 0.65 - 5, 4, 14);

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, radius * 0.55, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      break;
    }

    case 'launchpad': {
      // 🚀 Futuristic Metallic Launchpad
      ctx.save();
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, radius * 1.05, radius * 0.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.ellipse(0, 0, radius * 0.85, radius * 0.65, 0, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.ellipse(0, 0, radius * 0.7, radius * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#06b6d4';
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }

    case 'soapy_tub': {
      // 🧼 Soapy Bubble Bath Tub
      ctx.save();
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(0, 0, radius * 1.05, radius * 0.75, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath(); ctx.ellipse(0, 0, radius * 0.9, radius * 0.6, 0, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath(); ctx.arc(-radius * 0.4, -radius * 0.1, 10, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(radius * 0.35, radius * 0.1, 12, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-radius * 0.1, radius * 0.2, 8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }

    case 'treasure_chest': {
      // 📦 Golden Treasure / Sorting Box
      ctx.save();
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-radius * 0.9, -radius * 0.6, radius * 1.8, radius * 1.2, 12); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-radius * 0.7, -radius * 0.6, 12, radius * 1.2);
      ctx.fillRect(radius * 0.7 - 12, -radius * 0.6, 12, radius * 1.2);

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }

    case 'shape_puzzle': {
      // 🧩 Wooden Shape Puzzle Board Frame
      ctx.save();
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-radius * 0.95, -radius * 0.95, radius * 1.9, radius * 1.9, 16); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.arc(0, 0, radius * 0.65, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      break;
    }

    case 'garage': {
      // 🚗 Parking Bay / Toy Garage
      ctx.save();
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-radius * 1.0, -radius * 0.7, radius * 2.0, radius * 1.4, 12); ctx.fill(); ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(0, -radius * 0.6); ctx.lineTo(0, radius * 0.6); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      break;
    }

    case 'nest': {
      // 🪺 Woven Straw Nest
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath(); ctx.ellipse(0, radius * 0.3, radius * 1.0, radius * 0.35, 0, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#a16207';
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, radius * 1.0, radius * 0.7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#ca8a04';
      ctx.beginPath(); ctx.ellipse(0, 0, radius * 0.75, radius * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }

    case 'palette': {
      // 🎨 Wooden Artist Palette
      ctx.save();
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, radius * 1.0, radius * 0.75, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      const colors = ['#ef4444', '#3b82f6', '#22c55e', '#a855f7'];
      colors.forEach((c, idx) => {
        const ang = (idx * Math.PI) / 2;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * radius * 0.55, Math.sin(ang) * radius * 0.4, 8, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
      break;
    }

    default: {
      // 🎯 Generic Relatable Drop Plate
      ctx.save();
      ctx.fillStyle = isLightBg ? 'rgba(255, 255, 255, 0.88)' : 'rgba(15, 23, 42, 0.82)';
      ctx.strokeStyle = isLightBg ? '#0284c7' : '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-radius * 0.9, -radius * 0.9, radius * 1.8, radius * 1.8, 20); ctx.fill(); ctx.stroke();
      ctx.restore();
      break;
    }
  }

  // Draw translucent relatable preview icon/illustration of the accepted object inside slot if unfilled
  if (!isFilled && acceptsType) {
    ctx.save();
    ctx.globalAlpha = 0.42; // Translucent watermark cue
    const targetCanvas = objectImageCache.getOrCreateCanvas(acceptsType);
    const targetSize = radius * 1.1;
    ctx.drawImage(targetCanvas, -targetSize / 2, -targetSize / 2, targetSize, targetSize);
    ctx.restore();
  }

  // Active Placement Ring & Dashed Pulsing Drop Border
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius + pulse, 0, Math.PI * 2);

  if (isFilled) {
    ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 4;
    ctx.fill(); ctx.stroke();

    // Green Accomplishment Badge Checkmark
    ctx.fillStyle = '#10b981';
    ctx.beginPath(); ctx.arc(radius * 0.65, -radius * 0.65, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✓', radius * 0.65, -radius * 0.65);
  } else {
    ctx.fillStyle = isLightBg ? 'rgba(6, 182, 212, 0.10)' : 'rgba(6, 182, 212, 0.16)';
    ctx.strokeStyle = isLightBg ? '#0284c7' : '#06b6d4';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.fill(); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  // Label Badge Plate below container
  ctx.save();
  const labelText = label || 'Target Slot';
  ctx.font = 'bold 13px sans-serif';
  const textWidth = ctx.measureText(labelText).width;
  const padding = 18;

  const badgeW = textWidth + padding;
  const badgeH = 28;
  const badgeY = radius + 14;

  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = isFilled ? '#10b981' : isLightBg ? '#0284c7' : '#06b6d4';
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  ctx.roundRect(-badgeW / 2, badgeY, badgeW, badgeH, 8);
  ctx.fill(); ctx.stroke();

  ctx.fillStyle = isFilled ? '#34d399' : '#38bdf8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(labelText, 0, badgeY + badgeH / 2);

  ctx.restore();

  ctx.restore();
}
