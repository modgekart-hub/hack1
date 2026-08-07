import { SupportedObjectType } from '../types/mission';

export interface ObjectRenderContext {
  ctx: CanvasRenderingContext2D;
  x: number;
  y: number;
  scale: number;
  animTime: number;
  state: 'idle' | 'hovered' | 'grabbed';
  glowLevel: number;
  label?: string;
  heartImg?: HTMLImageElement | null;
}

export type ObjectRenderer = (context: ObjectRenderContext) => void;

// 1. ANATOMICAL HEART RENDERER
export const renderHeart: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel, heartImg }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const heartbeat = Math.sin(animTime * 6.0) * 0.05 + 1.0;
  ctx.scale(heartbeat, heartbeat);

  // Glow Halo
  if (glowLevel > 0.1) {
    const glowGrad = ctx.createRadialGradient(0, 0, 30, 0, 0, 90);
    glowGrad.addColorStop(0, `rgba(255, 50, 100, ${0.4 * glowLevel})`);
    glowGrad.addColorStop(1, 'rgba(255, 50, 100, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 90, 0, Math.PI * 2);
    ctx.fill();
  }

  if (heartImg && heartImg.complete && heartImg.naturalWidth > 0) {
    ctx.drawImage(heartImg, -70, -70, 140, 140);
  } else {
    // Vector fallback Heart
    ctx.beginPath();
    ctx.fillStyle = '#e11d48';
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 3;
    ctx.moveTo(0, 20);
    ctx.bezierCurveTo(-50, -30, -60, -70, 0, -90);
    ctx.bezierCurveTo(60, -70, 50, -30, 0, 20);
    ctx.fill();
    ctx.stroke();

    // Aorta arch
    ctx.beginPath();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 12;
    ctx.arc(0, -60, 25, Math.PI, Math.PI * 1.8);
    ctx.stroke();
  }

  ctx.restore();
};

// 2. LUNGS RENDERER
export const renderLungs: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Breathing expansion
  const breath = Math.sin(animTime * 3.0) * 0.06 + 1.0;
  ctx.scale(breath, breath * 1.02);

  if (glowLevel > 0.1) {
    const glowGrad = ctx.createRadialGradient(0, 0, 30, 0, 0, 95);
    glowGrad.addColorStop(0, `rgba(56, 189, 248, ${0.4 * glowLevel})`);
    glowGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 95, 0, Math.PI * 2);
    ctx.fill();
  }

  // Trachea
  ctx.fillStyle = '#cbd5e1';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.fillRect(-8, -65, 16, 35);
  ctx.strokeRect(-8, -65, 16, 35);

  // Left Lung Lobes
  ctx.fillStyle = '#f43f5e';
  ctx.strokeStyle = '#fda4af';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -35);
  ctx.bezierCurveTo(-45, -50, -65, -20, -55, 30);
  ctx.bezierCurveTo(-45, 55, -15, 40, -10, -35);
  ctx.fill();
  ctx.stroke();

  // Right Lung Lobes
  ctx.beginPath();
  ctx.moveTo(10, -35);
  ctx.bezierCurveTo(45, -50, 65, -20, 55, 30);
  ctx.bezierCurveTo(45, 55, 15, 40, 10, -35);
  ctx.fill();
  ctx.stroke();

  // Bronchial Tree Branches
  ctx.strokeStyle = '#ffe4e6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -30); ctx.lineTo(-30, 0); ctx.lineTo(-42, -10);
  ctx.moveTo(-30, 0); ctx.lineTo(-38, 20);
  ctx.moveTo(8, -30); ctx.lineTo(30, 0); ctx.lineTo(42, -10);
  ctx.moveTo(30, 0); ctx.lineTo(38, 20);
  ctx.stroke();

  ctx.restore();
};

