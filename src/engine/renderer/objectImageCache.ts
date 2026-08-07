import { SupportedObjectType } from '../types/mission';
import { getObjectRenderer, normalizeObjectType, ObjectRenderContext } from './rendererRegistry';

export class ObjectImageCache {
  private static instance: ObjectImageCache;
  private canvasCache: Map<string, HTMLCanvasElement> = new Map();
  private imageCache: Map<string, HTMLImageElement> = new Map();
  private isWarmedUp: boolean = false;

  private constructor() {
    // Lazy or immediate warmup
  }

  public static getInstance(): ObjectImageCache {
    if (!ObjectImageCache.instance) {
      ObjectImageCache.instance = new ObjectImageCache();
    }
    return ObjectImageCache.instance;
  }

  /**
   * Pre-loads and pre-renders all task-related objects immediately into memory
   * when a mission is initialized to ensure 0ms latency rendering.
   */
  public async preloadMissionObjects(
    objectTypes: SupportedObjectType[],
    imageUrls: string[] = []
  ): Promise<void> {
    const uniqueTypes = Array.from(new Set(objectTypes));

    // 1. Pre-render offscreen canvases for all task-related object types
    for (const type of uniqueTypes) {
      this.getOrCreateCanvas(type);
    }

    // 2. Pre-load any image URLs into memory image cache
    const imageLoadPromises = imageUrls.map((url) => this.preloadImage(url));
    await Promise.all(imageLoadPromises);
  }

  /**
   * Pre-load a single image URL into memory cache
   */
  public preloadImage(url: string): Promise<HTMLImageElement> {
    if (this.imageCache.has(url)) {
      return Promise.resolve(this.imageCache.get(url)!);
    }

    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {}).finally(() => {
            this.imageCache.set(url, img);
            resolve(img);
          });
        } else {
          this.imageCache.set(url, img);
          resolve(img);
        }
      };
      img.onerror = () => {
        console.warn(`[ObjectImageCache] Failed to load image asset: ${url}`);
        resolve(img);
      };
      img.src = url;
    });
  }

  /**
   * Retrieve cached Image Element
   */
  public getCachedImage(url: string): HTMLImageElement | null {
    return this.imageCache.get(url) || null;
  }

  /**
   * Creates or retrieves a pre-rendered high-res offscreen canvas (256x256)
   * for the given object type.
   */
  public getOrCreateCanvas(type: string): HTMLCanvasElement {
    const normType = normalizeObjectType(type);
    const key = `obj_canvas_${normType}`;
    if (this.canvasCache.has(key)) {
      return this.canvasCache.get(key)!;
    }

    const offscreen = document.createElement('canvas');
    offscreen.width = 256;
    offscreen.height = 256;
    const ctx = offscreen.getContext('2d');

    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      const renderer = getObjectRenderer(normType);
      renderer({
        ctx,
        x: 128,
        y: 128,
        scale: 1.6,
        animTime: 0,
        state: 'idle',
        glowLevel: 0,
        label: undefined,
      });
    }

    this.canvasCache.set(key, offscreen);
    return offscreen;
  }

  /**
   * High-performance zero-latency renderer for canvas game objects
   */
  public renderCachedObject(context: ObjectRenderContext, objectType: string): void {
    const { ctx, x, y, scale, animTime, state, glowLevel, heartImg } = context;
    const normType = normalizeObjectType(objectType);

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Apply heartbeat / floating pulse animation if applicable
    if (normType === 'heart') {
      const heartbeat = Math.sin(animTime * 6.0) * 0.05 + 1.0;
      ctx.scale(heartbeat, heartbeat);
    } else if (normType === 'lungs') {
      const breath = Math.sin(animTime * 3.0) * 0.05 + 1.0;
      ctx.scale(breath, breath * 1.02);
    }

    // Glow Aura
    if (glowLevel > 0.05) {
      const glowGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, 80);
      const isGrabbed = state === 'grabbed';
      const glowColor = isGrabbed ? 'rgba(0, 255, 170, ' : 'rgba(56, 189, 248, ';
      glowGrad.addColorStop(0, `${glowColor}${0.5 * glowLevel})`);
      glowGrad.addColorStop(1, `${glowColor}0)`);
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 80, 0, Math.PI * 2);
      ctx.fill();
    }

    // If custom heartImg is provided and valid, use it
    if (normType === 'heart' && heartImg && heartImg.complete && heartImg.naturalWidth > 0) {
      ctx.drawImage(heartImg, -60, -60, 120, 120);
    } else {
      // Blit pre-rendered crisp offscreen canvas (256x256 mapped to 120x120 bounding size)
      const cachedCanvas = this.getOrCreateCanvas(normType);
      ctx.drawImage(cachedCanvas, -60, -60, 120, 120);
    }

    ctx.restore();
  }

  /**
   * Warmup memory cache with standard object types
   */
  public warmupAllObjects(): void {
    if (this.isWarmedUp) return;
    this.isWarmedUp = true;

    const commonTypes: SupportedObjectType[] = [
      'apple', 'banana', 'orange', 'strawberry', 'carrot',
      'bear', 'bunny', 'duck', 'puppy', 'cat',
      'star', 'heart', 'atom', 'planet', 'sun', 'cloud', 'rain_drop',
      'tree', 'flower', 'leaf', 'eye', 'hand', 'ear', 'smile',
      'bowl', 'soap', 'shirt', 'steth', 'book',
      'car', 'bus', 'boat', 'train', 'plane', 'rocket',
      'dna', 'brain', 'lungs', 'kidney', 'cell', 'molecule', 'beaker',
      'circle', 'square', 'triangle', 'cube',
      'number_1', 'number_2', 'number_3', 'number_4', 'number_5',
      'letterA', 'letterB', 'letterC', 'brush'
    ];

    commonTypes.forEach((type) => {
      this.getOrCreateCanvas(type);
    });
  }

  /**
   * Clear cache
   */
  public clear(): void {
    this.canvasCache.clear();
    this.imageCache.clear();
    this.isWarmedUp = false;
  }
}

export const objectImageCache = ObjectImageCache.getInstance();
