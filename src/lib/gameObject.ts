import { audioManager } from './audioManager';
import { SupportedObjectType } from '../engine/types/mission';
import { objectImageCache } from '../engine/renderer/objectImageCache';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number; // 0 to 1
  decay: number;
  color: string;
  size: number;
}

export class GameObject {
  id: string = '';
  type: SupportedObjectType;
  label: string;
  infoFact: string = '';
  targetSlotId?: string;
  accentColor: string;
  particleColor: string;

  baseX: number;
  baseY: number;
  spawnX: number;
  spawnY: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  baseSize: number;
  vx: number = 0;
  vy: number = 0;
  rotation: number = 0;
  targetRotation: number = 0;
  state: 'idle' | 'hovered' | 'grabbed' = 'idle';

  isSnapped: boolean = false;
  snappedSlotId?: string;
  
  animTime: number = 0;
  minScale: number = 0.70;
  maxScale: number = 1.35;
  scale: number = 1.0;
  targetScale: number = 1.0;
  distanceScale: number = 1.0;
  targetDistanceScale: number = 1.0;
  userDistanceCm: number = 60;
  glowIntensity: number = 0.0;
  targetGlow: number = 0.0;
  particles: Particle[] = [];

  constructor(type: SupportedObjectType = 'heart', centerX: number = 640, centerY: number = 360, baseSize: number = 120) {
    this.type = type;
    this.label = type.toUpperCase();
    this.baseX = centerX;
    this.baseY = centerY;
    this.spawnX = centerX;
    this.spawnY = centerY;
    this.x = centerX;
    this.y = centerY;
    this.targetX = centerX;
    this.targetY = centerY;
    this.baseSize = baseSize;

    switch (type) {
      case 'heart':
        this.accentColor = '#ff0055';
        this.particleColor = '#ff3366';
        break;
      case 'lungs':
        this.accentColor = '#00e5ff';
        this.particleColor = '#00f0ff';
        break;
      case 'brain':
        this.accentColor = '#ec4899';
        this.particleColor = '#f472b6';
        break;
      case 'kidney':
        this.accentColor = '#a855f7';
        this.particleColor = '#c084fc';
        break;
      case 'dna':
        this.accentColor = '#06b6d4';
        this.particleColor = '#22d3ee';
        break;
      case 'atom':
        this.accentColor = '#facc15';
        this.particleColor = '#fde047';
        break;
      case 'planet':
        this.accentColor = '#0284c7';
        this.particleColor = '#38bdf8';
        break;
      case 'cell':
        this.accentColor = '#10b981';
        this.particleColor = '#34d399';
        break;
      case 'flower':
        this.accentColor = '#fb7185';
        this.particleColor = '#fecdd3';
        break;
      case 'leaf':
        this.accentColor = '#16a34a';
        this.particleColor = '#4ade80';
        break;
      case 'molecule':
        this.accentColor = '#3b82f6';
        this.particleColor = '#60a5fa';
        break;
      case 'beaker':
        this.accentColor = '#a855f7';
        this.particleColor = '#e879f9';
        break;
      default:
        this.accentColor = '#00ffcc';
        this.particleColor = '#33ffe6';
        break;
    }

    this.clampToBounds();
  }