// 3. BRAIN RENDERER
export const renderBrain: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (glowLevel > 0.1) {
    const glowGrad = ctx.createRadialGradient(0, 0, 30, 0, 0, 90);
    glowGrad.addColorStop(0, `rgba(236, 72, 153, ${0.45 * glowLevel})`);
    glowGrad.addColorStop(1, 'rgba(236, 72, 153, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 90, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cerebrum hemispheres
  ctx.fillStyle = '#f472b6';
  ctx.strokeStyle = '#fbcfe8';
  ctx.lineWidth = 3;

  // Left Hemisphere
  ctx.beginPath();
  ctx.arc(-22, -10, 32, Math.PI * 0.7, Math.PI * 1.8);
  ctx.bezierCurveTo(-55, 15, -30, 45, -5, 35);
  ctx.fill();
  ctx.stroke();

  // Right Hemisphere
  ctx.beginPath();
  ctx.arc(22, -10, 32, Math.PI * 1.2, Math.PI * 0.3);
  ctx.bezierCurveTo(55, 15, 30, 45, 5, 35);
  ctx.fill();
  ctx.stroke();

  // Brainstem
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(-10, 25, 20, 30);
  ctx.strokeRect(-10, 25, 20, 30);

  // Neural Synapse Flashes
  const spark = Math.floor(animTime * 8) % 4;
  ctx.fillStyle = '#38bdf8';
  const sparkCoords = [
    { x: -28, y: -20 },
    { x: 18, y: -15 },
    { x: -12, y: 10 },
    { x: 25, y: 15 },
  ];
  const activeSpark = sparkCoords[spark];
  ctx.beginPath();
  ctx.arc(activeSpark.x, activeSpark.y, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
};

// 4. KIDNEY RENDERER
export const renderKidney: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (glowLevel > 0.1) {
    const glowGrad = ctx.createRadialGradient(0, 0, 30, 0, 0, 85);
    glowGrad.addColorStop(0, `rgba(168, 85, 247, ${0.4 * glowLevel})`);
    glowGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 85, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bean shape
  ctx.beginPath();
  ctx.fillStyle = '#9333ea';
  ctx.strokeStyle = '#e9d5ff';
  ctx.lineWidth = 3;
  ctx.moveTo(0, -50);
  ctx.bezierCurveTo(-55, -45, -55, 45, 0, 50);
  ctx.bezierCurveTo(-15, 20, -15, -20, 0, -50);
  ctx.fill();
  ctx.stroke();

  // Renal Pelvis & Vessels
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-10, -5); ctx.lineTo(-30, -12); ctx.stroke();
  ctx.strokeStyle = '#3b82f6';
  ctx.beginPath(); ctx.moveTo(-10, 5); ctx.lineTo(-32, 8); ctx.stroke();

  ctx.restore();
};

// 5. DNA HELIX RENDERER
export const renderDNA: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (glowLevel > 0.1) {
    const glowGrad = ctx.createRadialGradient(0, 0, 30, 0, 0, 95);
    glowGrad.addColorStop(0, `rgba(34, 211, 238, ${0.4 * glowLevel})`);
    glowGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 95, 0, Math.PI * 2);
    ctx.fill();
  }

  const numNodes = 10;
  const height = 110;
  const rotSpeed = animTime * 3.0;

  for (let i = 0; i < numNodes; i++) {
    const py = -height / 2 + (i / (numNodes - 1)) * height;
    const angle = rotSpeed + i * 0.6;
    const x1 = Math.sin(angle) * 38;
    const x2 = -x1;

    // Base pair rung line
    ctx.strokeStyle = i % 2 === 0 ? '#06b6d4' : '#a855f7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, py);
    ctx.lineTo(x2, py);
    ctx.stroke();

    // Strand 1 Node
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(x1, py, 6, 0, Math.PI * 2);
    ctx.fill();

    // Strand 2 Node
    ctx.fillStyle = '#e879f9';
    ctx.beginPath();
    ctx.arc(x2, py, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
};

// 6. ATOM RENDERER
export const renderAtom: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (glowLevel > 0.1) {
    const glowGrad = ctx.createRadialGradient(0, 0, 30, 0, 0, 95);
    glowGrad.addColorStop(0, `rgba(250, 204, 21, ${0.45 * glowLevel})`);
    glowGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 95, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3 Orbit Rings
  const orbits = [0, Math.PI / 3, (2 * Math.PI) / 3];
  orbits.forEach((rotAngle, idx) => {
    ctx.save();
    ctx.rotate(rotAngle);
    ctx.strokeStyle = `rgba(56, 189, 248, 0.7)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 52, 18, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Orbiting Electron
    const electronAngle = animTime * (3 + idx) + idx;
    const ex = Math.cos(electronAngle) * 52;
    const ey = Math.sin(electronAngle) * 18;

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(ex, ey, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Dense Protons/Neutrons Nucleus
  ctx.fillStyle = '#ef4444';
  ctx.beginPath(); ctx.arc(-5, -5, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3b82f6';
  ctx.beginPath(); ctx.arc(5, -4, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath(); ctx.arc(2, 6, 10, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
};

// 7. PLANET EARTH RENDERER
export const renderPlanet: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Atmosphere Glow
  const glowGrad = ctx.createRadialGradient(0, 0, 42, 0, 0, 68);
  glowGrad.addColorStop(0, `rgba(56, 189, 248, ${0.6 * (glowLevel || 0.5)})`);
  glowGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glowGrad;
  ctx.beginPath(); ctx.arc(0, 0, 68, 0, Math.PI * 2); ctx.fill();

  // Ocean Sphere
  ctx.fillStyle = '#0284c7';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Continent vector shapes moving with rotation
  ctx.save();
  ctx.clip(); // Clip continents inside ocean sphere
  const offsetX = (animTime * 25) % 90;

  ctx.fillStyle = '#22c55e';
  // North America shape
  ctx.beginPath();
  ctx.ellipse(-30 + offsetX, -15, 18, 12, Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();
  // Eurasia shape
  ctx.beginPath();
  ctx.ellipse(25 + offsetX, -10, 24, 15, -Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();
  // South America / Africa shape
  ctx.beginPath();
  ctx.ellipse(-15 + offsetX - 90, 15, 14, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(30 + offsetX - 90, 10, 16, 22, Math.PI / 8, 0, Math.PI * 2);
  ctx.fill();

  // Polar Ice Cap
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath(); ctx.ellipse(0, -42, 28, 8, 0, 0, Math.PI * 2); ctx.fill();

  ctx.restore();

  ctx.restore();
};

// 8. CELL RENDERER
export const renderCell: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (glowLevel > 0.1) {
    const glowGrad = ctx.createRadialGradient(0, 0, 30, 0, 0, 90);
    glowGrad.addColorStop(0, `rgba(16, 185, 129, ${0.45 * glowLevel})`);
    glowGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.fill();
  }

  // Cytoplasm Membrane
  ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Central Nucleus
  ctx.fillStyle = '#8b5cf6';
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(-8, -5, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Nucleolus
  ctx.fillStyle = '#e879f9';
  ctx.beginPath(); ctx.arc(-8, -5, 7, 0, Math.PI * 2); ctx.fill();

  // Mitochondria
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath(); ctx.ellipse(22, 15, 12, 6, Math.PI / 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-20, 22, 10, 5, -Math.PI / 3, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
};

// 9. FLOWER RENDERER
export const renderFlower: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (glowLevel > 0.1) {
    const glowGrad = ctx.createRadialGradient(0, 0, 30, 0, 0, 85);
    glowGrad.addColorStop(0, `rgba(244, 114, 182, ${0.45 * glowLevel})`);
    glowGrad.addColorStop(1, 'rgba(244, 114, 182, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath(); ctx.arc(0, 0, 85, 0, Math.PI * 2); ctx.fill();
  }

  // Stem
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, 50); ctx.stroke();

  // 6 Petals
  const numPetals = 6;
  ctx.fillStyle = '#fb7185';
  ctx.strokeStyle = '#fecdd3';
  ctx.lineWidth = 2;

  for (let i = 0; i < numPetals; i++) {
    const angle = (i * Math.PI * 2) / numPetals + Math.sin(animTime * 2) * 0.05;
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(0, -26, 12, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Center Receptacle
  ctx.fillStyle = '#facc15';
  ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
};

// 10. BOTANICAL LEAF RENDERER
export const renderLeaf: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (glowLevel > 0.1) {
    const glowGrad = ctx.createRadialGradient(0, 0, 30, 0, 0, 85);
    glowGrad.addColorStop(0, `rgba(34, 197, 94, ${0.45 * glowLevel})`);
    glowGrad.addColorStop(1, 'rgba(34, 197, 94, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath(); ctx.arc(0, 0, 85, 0, Math.PI * 2); ctx.fill();
  }

  // Leaf Blade
  ctx.fillStyle = '#16a34a';
  ctx.strokeStyle = '#86efac';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -50);
  ctx.bezierCurveTo(-45, -20, -35, 30, 0, 50);
  ctx.bezierCurveTo(35, 30, 45, -20, 0, -50);
  ctx.fill();
  ctx.stroke();

  // Main Vein
  ctx.strokeStyle = '#bbf7d0';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -45); ctx.lineTo(0, 55); ctx.stroke();

  // Side Veins
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -25); ctx.lineTo(-20, -10);
  ctx.moveTo(0, -25); ctx.lineTo(20, -10);
  ctx.moveTo(0, 0); ctx.lineTo(-24, 15);
  ctx.moveTo(0, 0); ctx.lineTo(24, 15);
  ctx.stroke();

  ctx.restore();
};

// 11. MOLECULE RENDERER
export const renderMolecule: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (glowLevel > 0.1) {
    const glowGrad = ctx.createRadialGradient(0, 0, 30, 0, 0, 90);
    glowGrad.addColorStop(0, `rgba(59, 130, 246, ${0.45 * glowLevel})`);
    glowGrad.addColorStop(1, 'rgba(59, 130, 246, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.fill();
  }

  // H2O Water Molecule
  const oxygenPos = { x: 0, y: -10 };
  const h1Pos = { x: -32, y: 25 };
  const h2Pos = { x: 32, y: 25 };

  // Chemical Bonds
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(oxygenPos.x, oxygenPos.y); ctx.lineTo(h1Pos.x, h1Pos.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(oxygenPos.x, oxygenPos.y); ctx.lineTo(h2Pos.x, h2Pos.y); ctx.stroke();

  // Oxygen Atom (Red)
  ctx.fillStyle = '#ef4444';
  ctx.beginPath(); ctx.arc(oxygenPos.x, oxygenPos.y, 22, 0, Math.PI * 2); ctx.fill();

  // Hydrogen Atoms (White/Blue)
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath(); ctx.arc(h1Pos.x, h1Pos.y, 14, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(h2Pos.x, h2Pos.y, 14, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
};

// 12. BEAKER RENDERER
export const renderBeaker: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (glowLevel > 0.1) {
    const glowGrad = ctx.createRadialGradient(0, 0, 30, 0, 0, 90);
    glowGrad.addColorStop(0, `rgba(168, 85, 247, ${0.45 * glowLevel})`);
    glowGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.fill();
  }

  // Liquid level with animated wave
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-35, 45);
  ctx.lineTo(-20, -10);
  ctx.lineTo(20, -10);
  ctx.lineTo(35, 45);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = '#a855f7';
  ctx.fillRect(-40, 5, 80, 45);

  // Bubbles rising
  const bubbleY1 = 30 - ((animTime * 30) % 35);
  const bubbleY2 = 35 - (((animTime + 0.5) * 25) % 35);
  ctx.fillStyle = '#f3e8ff';
  ctx.beginPath(); ctx.arc(-8, bubbleY1, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(10, bubbleY2, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Erlenmeyer Flask Glass Contour
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-15, -45);
  ctx.lineTo(15, -45);
  ctx.lineTo(15, -25);
  ctx.lineTo(38, 48);
  ctx.lineTo(-38, 48);
  ctx.lineTo(-15, -25);
  ctx.closePath();
  ctx.stroke();

  ctx.restore();
};

// 13. CIRCUIT CHIP RENDERER
export const renderCircuit: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Microchip Body
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#06b6d4';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-40, -40, 80, 80, 10);
  ctx.fill();
  ctx.stroke();

  // PCB Pin Conductors
  ctx.fillStyle = '#f59e0b';
  for (let i = -30; i <= 30; i += 20) {
    ctx.fillRect(i - 4, -48, 8, 8);
    ctx.fillRect(i - 4, 40, 8, 8);
    ctx.fillRect(-48, i - 4, 8, 8);
    ctx.fillRect(40, i - 4, 8, 8);
  }

  // Glowing Core LED
  const pulse = Math.sin(animTime * 5) * 0.2 + 0.8;
  ctx.fillStyle = `rgba(34, 211, 238, ${pulse})`;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
};

// 14. ROCKET RENDERER
export const renderRocket: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Thruster flame animation
  const flameH = Math.sin(animTime * 12) * 10 + 25;
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(-12, 35);
  ctx.lineTo(0, 35 + flameH);
  ctx.lineTo(12, 35);
  ctx.fill();

  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(-6, 35);
  ctx.lineTo(0, 35 + flameH * 0.6);
  ctx.lineTo(6, 35);
  ctx.fill();

  // Rocket Body
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -50);
  ctx.bezierCurveTo(25, -20, 22, 20, 18, 35);
  ctx.lineTo(-18, 35);
  ctx.bezierCurveTo(-22, 20, -25, -20, 0, -50);
  ctx.fill();
  ctx.stroke();

  // Nosecone & Fins
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(0, -50);
  ctx.bezierCurveTo(15, -35, 12, -25, 15, -25);
  ctx.lineTo(-15, -25);
  ctx.bezierCurveTo(-12, -25, -15, -35, 0, -50);
  ctx.fill();

  // Porthole
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath(); ctx.arc(0, -5, 10, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
};

// 15. GEAR RENDERER
export const renderGear: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(animTime * 1.5);

  ctx.fillStyle = '#64748b';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;

  // Gear Teeth
  const numTeeth = 8;
  const outerR = 42;
  const innerR = 30;

  ctx.beginPath();
  for (let i = 0; i < numTeeth; i++) {
    const angle1 = (i * 2 * Math.PI) / numTeeth;
    const angle2 = ((i + 0.4) * 2 * Math.PI) / numTeeth;
    const angle3 = ((i + 0.6) * 2 * Math.PI) / numTeeth;
    const angle4 = ((i + 1) * 2 * Math.PI) / numTeeth;

    ctx.lineTo(Math.cos(angle1) * innerR, Math.sin(angle1) * innerR);
    ctx.lineTo(Math.cos(angle2) * outerR, Math.sin(angle2) * outerR);
    ctx.lineTo(Math.cos(angle3) * outerR, Math.sin(angle3) * outerR);
    ctx.lineTo(Math.cos(angle4) * innerR, Math.sin(angle4) * innerR);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center hole
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
};

// 16. ART BRUSH RENDERER
export const renderBrush: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-Math.PI / 4);

  // Wooden Handle
  ctx.fillStyle = '#d97706';
  ctx.fillRect(-6, -45, 12, 60);

  // Metal Ferrule
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(-8, 15, 16, 15);

  // Paint Bristles
  const colorHue = (animTime * 60) % 360;
  ctx.fillStyle = `hsl(${colorHue}, 90%, 60%)`;
  ctx.beginPath();
  ctx.moveTo(-8, 30);
  ctx.bezierCurveTo(-10, 45, 0, 55, 0, 55);
  ctx.bezierCurveTo(0, 55, 10, 45, 8, 30);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
};

// 17. SHAPE CRYSTAL RENDERER
export const renderShape: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const bob = Math.sin(animTime * 3) * 6;
  ctx.translate(0, bob);

  // Polygon Crystal
  ctx.fillStyle = '#ec4899';
  ctx.strokeStyle = '#fbcfe8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.lineTo(35, -10);
  ctx.lineTo(25, 35);
  ctx.lineTo(-25, 35);
  ctx.lineTo(-35, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
};

// 18. ANIMAL AVATAR RENDERER
export const renderAnimal: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Cute Elephant Face
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath(); ctx.arc(0, 0, 35, 0, Math.PI * 2); ctx.fill();

  // Big Ears
  ctx.fillStyle = '#7dd3fc';
  ctx.beginPath(); ctx.arc(-35, -10, 20, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(35, -10, 20, 0, Math.PI * 2); ctx.fill();

  // Eyes & Trunk
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(-12, -8, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(12, -8, 5, 0, Math.PI * 2); ctx.fill();

  // Trunk wave
  const trunkW = Math.sin(animTime * 4) * 8;
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.quadraticCurveTo(trunkW, 25, trunkW + 5, 40);
  ctx.stroke();

  ctx.restore();
};

// 19. STAR RENDERER
export const renderStar: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(Math.sin(animTime * 2) * 0.2);

  ctx.fillStyle = '#f59e0b';
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 3;

  const points = 5;
  const outerR = 40;
  const innerR = 18;

  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / points - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
};

// 20. CUBE BLOCK RENDERER
export const renderCube: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Isometric 3D Cube
  // Top Face
  ctx.fillStyle = '#a855f7';
  ctx.beginPath();
  ctx.moveTo(0, -30); ctx.lineTo(30, -15); ctx.lineTo(0, 0); ctx.lineTo(-30, -15);
  ctx.closePath(); ctx.fill();

  // Left Face
  ctx.fillStyle = '#7e22ce';
  ctx.beginPath();
  ctx.moveTo(-30, -15); ctx.lineTo(0, 0); ctx.lineTo(0, 30); ctx.lineTo(-30, 15);
  ctx.closePath(); ctx.fill();

  // Right Face
  ctx.fillStyle = '#9333ea';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(30, -15); ctx.lineTo(30, 15); ctx.lineTo(0, 30);
  ctx.closePath(); ctx.fill();

  ctx.restore();
};

// 21. MICROSCOPE LENS RENDERER
export const renderMicroscope: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Lens Tube
  ctx.fillStyle = '#334155';
  ctx.fillRect(-15, -40, 30, 50);

  // Eyepiece Ring
  ctx.fillStyle = '#10b981';
  ctx.beginPath(); ctx.arc(0, -40, 20, 0, Math.PI * 2); ctx.fill();

  // Glass Lens Glow
  ctx.fillStyle = 'rgba(52, 211, 153, 0.4)';
  ctx.beginPath(); ctx.arc(0, 10, 22, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
};

// PRESCHOOL OBJECT RENDERERS (Ages 3-6)

export const renderApple: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const floatY = Math.sin(animTime * 3) * 4;
  ctx.translate(0, floatY);

  if (glowLevel > 0.1) {
    const glowGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, 75);
    glowGrad.addColorStop(0, `rgba(239, 68, 68, ${0.5 * glowLevel})`);
    glowGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath(); ctx.arc(0, 0, 75, 0, Math.PI * 2); ctx.fill();
  }

  // Red Apple Body
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.bezierCurveTo(-40, -45, -50, 10, -25, 40);
  ctx.bezierCurveTo(-10, 50, 10, 50, 25, 40);
  ctx.bezierCurveTo(50, 10, 40, -45, 0, -10);
  ctx.fill();
  ctx.stroke();

  // Stem & Green Leaf
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(-2, -35); ctx.stroke();

  ctx.fillStyle = '#22c55e';
  ctx.beginPath(); ctx.ellipse(12, -30, 12, 6, Math.PI / 4, 0, Math.PI * 2); ctx.fill();

  // Highlight
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath(); ctx.ellipse(-18, -10, 8, 16, Math.PI / 6, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
};

export const renderBanana: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const floatY = Math.sin(animTime * 3 + 1) * 4;
  ctx.translate(0, floatY);

  if (glowLevel > 0.1) {
    const glowGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, 75);
    glowGrad.addColorStop(0, `rgba(250, 204, 21, ${0.5 * glowLevel})`);
    glowGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath(); ctx.arc(0, 0, 75, 0, Math.PI * 2); ctx.fill();
  }

  // Yellow Banana
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-45, -25);
  ctx.quadraticCurveTo(0, 45, 45, -25);
  ctx.quadraticCurveTo(0, 25, -45, -25);
  ctx.fill();
  ctx.stroke();

  // Stem tips
  ctx.fillStyle = '#15803d';
  ctx.fillRect(-48, -28, 8, 6);
  ctx.fillRect(40, -28, 8, 6);

  ctx.restore();
};

export const renderOrange: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (glowLevel > 0.1) {
    const glowGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, 75);
    glowGrad.addColorStop(0, `rgba(249, 115, 22, ${0.5 * glowLevel})`);
    glowGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath(); ctx.arc(0, 0, 75, 0, Math.PI * 2); ctx.fill();
  }

  ctx.fillStyle = '#f97316';
  ctx.strokeStyle = '#ea580c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Green Leaf
  ctx.fillStyle = '#22c55e';
  ctx.beginPath(); ctx.ellipse(8, -42, 12, 6, -Math.PI / 6, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
};

export const renderBear: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bounce = Math.abs(Math.sin(animTime * 4)) * 5;
  ctx.translate(0, -bounce);

  // Ears
  ctx.fillStyle = '#b45309';
  ctx.beginPath(); ctx.arc(-32, -28, 16, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(32, -28, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath(); ctx.arc(-32, -28, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(32, -28, 8, 0, Math.PI * 2); ctx.fill();

  // Head
  ctx.fillStyle = '#d97706';
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Snout
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath(); ctx.ellipse(0, 10, 18, 12, 0, 0, Math.PI * 2); ctx.fill();

  // Nose & Eyes
  ctx.fillStyle = '#451a03';
  ctx.beginPath(); ctx.ellipse(0, 6, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-14, -8, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(14, -8, 5, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
};

export const renderBunny: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Bunny Ears
  ctx.fillStyle = '#f472b6';
  ctx.beginPath(); ctx.ellipse(-16, -42, 10, 26, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(16, -42, 10, 26, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fce7f3';
  ctx.beginPath(); ctx.ellipse(-16, -42, 5, 18, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(16, -42, 5, 18, 0.2, 0, Math.PI * 2); ctx.fill();

  // Head
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Eyes & Pink Nose
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(-12, -6, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(12, -6, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ec4899';
  ctx.beginPath(); ctx.ellipse(0, 4, 5, 4, 0, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
};

export const renderCircle: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
};

export const renderSquare: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#a855f7'; ctx.strokeStyle = '#7e22ce'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(-36, -36, 72, 72, 12); ctx.fill(); ctx.stroke();
  ctx.restore();
};

export const renderTriangle: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#22c55e'; ctx.strokeStyle = '#15803d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -42); ctx.lineTo(38, 32); ctx.lineTo(-38, 32); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();
};

export const renderCar: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  // Car Body
  ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-45, -10, 90, 32, 8); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-25, -30, 50, 22, 6); ctx.fill(); ctx.stroke();
  // Wheels
  ctx.fillStyle = '#1e293b';
  ctx.beginPath(); ctx.arc(-26, 22, 12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(26, 22, 12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

export const renderNumber1: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#f59e0b'; ctx.font = '900 64px "Playfair Display", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('1', 0, 0); ctx.restore();
};

export const renderNumber2: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#06b6d4'; ctx.font = '900 64px "Playfair Display", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('2', 0, 0); ctx.restore();
};

export const renderNumber3: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#ec4899'; ctx.font = '900 64px "Playfair Display", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('3', 0, 0); ctx.restore();
};

export const renderNumber4: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#8b5cf6'; ctx.font = '900 64px "Playfair Display", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('4', 0, 0); ctx.restore();
};

export const renderNumber5: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#10b981'; ctx.font = '900 64px "Playfair Display", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('5', 0, 0); ctx.restore();
};

export const renderStrawberry: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 38);
  ctx.bezierCurveTo(-42, 10, -42, -30, 0, -22);
  ctx.bezierCurveTo(42, -30, 42, 10, 0, 38);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fef08a';
  const seeds = [[-12, -10], [12, -10], [-20, 8], [0, 10], [20, 8], [-10, 24], [10, 24]];
  seeds.forEach(([sx, sy]) => {
    ctx.beginPath(); ctx.ellipse(sx, sy, 2, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(-18, -36); ctx.lineTo(-6, -26);
  ctx.lineTo(0, -40); ctx.lineTo(6, -26);
  ctx.lineTo(18, -36); ctx.closePath();
  ctx.fill();
  ctx.restore();
};

export const renderCarrot: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#f97316'; ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, -20);
  ctx.quadraticCurveTo(0, -25, 18, -20);
  ctx.quadraticCurveTo(8, 20, 0, 42);
  ctx.quadraticCurveTo(-8, 20, -18, -20);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#c2410c'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(2, -5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-2, 5); ctx.lineTo(10, 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 18); ctx.lineTo(4, 20); ctx.stroke();
  ctx.fillStyle = '#16a34a'; ctx.strokeStyle = '#15803d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(-10, -32, 6, 16, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -36, 6, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(10, -32, 6, 16, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
};

export const renderDuck: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  const floatY = Math.sin(animTime * 3.5) * 3;
  ctx.translate(0, floatY);
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 24, 38, 8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#eab308'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(-6, 8, 26, 18, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-28, 4); ctx.lineTo(-38, -6); ctx.lineTo(-24, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#eab308';
  ctx.beginPath(); ctx.ellipse(-8, 10, 14, 9, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.beginPath(); ctx.arc(14, -12, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f97316'; ctx.strokeStyle = '#c2410c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(30, -10, 10, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(18, -16, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(19, -17, 1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

export const renderPuppy: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#451a03'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(-32, -2, 12, 22, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(32, -2, 12, 22, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d97706'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath(); ctx.ellipse(0, 12, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath(); ctx.ellipse(0, 6, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath(); ctx.ellipse(0, 20, 5, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(-14, -8, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(14, -8, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-13, -9, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(15, -9, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

export const renderCat: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#f97316'; ctx.strokeStyle = '#c2410c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-32, -10); ctx.lineTo(-24, -38); ctx.lineTo(-8, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(32, -10); ctx.lineTo(24, -38); ctx.lineTo(8, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fbcfe8';
  ctx.beginPath(); ctx.moveTo(-28, -12); ctx.lineTo(-22, -32); ctx.lineTo(-12, -24); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(28, -12); ctx.lineTo(22, -32); ctx.lineTo(12, -24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fb923c'; ctx.strokeStyle = '#c2410c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff7ed';
  ctx.beginPath(); ctx.ellipse(0, 8, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(-4, 0); ctx.lineTo(4, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#22c55e';
  ctx.beginPath(); ctx.ellipse(-12, -6, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(12, -6, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.ellipse(-12, -6, 2, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(12, -6, 2, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-16, 8); ctx.lineTo(-38, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-16, 12); ctx.lineTo(-36, 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, 8); ctx.lineTo(38, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, 12); ctx.lineTo(36, 14); ctx.stroke();
  ctx.restore();
};

export const renderEye: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-44, 0);
  ctx.quadraticCurveTo(0, -32, 44, 0);
  ctx.quadraticCurveTo(0, 32, -44, 0);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0284c7'; ctx.strokeStyle = '#0369a1'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-4, -4, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4, 4, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-30, -18); ctx.lineTo(-36, -26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-12, -26); ctx.lineTo(-14, -35); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -26); ctx.lineTo(14, -35); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30, -18); ctx.lineTo(36, -26); ctx.stroke();
  ctx.restore();
};

export const renderEar: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#fca5a5'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-16, -36);
  ctx.bezierCurveTo(36, -42, 38, 22, 10, 38);
  ctx.bezierCurveTo(-18, 42, -22, 20, -18, -10);
  ctx.bezierCurveTo(-16, -26, -20, -32, -16, -36);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#f87171'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(4, -10, 16, Math.PI * 0.8, Math.PI * 1.8); ctx.stroke();
  ctx.beginPath(); ctx.arc(8, 8, 10, Math.PI * 0.2, Math.PI * 1.2); ctx.stroke();
  ctx.restore();
};

export const renderHand: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#fed7aa'; ctx.strokeStyle = '#f97316'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-22, 10); ctx.quadraticCurveTo(-38, 0, -32, -14); ctx.quadraticCurveTo(-24, -12, -18, -2);
  ctx.lineTo(-16, -38); ctx.quadraticCurveTo(-10, -42, -4, -38); ctx.lineTo(-4, -10);
  ctx.lineTo(-2, -44); ctx.quadraticCurveTo(4, -48, 10, -44); ctx.lineTo(10, -10);
  ctx.lineTo(12, -38); ctx.quadraticCurveTo(18, -42, 22, -38); ctx.lineTo(22, -6);
  ctx.lineTo(24, -26); ctx.quadraticCurveTo(30, -28, 34, -24); ctx.lineTo(30, 8);
  ctx.quadraticCurveTo(24, 38, 0, 38); ctx.quadraticCurveTo(-24, 38, -22, 10);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-14, 4); ctx.quadraticCurveTo(0, 14, 18, 6); ctx.stroke();
  ctx.restore();
};

export const renderSmile: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#eab308'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-14, -8, 6, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(14, -8, 6, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 6, 20, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath(); ctx.arc(0, 18, 10, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
  ctx.beginPath(); ctx.arc(-22, 4, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(22, 4, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

export const renderSun: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  const rot = animTime * 0.5;
  ctx.rotate(rot);
  ctx.fillStyle = '#fbbf24';
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-6, -26); ctx.lineTo(0, -44); ctx.lineTo(6, -26);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.rotate(-rot);
  ctx.fillStyle = '#1e293b';
  ctx.beginPath(); ctx.arc(-8, -4, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -4, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, 4, 8, 0, Math.PI); ctx.stroke();
  ctx.restore();
};

export const renderCloud: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#f0f9ff'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-20, 10, 18, Math.PI * 0.7, Math.PI * 1.8);
  ctx.arc(-6, -10, 22, Math.PI * 0.9, Math.PI * 2.1);
  ctx.arc(20, -2, 18, Math.PI * 1.3, Math.PI * 2.5);
  ctx.arc(24, 14, 14, Math.PI * 1.7, Math.PI * 2.8);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();
};

export const renderRainDrop: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -36);
  ctx.bezierCurveTo(-28, 4, -28, 28, 0, 28);
  ctx.bezierCurveTo(28, 28, 28, 4, 0, -36);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.beginPath(); ctx.ellipse(-8, 8, 4, 10, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

export const renderTree: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#451a03'; ctx.lineWidth = 3;
  ctx.fillRect(-10, 2, 20, 36); ctx.strokeRect(-10, 2, 20, 36);
  ctx.fillStyle = '#22c55e'; ctx.strokeStyle = '#15803d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-16, -6, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(16, -6, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -26, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath(); ctx.arc(-12, -22, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(14, -18, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -34, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

export const renderBoat: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  const rock = Math.sin(animTime * 3) * 0.08;
  ctx.rotate(rock);
  ctx.fillStyle = '#0284c7';
  ctx.beginPath(); ctx.ellipse(0, 24, 40, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b45309'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-36, 6); ctx.lineTo(36, 6); ctx.lineTo(24, 24); ctx.lineTo(-24, 24); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#451a03'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -38); ctx.stroke();
  ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(2, -36); ctx.lineTo(28, -12); ctx.lineTo(2, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(-12, -32); ctx.lineTo(0, -26); ctx.closePath(); ctx.fill();
  ctx.restore();
};

export const renderPlane: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 0, 42, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f1f5f9'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(-18, -34); ctx.lineTo(4, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(-18, 34); ctx.lineTo(4, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath(); ctx.moveTo(-32, -2); ctx.lineTo(-44, -22); ctx.lineTo(-24, -2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.ellipse(22, -2, 8, 6, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

export const renderBus: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-42, -22, 84, 42, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 1.5;
  [-28, -10, 8, 26].forEach((wx) => {
    ctx.fillRect(wx, -14, 12, 12); ctx.strokeRect(wx, -14, 12, 12);
  });
  ctx.fillStyle = '#1e293b';
  ctx.beginPath(); ctx.arc(-22, 20, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(22, 20, 10, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

export const renderTrain: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-20, -16, 56, 32, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3b82f6';
  ctx.beginPath(); ctx.roundRect(-36, -32, 24, 48, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(20, -28, 10, 14);
  ctx.fillStyle = 'rgba(241, 245, 249, 0.8)';
  ctx.beginPath(); ctx.arc(28, -36, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(36, -44, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath(); ctx.arc(-24, 18, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 18, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(24, 18, 11, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

export const renderSteth: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -32); ctx.quadraticCurveTo(-28, 0, 0, 24); ctx.quadraticCurveTo(28, 0, 16, -32);
  ctx.stroke();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath(); ctx.arc(-16, -32, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(16, -32, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 24, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath(); ctx.arc(0, 24, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

export const renderBowl: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#ec4899'; ctx.strokeStyle = '#be185d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -6, 36, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fce7f3'; ctx.strokeStyle = '#be185d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, -6, 36, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
};

export const renderSoap: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#a5f3fc'; ctx.strokeStyle = '#0891b2'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-32, -18, 64, 36, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(-18, -20, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(22, -16, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(10, -26, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
};

export const renderShirt: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#3b82f6'; ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-16, -32); ctx.lineTo(-38, -18); ctx.lineTo(-30, -2); ctx.lineTo(-24, -8);
  ctx.lineTo(-24, 32); ctx.lineTo(24, 32); ctx.lineTo(24, -8);
  ctx.lineTo(30, -2); ctx.lineTo(38, -18); ctx.lineTo(16, -32);
  ctx.quadraticCurveTo(0, -18, -16, -32);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#1e40af'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -32, 16, 0, Math.PI); ctx.stroke();
  ctx.restore();
};

export const renderBook: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#8b5cf6'; ctx.strokeStyle = '#6d28d9'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-42, -26, 84, 52, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-38, -22, 35, 44, 4); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(3, -22, 35, 44, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath(); ctx.fillRect(-2, -22, 5, 30);
  ctx.restore();
};

export const renderLetterA: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#ef4444'; ctx.font = '900 68px "Playfair Display", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
  ctx.fillText('A', 0, 0); ctx.restore();
};

export const renderLetterB: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#3b82f6'; ctx.font = '900 68px "Playfair Display", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
  ctx.fillText('B', 0, 0); ctx.restore();
};

export const renderLetterC: ObjectRenderer = ({ ctx, x, y, scale, animTime, glowLevel }) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#10b981'; ctx.font = '900 68px "Playfair Display", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
  ctx.fillText('C', 0, 0); ctx.restore();
};

// RENDERER REGISTRY LOOKUP MAP
export const RENDERER_REGISTRY: Record<SupportedObjectType, ObjectRenderer> = {
  apple: renderApple,
  banana: renderBanana,
  orange: renderOrange,
  strawberry: renderStrawberry,
  carrot: renderCarrot,
  bear: renderBear,
  bunny: renderBunny,
  duck: renderDuck,
  puppy: renderPuppy,
  cat: renderCat,
  circle: renderCircle,
  square: renderSquare,
  triangle: renderTriangle,
  star: renderStar,
  heart: renderHeart,
  diamond: renderSquare,
  palette: renderBrush,
  crayon: renderBrush,
  paint_splash: renderBrush,
  brush: renderBrush,
  number_1: renderNumber1,
  number_2: renderNumber2,
  number_3: renderNumber3,
  number_4: renderNumber4,
  number_5: renderNumber5,
  car: renderCar,
  bus: renderBus,
  boat: renderBoat,
  train: renderTrain,
  plane: renderPlane,
  cloud: renderCloud,
  sun: renderSun,
  rain_drop: renderRainDrop,
  tree: renderTree,
  flower: renderFlower,
  leaf: renderLeaf,
  eye: renderEye,
  hand: renderHand,
  ear: renderEar,
  smile: renderSmile,
  bowl: renderBowl,
  soap: renderSoap,
  shirt: renderShirt,
  cube: renderCube,
  rocket: renderRocket,
  planet: renderPlanet,
  atom: renderAtom,
  gear: renderGear,
  lungs: renderLungs,
  brain: renderBrain,
  kidney: renderKidney,
  dna: renderDNA,
  cell: renderCell,
  molecule: renderMolecule,
  beaker: renderBeaker,
  steth: renderSteth,
  book: renderBook,
  letterA: renderLetterA,
  letterB: renderLetterB,
  letterC: renderLetterC,
  water: renderRainDrop,
  cow: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'cow' }),
  pig: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'pig' }),
  lion: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'lion' }),
  elephant: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'elephant' }),
  fish: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'fish' }),
  frog: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'frog' }),
  bee: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'bee' }),
  butterfly: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'butterfly' }),
  dinosaur: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'dinosaur' }),
  pizza: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'pizza' }),
  cookie: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'cookie' }),
  cake: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'cake' }),
  milk: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'milk' }),
  pencil: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'pencil' }),
  scissors: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'scissors' }),
  backpack: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'backpack' }),
  globe: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'globe' }),
  magnet: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'magnet' }),
  clock: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'clock' }),
  balloon: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'balloon' }),
  sprout: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'sprout' }),
  recycle: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'recycle' }),
  robot: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'robot' }),
  flag: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'flag' }),
  crown: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'crown' }),
  coin: (ctx) => renderSmartDynamicObject({ ...ctx, rawType: 'coin' }),
};

export const EMOJI_MAP: Record<string, string> = {
  cow: '🐮',
  pig: '🐷',
  lion: '🦁',
  elephant: '🐘',
  fish: '🐟',
  shark: '🦈',
  whale: '🐋',
  frog: '🐸',
  chick: '🐥',
  chicken: '🐔',
  bee: '🐝',
  butterfly: '🦋',
  ladybug: '🐞',
  dinosaur: '🦖',
  dino: '🦖',
  spider: '🕷️',
  crab: '🦀',
  turtle: '🐢',
  bird: '🐦',
  owl: '🦉',
  rabbit: '🐰',
  bunny: '🐰',
  monkey: '🐵',
  bear: '🐻',
  dog: '🐶',
  puppy: '🐶',
  cat: '🐱',
  kitten: '🐱',
  apple: '🍎',
  banana: '🍌',
  orange: '🍊',
  strawberry: '🍓',
  carrot: '🥕',
  pizza: '🍕',
  cookie: '🍪',
  cake: '🎂',
  milk: '🥛',
  cheese: '🧀',
  bread: '🍞',
  ice_cream: '🍦',
  icecream: '🍦',
  juice: '🧃',
  water: '💧',
  soup: '🍲',
  salad: '🥗',
  candy: '🍬',
  pencil: '✏️',
  scissors: '✂️',
  backpack: '🎒',
  ruler: '📏',
  globe: '🌍',
  book: '📖',
  paper: '📄',
  paint: '🎨',
  palette: '🎨',
  crayon: '🖍️',
  brush: '🖌️',
  magnet: '🧲',
  microscope: '🔬',
  flashlight: '🔦',
  tree: '🌳',
  flower: '🌸',
  leaf: '🍃',
  sun: '☀️',
  cloud: '☁️',
  rain: '🌧️',
  drop: '💧',
  star: '🌟',
  moon: '🌙',
  planet: '🪐',
  rocket: '🚀',
  atom: '⚛️',
  dna: '🧬',
  cell: '🦠',
  molecule: '🧪',
  beaker: '🧪',
  sprout: '🌱',
  seed: '🌰',
  clock: '⏰',
  calendar: '📅',
  flag: '🚩',
  crown: '👑',
  gem: '💎',
  coin: '🪙',
  guitar: '🎸',
  drum: '🥁',
  bell: '🔔',
  sock: '🧦',
  shoe: '👟',
  hat: '🎩',
  shirt: '👕',
  pants: '👖',
  balloon: '🎈',
  robot: '🤖',
  umbrella: '☂️',
  soap: '🧼',
  bowl: '🥣',
  recycle: '♻️',
  recycling: '♻️',
  trash: '🗑️',
  garbage: '🗑️',
  plastic: '🧴',
  glass: '🍾',
  metal: '🥫',
  car: '🚗',
  bus: '🚌',
  boat: '⛵',
  train: '🚂',
  plane: '✈️',
  truck: '🚚',
  steth: '🩺',
  hospital: '🏥',
};

export function renderSmartDynamicObject({
  ctx,
  x,
  y,
  scale,
  rawType,
}: ObjectRenderContext & { rawType?: string }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const key = String(rawType || '').toLowerCase();
  let matchedEmoji = '';

  for (const [kw, emoji] of Object.entries(EMOJI_MAP)) {
    if (key.includes(kw)) {
      matchedEmoji = emoji;
      break;
    }
  }

  // Soft glowing radial background
  const glowGrad = ctx.createRadialGradient(0, 0, 15, 0, 0, 65);
  glowGrad.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
  glowGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 65, 0, Math.PI * 2);
  ctx.fill();

  // White circular badge container
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (matchedEmoji) {
    ctx.font = '46px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(matchedEmoji, 0, 2);
  } else {
    // Dynamic Letter Fallback
    const labelChar = (key.charAt(0) || '★').toUpperCase();
    ctx.fillStyle = '#0284c7';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelChar, 0, 2);
  }

  ctx.restore();
}

export function normalizeObjectType(rawType: string): SupportedObjectType {
  if (!rawType) return 'star';
  const t = String(rawType).toLowerCase().trim().replace(/[^a-z0-9_]/g, '');

  if (t in RENDERER_REGISTRY) {
    return t as SupportedObjectType;
  }

  // Smart Alias Mapping for any custom or AI-generated object types
  if (t.includes('cow')) return 'cow';
  if (t.includes('pig')) return 'pig';
  if (t.includes('lion')) return 'lion';
  if (t.includes('eleph')) return 'elephant';
  if (t.includes('fish') || t.includes('shark') || t.includes('whale')) return 'fish';
  if (t.includes('frog')) return 'frog';
  if (t.includes('bee')) return 'bee';
  if (t.includes('butterfl')) return 'butterfly';
  if (t.includes('dino')) return 'dinosaur';
  if (t.includes('pizza')) return 'pizza';
  if (t.includes('cookie')) return 'cookie';
  if (t.includes('cake')) return 'cake';
  if (t.includes('milk')) return 'milk';
  if (t.includes('pencil')) return 'pencil';
  if (t.includes('scissor')) return 'scissors';
  if (t.includes('backpack') || t.includes('bag')) return 'backpack';
  if (t.includes('globe')) return 'globe';
  if (t.includes('magnet')) return 'magnet';
  if (t.includes('clock')) return 'clock';
  if (t.includes('balloon')) return 'balloon';
  if (t.includes('sprout') || t.includes('seed')) return 'sprout';
  if (t.includes('recycle') || t.includes('trash') || t.includes('paper') || t.includes('plastic')) return 'recycle';
  if (t.includes('robot')) return 'robot';
  if (t.includes('flag')) return 'flag';
  if (t.includes('crown')) return 'crown';
  if (t.includes('coin') || t.includes('gold')) return 'coin';

  if (t.includes('strawberry') || t.includes('berry')) return 'strawberry';
  if (t.includes('apple') || t.includes('fruit')) return 'apple';
  if (t.includes('banana')) return 'banana';
  if (t.includes('orange') || t.includes('citrus')) return 'orange';
  if (t.includes('carrot') || t.includes('veg')) return 'carrot';
  if (t.includes('bear')) return 'bear';
  if (t.includes('bunny') || t.includes('rabbit')) return 'bunny';
  if (t.includes('duck') || t.includes('bird') || t.includes('chick')) return 'duck';
  if (t.includes('puppy') || t.includes('dog')) return 'puppy';
  if (t.includes('cat') || t.includes('kitten')) return 'cat';
  if (t.includes('bus')) return 'bus';
  if (t.includes('boat') || t.includes('ship')) return 'boat';
  if (t.includes('plane') || t.includes('aircraft')) return 'plane';
  if (t.includes('train')) return 'train';
  if (t.includes('car') || t.includes('vehicle') || t.includes('truck')) return 'car';
  if (t.includes('rocket') || t.includes('cone')) return 'rocket';
  if (t.includes('planet') || t.includes('moon')) return 'planet';
  if (t.includes('sun')) return 'sun';
  if (t.includes('cloud')) return 'cloud';
  if (t.includes('drop') || t.includes('water') || t.includes('rain')) return 'rain_drop';
  if (t.includes('tree')) return 'tree';
  if (t.includes('flower') || t.includes('bloom')) return 'flower';
  if (t.includes('leaf') || t.includes('plant')) return 'leaf';
  if (t.includes('heart')) return 'heart';
  if (t.includes('brain')) return 'brain';
  if (t.includes('lung')) return 'lungs';
  if (t.includes('eye')) return 'eye';
  if (t.includes('ear')) return 'ear';
  if (t.includes('hand') || t.includes('arm') || t.includes('leg') || t.includes('palm')) return 'hand';
  if (t.includes('smile') || t.includes('face') || t.includes('head')) return 'smile';
  if (t.includes('soap') || t.includes('wash') || t.includes('clean')) return 'soap';
  if (t.includes('shirt') || t.includes('cloth')) return 'shirt';
  if (t.includes('bowl') || t.includes('plate')) return 'bowl';
  if (t.includes('steth') || t.includes('med') || t.includes('doctor')) return 'steth';
  if (t.includes('book') || t.includes('note') || t.includes('read')) return 'book';
  if (t.includes('let_a') || t.includes('lettera') || t.includes('letter_a')) return 'letterA';
  if (t.includes('let_b') || t.includes('letterb') || t.includes('letter_b')) return 'letterB';
  if (t.includes('let_c') || t.includes('letterc') || t.includes('letter_c')) return 'letterC';
  if (t.includes('num') || t.includes('count') || t.includes('digit') || t.includes('one')) return 'number_1';
  if (t.includes('two')) return 'number_2';
  if (t.includes('three')) return 'number_3';
  if (t.includes('four')) return 'number_4';
  if (t.includes('five')) return 'number_5';
  if (t.includes('circle')) return 'circle';
  if (t.includes('square') || t.includes('cube')) return 'square';
  if (t.includes('triangle')) return 'triangle';

  return t as SupportedObjectType;
}

export function getObjectRenderer(type: string): ObjectRenderer {
  const normType = normalizeObjectType(type);
  if (RENDERER_REGISTRY[normType]) {
    return RENDERER_REGISTRY[normType];
  }
  return (ctx) => renderSmartDynamicObject({ ...ctx, rawType: type || normType });
}

