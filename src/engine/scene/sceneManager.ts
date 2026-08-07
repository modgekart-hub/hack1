import { EnvironmentType } from '../types/mission';

export function renderEnvironmentBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  environment: EnvironmentType,
  animTime: number
) {
  ctx.save();

  switch (environment) {
    case 'medical_lab': {
      // Dark slate medical grid with vital monitor ECG waves
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(1, '#020617');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Grid lines
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 60) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
      }
      for (let y = 0; y < height; y += 60) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
      }

      // ECG Line at bottom
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.3)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const ecgY = height - 40;
      ctx.moveTo(0, ecgY);
      for (let x = 0; x < width; x += 10) {
        let wave = 0;
        const phase = (x - animTime * 120) % 300;
        if (phase > 100 && phase < 110) wave = -25;
        if (phase >= 110 && phase < 125) wave = 35;
        if (phase >= 125 && phase < 135) wave = -10;
        ctx.lineTo(x, ecgY + wave);
      }
      ctx.stroke();
      break;
    }

    case 'space_observatory':
    case 'deep_space': {
      // Deep space starfield with glowing nebula
      const grad = ctx.createRadialGradient(width / 2, height / 2, 100, width / 2, height / 2, width);
      grad.addColorStop(0, '#1e1b4b');
      grad.addColorStop(0.6, '#0f172a');
      grad.addColorStop(1, '#020617');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Stars
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 40; i++) {
        const sx = ((i * 137) % width);
        const sy = ((i * 269) % height);
        const alpha = Math.sin(animTime * 2 + i) * 0.4 + 0.6;
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3) + 1, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'microscope_lab': {
      // Cellular microscope green grid
      const grad = ctx.createRadialGradient(width / 2, height / 2, 50, width / 2, height / 2, width * 0.7);
      grad.addColorStop(0, '#022c22');
      grad.addColorStop(1, '#020617');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Concentric microscope target reticle
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(width / 2, height / 2, 180, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(width / 2, height / 2, 320, 0, Math.PI * 2); ctx.stroke();
      break;
    }

    case 'chemistry_bench': {
      // Dark cyan science bench
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#111827');
      grad.addColorStop(1, '#0f172a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Subtle bench reflection lines
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.15)';
      ctx.lineWidth = 1.5;
      for (let y = 100; y < height; y += 80) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
      }
      break;
    }

    case 'jungle_temple': {
      // Lush botanical forest temple
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#064e3b');
      grad.addColorStop(1, '#022c22');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Floating golden spores/pollen
      for (let i = 0; i < 25; i++) {
        const px = ((i * 197 + animTime * 20) % width);
        const py = ((i * 143 + Math.sin(animTime + i) * 30) % height);
        ctx.fillStyle = `rgba(250, 204, 21, ${0.3 + Math.sin(animTime * 2 + i) * 0.2})`;
        ctx.beginPath();
        ctx.arc(px, py, (i % 4) + 2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'ocean_depths': {
      // Deep blue aquatic abyss
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#0c4a6e');
      grad.addColorStop(1, '#030712');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Rising sea bubbles
      for (let i = 0; i < 30; i++) {
        const bx = ((i * 113) % width);
        const by = height - (((i * 97 + animTime * 45) % height));
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.25 + (i % 3) * 0.15})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(bx, by, (i % 5) + 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'nursery_wonderland':
    case 'enchanted_forest': {
      // Cheerful pastel sky with floating rainbow bubbles for preschool children
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#fef08a'); // Soft pastel yellow
      grad.addColorStop(0.5, '#bae6fd'); // Sky blue
      grad.addColorStop(1, '#fbcfe8'); // Gentle pink
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Floating colorful bubbles and sparkles
      for (let i = 0; i < 24; i++) {
        const bx = ((i * 157 + Math.sin(animTime + i) * 25) % width);
        const by = height - (((i * 83 + animTime * 40) % height));
        ctx.fillStyle = `hsla(${(i * 45) % 360}, 85%, 65%, 0.35)`;
        ctx.beginPath();
        ctx.arc(bx, by, (i % 6) + 10, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'rainbow_art_studio': {
      const grad = ctx.createRadialGradient(width / 2, height / 2, 80, width / 2, height / 2, width);
      grad.addColorStop(0, '#fce7f3');
      grad.addColorStop(0.6, '#e0e7ff');
      grad.addColorStop(1, '#ddd6fe');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Floating paint drops
      for (let i = 0; i < 20; i++) {
        const px = ((i * 131) % width);
        const py = ((i * 211 + Math.cos(animTime + i) * 15) % height);
        ctx.fillStyle = `hsla(${(i * 55 + animTime * 15) % 360}, 90%, 65%, 0.4)`;
        ctx.beginPath();
        ctx.arc(px, py, (i % 4) + 6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'playful_farm':
    case 'fruit_garden':
    case 'daily_village': {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#7dd3fc'); // Sky blue
      grad.addColorStop(0.6, '#fef08a'); // Sunlight
      grad.addColorStop(1, '#86efac'); // Meadow green
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case 'ocean_playhouse': {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#38bdf8');
      grad.addColorStop(1, '#0284c7');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Bubbles
      for (let i = 0; i < 25; i++) {
        const bx = ((i * 113) % width);
        const by = height - (((i * 97 + animTime * 45) % height));
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bx, by, (i % 5) + 5, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'toy_workshop':
    case 'space_playground':
    case 'dino_valley':
    case 'music_park':
    default: {
      const grad = ctx.createRadialGradient(width / 2, height / 2, 100, width / 2, height / 2, width);
      grad.addColorStop(0, '#312e81');
      grad.addColorStop(0.6, '#1e1b4b');
      grad.addColorStop(1, '#0f172a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Stars
      for (let i = 0; i < 30; i++) {
        const sx = ((i * 137) % width);
        const sy = ((i * 269) % height);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.sin(animTime * 2 + i) * 0.3 + 0.7})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3) + 2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'engineering_workshop': {
      // Cyberpunk engineering workshop with glowing grid
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#020617');
      grad.addColorStop(1, '#0f172a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Blueprint grid
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.12)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
      }
      for (let y = 0; y < height; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
      }
      break;
    }

    case 'art_studio': {
      // Rich deep violet art atelier with color beam
      const grad = ctx.createRadialGradient(width / 2, height / 2, 80, width / 2, height / 2, width);
      grad.addColorStop(0, '#2e1065');
      grad.addColorStop(1, '#090514');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Floating paint speckles
      for (let i = 0; i < 25; i++) {
        const px = ((i * 131) % width);
        const py = ((i * 211 + Math.cos(animTime + i) * 15) % height);
        ctx.fillStyle = `hsla(${(i * 55 + animTime * 10) % 360}, 90%, 70%, 0.3)`;
        ctx.beginPath();
        ctx.arc(px, py, (i % 4) + 3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'ancient_ruins': {
      // Golden desert ruins & ancient temple
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#451a03');
      grad.addColorStop(1, '#0f172a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Glowing golden runes
      for (let i = 0; i < 15; i++) {
        const rx = ((i * 173) % width);
        const ry = ((i * 97) % height);
        ctx.fillStyle = `rgba(245, 158, 11, ${0.15 + Math.sin(animTime * 3 + i) * 0.1})`;
        ctx.fillRect(rx, ry, 12, 28);
      }
      break;
    }
  }

  ctx.restore();
}

export function renderWhiteFallbackBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  animTime: number
) {
  ctx.save();

  // Clean crisp white canvas with subtle radial slate gradient
  const grad = ctx.createRadialGradient(width / 2, height / 2, 80, width / 2, height / 2, width * 0.75);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(1, '#f1f5f9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle blueprint slate grid lines
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.50)'; // Slate-300 grid
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 50) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
  }
  for (let y = 0; y < height; y += 50) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
  }

  // Soft glowing cyan animated focus ring in backdrop center
  ctx.strokeStyle = 'rgba(6, 182, 212, 0.14)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  const ringR = 190 + Math.sin(animTime * 2.5) * 12;
  ctx.arc(width / 2, height / 2, ringR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

export function renderEnvironmentFrameOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  environment: EnvironmentType,
  animTime: number,
  isCameraActive: boolean
) {
  ctx.save();

  // 1. Outer Frame Border (Safe Play Area Boundaries)
  const margin = 14;
  const cornerRadius = 24;
  const frameW = width - margin * 2;
  const frameH = height - margin * 2;

  const isDarkEnv = [
    'medical_lab',
    'space_observatory',
    'microscope_lab',
    'chemistry_bench',
    'deep_space',
    'engineering_workshop',
    'toy_workshop',
    'ocean_depths',
  ].includes(environment);

  ctx.lineWidth = 3;
  if (isDarkEnv) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)'; // Glowing Cyan Border
  } else {
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.50)'; // Warm Amber Border
  }

  ctx.beginPath();
  ctx.roundRect(margin, margin, frameW, frameH, cornerRadius);
  ctx.stroke();

  // 2. Environment-Specific Interactive Frame Accents & Corner Graphics
  switch (environment) {
    case 'medical_lab':
    case 'microscope_lab':
    case 'chemistry_bench':
    case 'engineering_workshop': {
      // Sci-Fi Tech Corner Brackets
      const bracketLen = 45;
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#38bdf8'; // Bright Cyan

      // Top-Left
      ctx.beginPath();
      ctx.moveTo(margin, margin + bracketLen);
      ctx.lineTo(margin, margin);
      ctx.lineTo(margin + bracketLen, margin);
      ctx.stroke();

      // Top-Right
      ctx.beginPath();
      ctx.moveTo(width - margin - bracketLen, margin);
      ctx.lineTo(width - margin, margin);
      ctx.lineTo(width - margin, margin + bracketLen);
      ctx.stroke();

      // Bottom-Left
      ctx.beginPath();
      ctx.moveTo(margin, height - margin - bracketLen);
      ctx.lineTo(margin, height - margin);
      ctx.lineTo(margin + bracketLen, height - margin);
      ctx.stroke();

      // Bottom-Right
      ctx.beginPath();
      ctx.moveTo(width - margin - bracketLen, height - margin);
      ctx.lineTo(width - margin, height - margin);
      ctx.lineTo(width - margin, height - margin - bracketLen);
      ctx.stroke();

      // Floating reticle crosshairs at screen center background
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
      ctx.lineWidth = 1.5;
      const pulseR = 90 + Math.sin(animTime * 3) * 8;
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, pulseR, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'space_observatory':
    case 'deep_space':
    case 'space_playground': {
      // Cosmic Observatory Viewport Frame Rings
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(margin + 6, margin + 6, frameW - 12, frameH - 12, cornerRadius - 4);
      ctx.stroke();

      // Corner Stars
      const corners = [
        { x: margin + 28, y: margin + 28 },
        { x: width - margin - 28, y: margin + 28 },
        { x: margin + 28, y: height - margin - 28 },
        { x: width - margin - 28, y: height - margin - 28 },
      ];

      corners.forEach((pt, i) => {
        ctx.fillStyle = `rgba(250, 204, 21, ${0.6 + Math.sin(animTime * 4 + i) * 0.4})`;
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✨', pt.x, pt.y);
      });
      break;
    }

    case 'ocean_playhouse':
    case 'ocean_depths': {
      // Submarine Porthole Frame
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.50)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(margin + 4, margin + 4, frameW - 8, frameH - 8, cornerRadius - 2);
      ctx.stroke();

      const corners = [
        { x: margin + 28, y: margin + 28, symbol: '🫧' },
        { x: width - margin - 28, y: margin + 28, symbol: '🐠' },
        { x: margin + 28, y: height - margin - 28, symbol: '🐚' },
        { x: width - margin - 28, y: height - margin - 28, symbol: '🌊' },
      ];

      corners.forEach((pt) => {
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pt.symbol, pt.x, pt.y);
      });
      break;
    }

    case 'nursery_wonderland':
    case 'enchanted_forest':
    case 'fruit_garden':
    case 'playful_farm':
    case 'daily_village':
    default: {
      // Cheerful Pastel Preschool Frame Badges
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.45)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(margin + 4, margin + 4, frameW - 8, frameH - 8, cornerRadius - 2);
      ctx.stroke();

      // Playful Corner Emojis
      const emojis = [
        { x: margin + 30, y: margin + 30, symbol: '🌸' },
        { x: width - margin - 30, y: margin + 30, symbol: '⭐' },
        { x: margin + 30, y: height - margin - 30, symbol: '🌱' },
        { x: width - margin - 30, y: height - margin - 30, symbol: '🎈' },
      ];

      emojis.forEach((e) => {
        ctx.font = '20px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(e.symbol, e.x, e.y);
      });
      break;
    }
  }

  ctx.restore();
}