  draw(ctx: CanvasRenderingContext2D, heartImg?: HTMLImageElement | null) {
    objectImageCache.renderCachedObject(
      {
        ctx,
        x: this.x,
        y: this.y,
        scale: this.scale,
        animTime: this.animTime,
        state: this.state,
        glowLevel: this.glowIntensity,
        label: this.label,
        heartImg,
      },
      this.type
    );

    // Draw Object Label Badge
    if (this.label) {
      ctx.save();
      ctx.font = 'bold 12px sans-serif';
      const textWidth = ctx.measureText(this.label).width;
      const padding = 14;
      const radius = (this.baseSize * this.scale) * 0.52;

      const rectX = this.x - textWidth / 2 - padding / 2;
      const rectY = this.y + radius + 8;
      const rectW = textWidth + padding;
      const rectH = 26;

      ctx.beginPath();
      ctx.roundRect(rectX, rectY, rectW, rectH, 8);
      ctx.fillStyle = '#0f172a'; // High contrast dark slate badge
      ctx.strokeStyle = this.accentColor || '#0ea5e9';
      ctx.lineWidth = 1.5;
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.label, this.x, rectY + rectH / 2);
      ctx.restore();
    }
  }

  clampToBounds() {
    const halfSize = (this.baseSize * this.scale) * 0.5;
    const minX = Math.max(70, halfSize + 15);
    const maxX = Math.min(1210, 1280 - halfSize - 15);
    const minY = Math.max(90, halfSize + 15); // Clear top HUD
    const maxY = Math.min(620, 720 - halfSize - 15); // Clear bottom cards

    this.targetX = Math.max(minX, Math.min(maxX, this.targetX));
    this.targetY = Math.max(minY, Math.min(maxY, this.targetY));
    this.x = Math.max(minX, Math.min(maxX, this.x));
    this.y = Math.max(minY, Math.min(maxY, this.y));
    this.baseX = Math.max(minX, Math.min(maxX, this.baseX));
    this.baseY = Math.max(minY, Math.min(maxY, this.baseY));
  }

  snapToSlot(slotId: string, slotX: number, slotY: number) {
    this.isSnapped = true;
    this.snappedSlotId = slotId;
    this.baseX = slotX;
    this.baseY = slotY;
    this.targetX = slotX;
    this.targetY = slotY;
    this.x = slotX;
    this.y = slotY;
    this.vx = 0;
    this.vy = 0;
    this.state = 'idle';
    audioManager.playDrop();
    this.spawnParticles(slotX, slotY, 20, '#10b981', 1.5);
    this.clampToBounds();
  }

  unsnap() {
    this.isSnapped = false;
    this.snappedSlotId = undefined;
  }

  recoilFromWrongSlot(slotX: number, slotY: number) {
    this.unsnap();
    this.state = 'idle';

    // Calculate direction away from wrong slot towards original spawn location
    const dx = this.spawnX - slotX;
    const dy = this.spawnY - slotY;
    const dist = Math.hypot(dx, dy) || 1;
    const dirX = dx / dist;
    const dirY = dy / dist;

    // Elastic impulse pushing back toward spawn
    const impulseSpeed = 520;
    this.vx = dirX * impulseSpeed;
    this.vy = dirY * impulseSpeed;

    // Set base target smoothly to spawn location so it glides back cleanly
    this.baseX = this.spawnX;
    this.baseY = this.spawnY;
    this.targetX = this.spawnX;
    this.targetY = this.spawnY;

    this.spawnParticles(this.x, this.y, 16, '#ff0055', 1.5);
    audioManager.playWrong();
    this.clampToBounds();
  }

  spawnParticles(cx: number, cy: number, count: number = 10, color: string = '#ff3366', speedMult: number = 1.0) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (Math.random() * 200 + 100) * speedMult;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        decay: Math.random() * 1.5 + 1.8,
        color,
        size: Math.random() * 6 + 3,
      });
    }
  }

  update(dt: number) {
    this.animTime += dt;

    // 1. Apply momentum drift or locked slot position when idle
    if (this.state !== 'grabbed') {
      if (this.isSnapped) {
        this.targetX = this.baseX;
        this.targetY = this.baseY;
        this.vx = 0;
        this.vy = 0;
      } else {
        if (Math.abs(this.vx) > 0.1 || Math.abs(this.vy) > 0.1) {
          this.baseX += this.vx * dt;
          this.baseY += this.vy * dt;

          // Apply friction dampening
          const friction = Math.pow(0.88, dt * 60);
          this.vx *= friction;
          this.vy *= friction;

          // Screen boundary checks & elastic bounce with SFX
          const minX = Math.max(70, this.baseSize * 0.5);
          const maxX = Math.min(1210, 1280 - minX);
          const minY = Math.max(90, this.baseSize * 0.5);
          const maxY = Math.min(620, 720 - minY);

          let bounced = false;
          if (this.baseX < minX) {
            this.baseX = minX;
            this.vx = -this.vx * 0.65;
            bounced = true;
          } else if (this.baseX > maxX) {
            this.baseX = maxX;
            this.vx = -this.vx * 0.65;
            bounced = true;
          }

          if (this.baseY < minY) {
            this.baseY = minY;
            this.vy = -this.vy * 0.65;
            bounced = true;
          } else if (this.baseY > maxY) {
            this.baseY = maxY;
            this.vy = -this.vy * 0.65;
            bounced = true;
          }

          if (bounced) {
            const speed = Math.hypot(this.vx, this.vy);
            if (speed > 40) {
              audioManager.playBounce(speed / 100);
              this.spawnParticles(this.baseX, this.baseY, 8, '#00ffcc', 0.8);
            }
          }
        }

        const floatOffsetY = Math.sin(this.animTime * 2.8) * 10.0;
        this.targetY = this.baseY + floatOffsetY;
        this.targetX = this.baseX;
        this.targetRotation = this.vx * 0.0008;
      }
    } else {
      // Rotational tilt while actively dragging fast
      this.targetRotation = this.vx * 0.0012;

      // Spawn trail particles during high speed dragging
      const speed = Math.hypot(this.vx, this.vy);
      if (speed > 250 && Math.random() < 0.4) {
        this.spawnParticles(this.x, this.y, 2, '#ff3388', 0.5);
      }
    }

    // Clamp coordinates to screen boundaries
    this.clampToBounds();

    // 2. Adaptive spring / LERP smoothing: fast response when grabbed, smooth floating when idle
    let lerpRate = 0.20;
    if (this.state === 'grabbed') {
      const dist = Math.hypot(this.targetX - this.x, this.targetY - this.y);
      // High baseline LERP (0.88) plus dynamic speed boost for zero lag during rapid sweeps
      lerpRate = Math.min(0.98, 0.88 + (dist / 100) * 0.10);
    } else if (this.isSnapped) {
      lerpRate = 0.35;
    }
    this.x += (this.targetX - this.x) * lerpRate;
    this.y += (this.targetY - this.y) * lerpRate;
    this.rotation += (this.targetRotation - this.rotation) * 0.2;

    // 3. Smooth distance scale transition based on camera/hand depth with min/max bounds
    this.distanceScale += (this.targetDistanceScale - this.distanceScale) * 0.15;
    const boundedDistScale = Math.max(this.minScale, Math.min(this.maxScale, this.distanceScale));

    // 4. Hover scaling and live pulse animation while grabbed, clamped within min/max bounds
    if (this.state === 'grabbed') {
      const pulse = Math.sin(this.animTime * 9.0) * 0.05;
      this.targetScale = Math.max(this.minScale, Math.min(this.maxScale, boundedDistScale + 0.12 + pulse));
      this.targetGlow = 1.0;
    } else if (this.state === 'hovered') {
      const pulse = Math.sin(this.animTime * 5.0) * 0.03;
      this.targetScale = Math.max(this.minScale, Math.min(this.maxScale, boundedDistScale + 0.06 + pulse));
      this.targetGlow = 0.75;
    } else if (this.isSnapped) {
      this.targetScale = 1.05;
      this.targetGlow = 0.85;
    } else {
      this.targetScale = boundedDistScale;
      this.targetGlow = 0.2;
    }

    // Smooth scale & glow transitions
    this.scale += (this.targetScale - this.scale) * 0.2;
    this.glowIntensity += (this.targetGlow - this.glowIntensity) * 0.2;

    // 5. Update particle simulation
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  containsPoint(px: number, py: number): boolean {
    const currentRadius = Math.max(45, (this.baseSize * this.scale) * 0.60 + 15);
    const dx = px - this.x;
    const dy = py - this.y;
    return (dx * dx + dy * dy) <= (currentRadius * currentRadius);
  }

  setGrabbed(grabX: number, grabY: number) {
    this.state = 'grabbed';
    this.unsnap();
    this.vx = 0;
    this.vy = 0;
    audioManager.playGrab();
    this.spawnParticles(this.x, this.y, 14, this.particleColor, 1.2);
  }

  updateDrag(fingerX: number, fingerY: number, offsetX: number = 0, offsetY: number = 0, dt: number = 0.016) {
    if (this.isSnapped) {
      this.unsnap();
    }
    this.state = 'grabbed';
    const newTargetX = fingerX + offsetX;
    const newTargetY = fingerY + offsetY;

    if (dt > 0.0001) {
      const instVx = (newTargetX - this.targetX) / dt;
      const instVy = (newTargetY - this.targetY) / dt;
      this.vx = this.vx * 0.2 + instVx * 0.8;
      this.vy = this.vy * 0.2 + instVy * 0.8;
    }

    this.targetX = newTargetX;
    this.targetY = newTargetY;
    this.clampToBounds();
  }

  release() {
    const speed = Math.hypot(this.vx, this.vy);
    audioManager.playRelease(speed);
    if (speed > 150) {
      this.spawnParticles(this.x, this.y, 10, '#00e5ff', 1.0);
    }

    this.state = 'idle';
    this.baseX = this.x;
    this.baseY = this.y;

    // Cap max release velocity for smooth drift
    const maxV = 1600;
    if (speed > maxV) {
      this.vx = (this.vx / speed) * maxV;
      this.vy = (this.vy / speed) * maxV;
    }

    this.clampToBounds();
  }

  setMinMaxScale(min: number, max: number) {
    this.minScale = Math.max(0.20, Math.min(1.20, min));
    this.maxScale = Math.max(1.00, Math.min(3.50, max));
    if (this.minScale > this.maxScale) {
      this.minScale = this.maxScale;
    }
  }
}

