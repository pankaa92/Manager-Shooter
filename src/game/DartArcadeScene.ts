import Phaser from 'phaser';
import Matter from 'matter-js';
import {
  CaricatureMood,
  DartThrowRecord,
  DifficultyConfig,
  PlayerSetupConfig,
} from '../types/game';
import { DIFFICULTY_CONFIGS } from '../data/managers';
import { drawManagerCaricature } from '../utils/caricatureCanvas';
import { soundEngine } from '../utils/soundEngine';
import { computeDartArenaLayout, DartArenaLayout } from './dartLayout';
import { BOARD_RING_RATIOS, DARTBOARD_SECTORS, evaluateDartHit } from './dartScoring';

export interface SceneCallbacks {
  onDartScored: (record: DartThrowRecord) => void;
  onAimStateChange?: (isAiming: boolean, powerPct: number) => void;
  onError?: (message: string) => void;
}

interface ActiveFlightDart {
  body: Matter.Body;
  sprite: Phaser.GameObjects.Container;
  shadow: Phaser.GameObjects.Ellipse;
  elapsedMs: number;
  durationMs: number;
  startScale: number;
  endScale: number;
  resolved: boolean;
}

interface BouncingDart {
  body: Matter.Body;
  sprite: Phaser.GameObjects.Container;
  lifeMs: number;
}

const TOTAL_DARTS_PER_ROUND = 10;
const FLIGHT_DURATION_MS = 520;
const FLIGHT_STEPS = Math.round(FLIGHT_DURATION_MS / (1000 / 60));

export class DartArcadeScene extends Phaser.Scene {
  private setup: PlayerSetupConfig;
  private diffConfig: DifficultyConfig;
  private callbacks: SceneCallbacks;

  private matterEngine!: Matter.Engine;
  private floorBody!: Matter.Body;

  private boardContainer!: Phaser.GameObjects.Container;
  private boardHitFlash!: Phaser.GameObjects.Graphics;
  private boardWobble = 0;
  private boardWobbleVel = 0;
  private boardBaseX = 0;
  private boardBaseY = 0;
  private boardPlayableRadius = 155;

  private managerCanvasTex?: Phaser.Textures.CanvasTexture;
  private currentMood: CaricatureMood = 'smug';
  private moodResetTimer?: Phaser.Time.TimerEvent;

  private bgImage?: Phaser.GameObjects.Image;
  private bgOverlay!: Phaser.GameObjects.Graphics;
  private bgGlow!: Phaser.GameObjects.Graphics;
  private stickyLeft?: Phaser.GameObjects.Container;
  private stickyRight?: Phaser.GameObjects.Container;
  private baseBoardRadius = 155;

  private launchX = 0;
  private launchY = 0;
  private layout!: DartArenaLayout;
  private readyDart!: Phaser.GameObjects.Container;
  private aimGraphics!: Phaser.GameObjects.Graphics;
  private dockRing!: Phaser.GameObjects.Graphics;
  private hintText!: Phaser.GameObjects.Text;
  private windBadge!: Phaser.GameObjects.Container;
  private windArrowText!: Phaser.GameObjects.Text;
  private windSpeedText!: Phaser.GameObjects.Text;

  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragCurX = 0;
  private dragCurY = 0;
  private canThrow = true;
  private throwsCount = 0;
  private isCreated = false;

  private currentWindX = 0;
  private swayClock = 0;
  private activeFlight: ActiveFlightDart | null = null;
  private bouncingDarts: BouncingDart[] = [];
  private stuckDarts: Phaser.GameObjects.Container[] = [];

  constructor(setup: PlayerSetupConfig, callbacks: SceneCallbacks) {
    super({ key: 'DartArcadeScene' });
    this.setup = setup;
    this.diffConfig = DIFFICULTY_CONFIGS[setup.difficulty];
    this.callbacks = callbacks;
  }

  preload(): void {
    this.load.on('loaderror', () => {
      // Fallback handled cleanly in create() if backdrop fails to load
    });
    this.load.image('office_wall', '/src/assets/images/office_breakroom_wall_1797571780345.jpg');
  }

  create(): void {
    try {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor('#0E1015');
      this.cameras.main.setViewport(0, 0, width, height);

      // 1. Initialize Matter.js physics engine
      this.matterEngine = Matter.Engine.create({
        gravity: { x: 0, y: this.diffConfig.gravityY, scale: 0.001 },
      });
      this.floorBody = Matter.Bodies.rectangle(width / 2, height + 40, width * 2, 80, {
        isStatic: true,
        restitution: 0.45,
      });
      Matter.Composite.add(this.matterEngine.world, [this.floorBody]);

      // 2. Layout geometry responsive to viewport
      this.computeLayoutMetrics(width, height);
      this.baseBoardRadius = this.boardPlayableRadius;

      // 3. Render office breakroom backdrop + ambient vignette + sticky notes
      this.buildEnvironment(width, height);

      // 4. Build dynamic Canvas texture for personalized manager caricature
      this.createManagerFaceTexture();

      // 5. Build animated Dartboard Container
      this.buildDartboard();

      // 6. Build Wind Indicator (for Senior Dev & VP Revenge modes)
      this.buildWindIndicator();

      // 7. Build Throw Dock & Ready Dart + Aim Graphics
      this.aimGraphics = this.add.graphics().setDepth(30);
      this.dockRing = this.add.graphics().setDepth(25);
      this.readyDart = this.createDartGraphic(this.layout.dartScale)
        .setPosition(this.launchX, this.launchY)
        .setDepth(35);
      this.drawThrowDock(0);

      this.hintText = this.add
        .text(this.layout.hintX, this.layout.hintY, this.layout.hintText, {
          fontFamily: '"Plus Jakarta Sans", sans-serif',
          fontSize: width < 520 ? '10px' : '12px',
          fontStyle: '600',
          color: '#9CA3AF',
        })
        .setOrigin(0.5)
        .setVisible(this.layout.showHint)
        .setDepth(40);

      // 8. Input handlers (Mouse + Touch seamlessly via Phaser pointer)
      this.input.on('pointerdown', this.handlePointerDown, this);
      this.input.on('pointermove', this.handlePointerMove, this);
      this.input.on('pointerup', this.handlePointerUp, this);
      this.input.on('pointerupoutside', this.handlePointerUp, this);

      this.scale.on('resize', this.handleResize, this);

      this.rollNextWind();
      this.isCreated = true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.callbacks.onError?.(msg);
    }
  }

  private computeLayoutMetrics(width: number, height: number): void {
    this.layout = computeDartArenaLayout(width, height);
    this.boardBaseX = this.layout.boardBaseX;
    this.boardBaseY = this.layout.boardBaseY;
    this.boardPlayableRadius = this.layout.boardPlayableRadius;
    this.launchX = this.layout.launchX;
    this.launchY = this.layout.launchY;
  }

  private buildEnvironment(width: number, height: number): void {
    if (this.textures.exists('office_wall')) {
      this.bgImage = this.add.image(width / 2, height / 2, 'office_wall').setDepth(0).setAlpha(0.62);
    }

    this.bgOverlay = this.add.graphics().setDepth(1);
    this.bgGlow = this.add.graphics().setDepth(2);

    this.stickyLeft = this.createStickyNote(this.layout.stickyLeftX, this.layout.stickyLeftY, -0.08, 'PER MY\nLAST EMAIL', 0xfef08a);
    this.stickyRight = this.createStickyNote(this.layout.stickyRightX, this.layout.stickyRightY, 0.07, 'MANDATORY\nFUN @ 5PM', 0xfdba74);

    this.layoutEnvironment(width, height);
  }

  private layoutEnvironment(width: number, height: number): void {
    if (this.bgImage && this.bgImage.width > 0 && this.bgImage.height > 0) {
      this.bgImage.setPosition(width / 2, height / 2);
      const scaleX = width / this.bgImage.width;
      const scaleY = height / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }

    if (this.bgOverlay) {
      this.bgOverlay.clear();
      this.bgOverlay.fillStyle(0x0b0d12, 0.45);
      this.bgOverlay.fillRect(0, 0, width, height);
    }

    if (this.bgGlow) {
      this.bgGlow.clear();
      this.bgGlow.fillStyle(0xff2a4b, 0.14);
      this.bgGlow.fillCircle(this.boardBaseX, this.boardBaseY, this.boardPlayableRadius * 1.45);
      this.bgGlow.fillStyle(0xff6b1a, 0.1);
      this.bgGlow.fillCircle(this.boardBaseX, this.boardBaseY, this.boardPlayableRadius * 1.25);
    }

    if (this.stickyLeft) {
      this.stickyLeft.setVisible(this.layout.showStickyNotes);
      this.stickyLeft.setPosition(this.layout.stickyLeftX, this.layout.stickyLeftY);
    }
    if (this.stickyRight) {
      this.stickyRight.setVisible(this.layout.showStickyNotes);
      this.stickyRight.setPosition(this.layout.stickyRightX, this.layout.stickyRightY);
    }
  }

  private createStickyNote(
    x: number,
    y: number,
    angle: number,
    text: string,
    color: number
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y).setRotation(angle).setDepth(3);
    const note = this.add.graphics();
    note.fillStyle(0x000000, 0.35);
    note.fillRoundedRect(-42, -38, 88, 84, 4);
    note.fillStyle(color, 0.92);
    note.fillRoundedRect(-44, -42, 88, 84, 4);
    // Red thumbtack
    note.fillStyle(0xff2a4b, 1);
    note.fillCircle(0, -34, 5);

    const label = this.add
      .text(0, 2, text, {
        fontFamily: '"Barlow Condensed", sans-serif',
        fontSize: '15px',
        fontStyle: '700',
        color: '#18181B',
        align: 'center',
      })
      .setOrigin(0.5);

    container.add([note, label]);
    return container;
  }

  private createManagerFaceTexture(): void {
    const texKey = 'manager_caricature_face';
    if (this.textures.exists(texKey)) {
      this.textures.remove(texKey);
    }
    this.managerCanvasTex = this.textures.createCanvas(texKey, 280, 280) ?? undefined;
    this.redrawManagerFace('smug');
  }

  private redrawManagerFace(mood: CaricatureMood): void {
    this.currentMood = mood;
    if (!this.managerCanvasTex) return;
    const ctx = this.managerCanvasTex.getContext();
    drawManagerCaricature(ctx, 280, this.setup.appearance, mood, { transparentBg: false });
    this.managerCanvasTex.refresh();
  }

  private setTemporaryMood(mood: CaricatureMood, durationMs = 1100): void {
    this.redrawManagerFace(mood);
    if (this.moodResetTimer) {
      this.moodResetTimer.remove(false);
    }
    this.moodResetTimer = this.time.delayedCall(durationMs, () => {
      if (!this.isDragging) {
        this.redrawManagerFace('smug');
      }
    });
  }

  private buildDartboard(): void {
    this.boardContainer = this.add.container(this.boardBaseX, this.boardBaseY).setDepth(10);
    const R = this.boardPlayableRadius;

    // 1. Outer cabinet rim & shadow
    const rimGraphics = this.add.graphics();
    rimGraphics.fillStyle(0x050608, 0.72);
    rimGraphics.fillCircle(6, 10, R * BOARD_RING_RATIOS.rimOuter + 8);
    rimGraphics.fillStyle(0x141720, 1);
    rimGraphics.fillCircle(0, 0, R * BOARD_RING_RATIOS.rimOuter);
    rimGraphics.lineStyle(3, 0xff6b1a, 0.65);
    rimGraphics.strokeCircle(0, 0, R * BOARD_RING_RATIOS.rimOuter);
    rimGraphics.lineStyle(1.5, 0x334155, 0.9);
    rimGraphics.strokeCircle(0, 0, R * 1.02);

    // 2. Personalized Cartoon Manager Portrait inside the target core
    const portraitSize = R * 1.65;
    const faceImg = this.add.image(0, 0, 'manager_caricature_face').setDisplaySize(portraitSize, portraitSize);

    // 3. Draw 20 dartboard rings & translucent inner scoring wedges so caricature stays vivid
    const boardGfx = this.add.graphics();

    // Outer dark surround behind Double/Outer-Single rings
    boardGfx.fillStyle(0x12141c, 1);
    boardGfx.fillCircle(0, 0, R);

    // Mask out inner portrait frame cleanly by painting the face first, then ring frame
    this.boardContainer.add([rimGraphics, boardGfx, faceImg]);

    // Circular bezel around the caricature inside the inner single ring
    const frameMaskRing = this.add.graphics();
    // Draw outer single + double + triple rings ON TOP of the square portrait corners so portrait is naturally clipped to a circle!
    for (let i = 0; i < 20; i++) {
      const startDeg = -90 - 9 + i * 18;
      const endDeg = startDeg + 18;
      const startRad = Phaser.Math.DegToRad(startDeg);
      const endRad = Phaser.Math.DegToRad(endDeg);
      const isEven = i % 2 === 0;

      // Outer single ring (opaque charcoal/slate, covers portrait edges cleanly!)
      frameMaskRing.fillStyle(isEven ? 0x161922 : 0x242936, 0.96);
      this.fillAnnularSector(frameMaskRing, R * BOARD_RING_RATIOS.tripleOuter, R * BOARD_RING_RATIOS.doubleInner, startRad, endRad);

      // Double ring (neon red vs burnt orange)
      frameMaskRing.fillStyle(isEven ? 0xff2a4b : 0xff6b1a, 0.96);
      this.fillAnnularSector(frameMaskRing, R * BOARD_RING_RATIOS.doubleInner, R * BOARD_RING_RATIOS.doubleOuter, startRad, endRad);

      // Triple ring (neon red vs burnt orange)
      frameMaskRing.fillStyle(isEven ? 0xff2a4b : 0xff6b1a, 0.92);
      this.fillAnnularSector(frameMaskRing, R * BOARD_RING_RATIOS.tripleInner, R * BOARD_RING_RATIOS.tripleOuter, startRad, endRad);

      // Inner single (semi-transparent so manager's cartoon face shows right through!)
      frameMaskRing.fillStyle(isEven ? 0x12141c : 0x272d3d, 0.24);
      this.fillAnnularSector(frameMaskRing, R * BOARD_RING_RATIOS.outerBull, R * BOARD_RING_RATIOS.tripleInner, startRad, endRad);
    }

    // Wire dividers
    frameMaskRing.lineStyle(1.4, 0xdbe2ee, 0.72);
    for (let i = 0; i < 20; i++) {
      const rad = Phaser.Math.DegToRad(-90 - 9 + i * 18);
      frameMaskRing.beginPath();
      frameMaskRing.moveTo(Math.cos(rad) * R * BOARD_RING_RATIOS.outerBull, Math.sin(rad) * R * BOARD_RING_RATIOS.outerBull);
      frameMaskRing.lineTo(Math.cos(rad) * R, Math.sin(rad) * R);
      frameMaskRing.strokePath();
    }
    frameMaskRing.strokeCircle(0, 0, R * BOARD_RING_RATIOS.doubleOuter);
    frameMaskRing.strokeCircle(0, 0, R * BOARD_RING_RATIOS.doubleInner);
    frameMaskRing.strokeCircle(0, 0, R * BOARD_RING_RATIOS.tripleOuter);
    frameMaskRing.strokeCircle(0, 0, R * BOARD_RING_RATIOS.tripleInner);

    // Outer Bull (25) & Inner Bullseye (50) — semi-transparent center crosshair over manager's nose
    frameMaskRing.fillStyle(0xff6b1a, 0.42);
    frameMaskRing.fillCircle(0, 0, R * BOARD_RING_RATIOS.outerBull);
    frameMaskRing.lineStyle(1.8, 0xffffff, 0.75);
    frameMaskRing.strokeCircle(0, 0, R * BOARD_RING_RATIOS.outerBull);

    frameMaskRing.fillStyle(0xff2a4b, 0.58);
    frameMaskRing.fillCircle(0, 0, R * BOARD_RING_RATIOS.innerBull);
    frameMaskRing.lineStyle(1.8, 0xffffff, 0.9);
    frameMaskRing.strokeCircle(0, 0, R * BOARD_RING_RATIOS.innerBull);

    this.boardContainer.add(frameMaskRing);

    // Sector numbers around the rim
    const numberRadius = R * 1.068;
    DARTBOARD_SECTORS.forEach((num, idx) => {
      const rad = Phaser.Math.DegToRad(-90 + idx * 18);
      const nx = Math.cos(rad) * numberRadius;
      const ny = Math.sin(rad) * numberRadius;
      const numText = this.add
        .text(nx, ny, String(num), {
          fontFamily: '"Barlow Condensed", sans-serif',
          fontSize: `${Math.max(12, Math.round(R * 0.11))}px`,
          fontStyle: '700',
          color: '#F4F5F7',
        })
        .setOrigin(0.5);
      this.boardContainer.add(numText);
    });

    // Flash graphics layer for impact pulse
    this.boardHitFlash = this.add.graphics();
    this.boardContainer.add(this.boardHitFlash);
  }

  private fillAnnularSector(
    gfx: Phaser.GameObjects.Graphics,
    rInner: number,
    rOuter: number,
    startRad: number,
    endRad: number
  ): void {
    const steps = 6;
    gfx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const a = startRad + ((endRad - startRad) * i) / steps;
      const px = Math.cos(a) * rOuter;
      const py = Math.sin(a) * rOuter;
      if (i === 0) gfx.moveTo(px, py);
      else gfx.lineTo(px, py);
    }
    for (let i = steps; i >= 0; i--) {
      const a = startRad + ((endRad - startRad) * i) / steps;
      gfx.lineTo(Math.cos(a) * rInner, Math.sin(a) * rInner);
    }
    gfx.closePath();
    gfx.fillPath();
  }

  private buildWindIndicator(): void {
    this.windBadge = this.add
      .container(this.layout.windBadgeX, this.layout.windBadgeY)
      .setScale(this.layout.windBadgeScale)
      .setDepth(40);
    const bg = this.add.graphics();
    bg.fillStyle(0x161922, 0.88);
    bg.fillRoundedRect(-140, 0, 140, 44, 8);
    bg.lineStyle(1, 0xffffff, 0.12);
    bg.strokeRoundedRect(-140, 0, 140, 44, 8);

    const title = this.add
      .text(-128, 7, 'AC WIND', {
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontSize: '10px',
        fontStyle: '600',
        color: '#9CA3AF',
      })
      .setOrigin(0, 0);

    this.windArrowText = this.add
      .text(-128, 20, 'CALM', {
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: '13px',
        fontStyle: '700',
        color: '#FFB020',
      })
      .setOrigin(0, 0);

    this.windSpeedText = this.add
      .text(-12, 16, '0.0', {
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: '14px',
        fontStyle: '700',
        color: '#F4F5F7',
      })
      .setOrigin(1, 0);

    this.windBadge.add([bg, title, this.windArrowText, this.windSpeedText]);
    this.windBadge.setVisible(this.diffConfig.maxWindForce > 0);
  }

  private rollNextWind(): void {
    if (this.diffConfig.maxWindForce <= 0) {
      this.currentWindX = 0;
      return;
    }
    const dir = Math.random() < 0.5 ? -1 : 1;
    const magnitude = (0.35 + Math.random() * 0.65) * this.diffConfig.maxWindForce;
    this.currentWindX = dir * magnitude;

    const mph = Math.round((Math.abs(this.currentWindX) / 0.0011) * 14);
    this.windArrowText.setText(dir > 0 ? 'RIGHT ->' : '<- LEFT');
    this.windArrowText.setColor(dir > 0 ? '#FF6B1A' : '#FF2A4B');
    this.windSpeedText.setText(`${mph}mph`);
  }

  private createDartGraphic(scale = 1): Phaser.GameObjects.Container {
    const container = this.add.container(0, 0).setScale(scale);
    const gfx = this.add.graphics();

    // Sharp steel needle tip (top)
    gfx.fillStyle(0xe2e8f0, 1);
    gfx.fillTriangle(0, -30, -2.5, -16, 2.5, -16);

    // Brass / chrome barrel
    gfx.fillStyle(0xffb020, 1);
    gfx.fillRoundedRect(-4, -16, 8, 22, 2.5);
    gfx.lineStyle(1, 0x101218, 0.8);
    gfx.strokeRoundedRect(-4, -16, 8, 22, 2.5);

    // Grip bands
    gfx.fillStyle(0x161922, 0.85);
    gfx.fillRect(-3.5, -9, 7, 2);
    gfx.fillRect(-3.5, -3, 7, 2);

    // Shaft
    gfx.fillStyle(0x94a3b8, 1);
    gfx.fillRect(-2, 6, 4, 14);

    // Neon crimson & orange tail flights
    gfx.fillStyle(0xff2a4b, 1);
    gfx.fillTriangle(0, 16, -13, 30, -2, 28);
    gfx.fillTriangle(0, 16, 13, 30, 2, 28);
    gfx.fillStyle(0xff6b1a, 1);
    gfx.fillTriangle(0, 16, -5, 29, 5, 29);

    container.add(gfx);
    return container;
  }

  private drawThrowDock(powerRatio: number): void {
    if (!this.dockRing || !this.layout) return;
    const dockRadius = this.layout.dockRadius;
    this.dockRing.clear();
    this.dockRing.lineStyle(2, 0x334155, 0.65);
    this.dockRing.strokeCircle(this.launchX, this.launchY, dockRadius);

    if (powerRatio > 0.02) {
      const color = powerRatio > 0.78 ? 0xff2a4b : 0xff6b1a;
      this.dockRing.lineStyle(4, color, 0.95);
      this.dockRing.beginPath();
      this.dockRing.arc(
        this.launchX,
        this.launchY,
        dockRadius,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * powerRatio,
        false
      );
      this.dockRing.strokePath();
    }
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    if (!this.canThrow || this.throwsCount >= TOTAL_DARTS_PER_ROUND || this.activeFlight) return;
    this.isDragging = true;
    this.dragStartX = pointer.x;
    this.dragStartY = pointer.y;
    this.dragCurX = pointer.x;
    this.dragCurY = pointer.y;
    this.redrawManagerFace('nervous');
    this.callbacks.onAimStateChange?.(true, 0);
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.isDragging) return;
    this.dragCurX = pointer.x;
    this.dragCurY = pointer.y;
    const vel = this.computeLaunchVelocity();
    if (vel) {
      soundEngine.playPullTick(vel.powerRatio);
      this.callbacks.onAimStateChange?.(true, Math.round(vel.powerRatio * 100));
    } else {
      this.callbacks.onAimStateChange?.(true, 0);
    }
  }

  private handlePointerUp(): void {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.aimGraphics.clear();
    this.drawThrowDock(0);
    this.callbacks.onAimStateChange?.(false, 0);

    const launch = this.computeLaunchVelocity();
    if (!launch || launch.powerRatio < 0.08) {
      // Cancelled weak drag — return dart cleanly without wasting a throw
      this.readyDart.setPosition(this.launchX, this.launchY).setRotation(0);
      this.redrawManagerFace('smug');
      return;
    }

    this.launchDart(launch.vx, launch.vy);
  }

  private computeLaunchVelocity(): { vx: number; vy: number; powerRatio: number } | null {
    const pullX = this.dragStartX - this.dragCurX;
    const pullY = this.dragCurY - this.dragStartY; // positive when dragging downward

    if (pullY < 10) {
      return null;
    }

    const maxPull = this.layout ? this.layout.maxPull : Math.min(210, this.scale.height * 0.28);
    const pullDist = Math.min(maxPull, Math.hypot(pullX, pullY));
    const powerRatio = Phaser.Math.Clamp(pullDist / maxPull, 0, 1);

    // Map pull vector into Matter.js per-tick velocity so dart arcs upward to the board
    const baseDistY = this.launchY - this.boardBaseY;
    const targetSpeedScale = (baseDistY + 120) / FLIGHT_STEPS;
    const powerFactor = 0.45 + powerRatio * 0.95;

    const dirX = Phaser.Math.Clamp(pullX / Math.max(40, maxPull * 0.85), -1.15, 1.15);
    const swayNoise =
      this.diffConfig.handSwayAmount > 0
        ? Math.sin(this.swayClock * 3.1) * (this.diffConfig.handSwayAmount * 0.06)
        : 0;

    const vx = dirX * (this.boardPlayableRadius * 1.45 / FLIGHT_STEPS) * 1.25 + swayNoise;
    const vy = -(targetSpeedScale * powerFactor);

    return { vx, vy, powerRatio };
  }

  private simulateTrajectoryPoints(vx: number, vy: number): Array<{ x: number; y: number }> {
    const pts: Array<{ x: number; y: number }> = [];
    const dt = 1000 / 60;
    const dtSq = dt * dt;
    const grav = this.diffConfig.gravityY * 0.001 * dtSq;
    const windAccelX = this.currentWindX * 120;
    const drag = 1 - 0.008;

    let x = this.launchX;
    let y = this.launchY;
    let curVx = vx;
    let curVy = vy;

    for (let step = 0; step < FLIGHT_STEPS; step++) {
      curVx = curVx * drag + windAccelX;
      curVy = curVy * drag + grav;
      x += curVx;
      y += curVy;
      pts.push({ x, y });
    }
    return pts;
  }

  private launchDart(vx: number, vy: number): void {
    this.canThrow = false;
    this.readyDart.setVisible(false);
    this.hintText.setVisible(false);
    soundEngine.playWhoosh();

    const body = Matter.Bodies.circle(this.launchX, this.launchY, 8, {
      mass: 1,
      frictionAir: 0.008,
      restitution: 0.55,
      isSensor: true,
    });
    Matter.Body.setVelocity(body, { x: vx, y: vy });
    Matter.Composite.add(this.matterEngine.world, body);

    const startScale = this.layout ? this.layout.dartScale * 1.04 : 1.22;
    const endScale = Phaser.Math.Clamp((this.boardPlayableRadius / 155) * 0.56, 0.34, 0.68);
    const sprite = this.createDartGraphic(startScale).setPosition(this.launchX, this.launchY).setDepth(38);
    const shadow = this.add.ellipse(this.launchX + 12, this.launchY + 18, 18, 8, 0x000000, 0.35).setDepth(28);

    this.activeFlight = {
      body,
      sprite,
      shadow,
      elapsedMs: 0,
      durationMs: FLIGHT_DURATION_MS,
      startScale,
      endScale,
      resolved: false,
    };
  }

  update(_time: number, delta: number): void {
    if (!this.isCreated) return;
    const clampedDelta = Math.min(delta, 32);
    this.swayClock += clampedDelta / 1000;

    // 1. Animate Dartboard sway (Senior Dev / VP Revenge) + impact wobble
    const swayX =
      this.diffConfig.boardSwayAmplitude > 0
        ? Math.sin(this.swayClock * this.diffConfig.boardSwaySpeed) * this.diffConfig.boardSwayAmplitude
        : 0;
    const swayY =
      this.diffConfig.boardSwayAmplitude > 0
        ? Math.cos(this.swayClock * this.diffConfig.boardSwaySpeed * 1.4) *
          (this.diffConfig.boardSwayAmplitude * 0.28)
        : 0;

    // Spring-damped board hit wobble
    this.boardWobbleVel += -this.boardWobble * 0.22;
    this.boardWobbleVel *= 0.82;
    this.boardWobble += this.boardWobbleVel;

    this.boardContainer.setPosition(this.boardBaseX + swayX, this.boardBaseY + swayY + this.boardWobble);

    // 2. Render live aiming guide while dragging
    if (this.isDragging) {
      this.renderAimOverlay();
    }

    // 3. Step Matter.js physics engine
    if (this.activeFlight && !this.activeFlight.resolved) {
      const { body } = this.activeFlight;
      if (this.currentWindX !== 0) {
        const dt = 1000 / 60;
        const windForceX = (this.currentWindX * 120) / (dt * dt);
        Matter.Body.applyForce(body, body.position, { x: windForceX, y: 0 });
      }
      Matter.Engine.update(this.matterEngine, 1000 / 60);

      this.activeFlight.elapsedMs += clampedDelta;
      const progress = Phaser.Math.Clamp(this.activeFlight.elapsedMs / this.activeFlight.durationMs, 0, 1);
      const scale = Phaser.Math.Linear(this.activeFlight.startScale, this.activeFlight.endScale, progress);

      this.activeFlight.sprite.setPosition(body.position.x, body.position.y);
      this.activeFlight.sprite.setScale(scale);
      const angle = Math.atan2(body.velocity.y, body.velocity.x) + Math.PI / 2;
      this.activeFlight.sprite.setRotation(angle * 0.45);

      this.activeFlight.shadow.setPosition(
        body.position.x + 14 * (1 - progress),
        body.position.y + 24 * (1 - progress)
      );
      this.activeFlight.shadow.setScale(1 - progress * 0.45);

      if (progress >= 1) {
        this.resolveDartImpact(this.activeFlight);
      }
    } else if (this.bouncingDarts.length > 0) {
      Matter.Engine.update(this.matterEngine, 1000 / 60);
    }

    // 4. Update bounced miss darts falling under Matter.js gravity
    for (let i = this.bouncingDarts.length - 1; i >= 0; i--) {
      const item = this.bouncingDarts[i];
      item.lifeMs -= clampedDelta;
      item.sprite.setPosition(item.body.position.x, item.body.position.y);
      item.sprite.setRotation(item.body.angle);
      if (item.lifeMs <= 0) {
        item.sprite.destroy();
        Matter.Composite.remove(this.matterEngine.world, item.body);
        this.bouncingDarts.splice(i, 1);
      }
    }
  }

  private renderAimOverlay(): void {
    this.aimGraphics.clear();
    const launch = this.computeLaunchVelocity();

    if (!launch) {
      this.drawThrowDock(0);
      this.aimGraphics.lineStyle(2, 0xffb020, 0.75);
      this.aimGraphics.lineBetween(this.dragStartX, this.dragStartY, this.dragCurX, this.dragCurY);
      return;
    }

    this.drawThrowDock(launch.powerRatio);

    // Pull-back sling line
    this.aimGraphics.lineStyle(2.5, 0xff6b1a, 0.85);
    this.aimGraphics.lineBetween(this.launchX, this.launchY, this.launchX + (this.dragCurX - this.dragStartX) * 0.35, this.launchY + (this.dragCurY - this.dragStartY) * 0.35);

    this.readyDart.setPosition(
      this.launchX + (this.dragCurX - this.dragStartX) * 0.22,
      this.launchY + (this.dragCurY - this.dragStartY) * 0.22
    );
    this.readyDart.setRotation(Math.atan2(launch.vy, launch.vx) + Math.PI / 2);

    // Trajectory dots
    const pts = this.simulateTrajectoryPoints(launch.vx, launch.vy);
    const maxVisible = Math.min(pts.length, this.diffConfig.trajectoryStepsShown);
    for (let i = 0; i < maxVisible; i += 2) {
      const p = pts[i];
      const alpha = 1 - i / Math.max(1, maxVisible);
      this.aimGraphics.fillStyle(0xff6b1a, alpha * 0.85);
      this.aimGraphics.fillCircle(p.x, p.y, 3.2);
    }

    // Full reticle on Intern (Easy) mode
    if (this.diffConfig.id === 'intern' && pts.length > 0) {
      const tip = pts[pts.length - 1];
      this.aimGraphics.lineStyle(2, 0xff2a4b, 0.85);
      this.aimGraphics.strokeCircle(tip.x, tip.y, 12);
      this.aimGraphics.lineBetween(tip.x - 16, tip.y, tip.x + 16, tip.y);
      this.aimGraphics.lineBetween(tip.x, tip.y - 16, tip.x, tip.y + 16);
    }
  }

  private resolveDartImpact(flight: ActiveFlightDart): void {
    flight.resolved = true;
    const hitX = flight.body.position.x;
    const hitY = flight.body.position.y;
    const localX = hitX - this.boardContainer.x;
    const localY = hitY - this.boardContainer.y;

    this.throwsCount += 1;
    const record = evaluateDartHit(localX, localY, this.boardPlayableRadius, this.throwsCount);
    flight.shadow.destroy();

    if (record.isMiss) {
      // Bounce dart off the wall/rim using real Matter.js collision physics!
      soundEngine.playMissBounce();
      flight.sprite.setDepth(32);
      flight.body.isSensor = false;
      Matter.Body.setVelocity(flight.body, {
        x: (localX >= 0 ? 1 : -1) * (2.5 + Math.random() * 2.5),
        y: -3.2,
      });
      Matter.Body.setAngularVelocity(flight.body, (Math.random() - 0.5) * 0.35);

      this.bouncingDarts.push({
        body: flight.body,
        sprite: flight.sprite,
        lifeMs: 1400,
      });

      this.setTemporaryMood('smug', 900);
      this.spawnCallout(hitX, hitY - 12, record.callout, '#9CA3AF', 0);
    } else {
      // Clean corkboard stick! Remove Matter body and pin dart inside boardContainer
      Matter.Composite.remove(this.matterEngine.world, flight.body);
      flight.sprite.destroy();

      const stuck = this.createPinnedDart(localX, localY);
      this.boardContainer.add(stuck);
      this.stuckDarts.push(stuck);

      soundEngine.playBoardHit(record.multiplier, record.isBullseye);

      // Board spring wobble + flash ring
      this.boardWobbleVel = record.isBullseye ? 7.5 : 4.2;
      this.flashImpactRing(localX, localY, record.isBullseye ? 0xff2a4b : 0xff6b1a);
      this.spawnHitParticles(hitX, hitY, record.isBullseye ? 0xff2a4b : 0xff6b1a);

      // Cartoon manager expression reaction!
      if (record.isBullseye || record.multiplier === 3) {
        this.setTemporaryMood('dizzy', 1350);
      } else {
        this.setTemporaryMood('shocked', 950);
      }

      const calloutColor = record.isBullseye
        ? '#FF2A4B'
        : record.multiplier === 3
          ? '#FFB020'
          : '#FF6B1A';
      this.spawnCallout(hitX, hitY - 18, `${record.callout} +${record.score}`, calloutColor, record.score);
    }

    this.activeFlight = null;
    this.callbacks.onDartScored(record);

    if (this.throwsCount < TOTAL_DARTS_PER_ROUND) {
      this.time.delayedCall(340, () => {
        this.rollNextWind();
        this.readyDart
          .setScale(this.layout ? this.layout.dartScale : 1.18)
          .setPosition(this.launchX, this.launchY)
          .setRotation(0)
          .setVisible(true);
        this.canThrow = true;
      });
    }
  }

  private createPinnedDart(localX: number, localY: number): Phaser.GameObjects.Container {
    const c = this.add.container(localX, localY);
    const g = this.add.graphics();
    // Drop shadow on board
    g.fillStyle(0x000000, 0.45);
    g.fillEllipse(4, 6, 8, 5);
    // Steel tip embedded
    g.fillStyle(0x101218, 1);
    g.fillCircle(0, 0, 3);
    // Barrel angled upward-right
    g.lineStyle(4, 0xffb020, 1);
    g.lineBetween(0, 0, 7, -11);
    // Tail flight
    g.fillStyle(0xff2a4b, 1);
    g.fillTriangle(7, -11, 15, -18, 4, -21);
    g.fillStyle(0xff6b1a, 1);
    g.fillTriangle(7, -11, 17, -13, 10, -23);
    c.add(g);
    return c;
  }

  private flashImpactRing(lx: number, ly: number, color: number): void {
    this.boardHitFlash.clear();
    this.boardHitFlash.lineStyle(3, color, 1);
    this.boardHitFlash.strokeCircle(lx, ly, 10);
    this.tweens.add({
      targets: this.boardHitFlash,
      alpha: 0,
      duration: 280,
      onComplete: () => {
        this.boardHitFlash.clear();
        this.boardHitFlash.setAlpha(1);
      },
    });
  }

  private spawnHitParticles(x: number, y: number, color: number): void {
    for (let i = 0; i < 10; i++) {
      const spark = this.add.circle(x, y, Phaser.Math.Between(2, 4), color).setDepth(45);
      const ang = (Math.PI * 2 * i) / 10 + Math.random() * 0.3;
      const dist = Phaser.Math.Between(18, 46);
      this.tweens.add({
        targets: spark,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist,
        alpha: 0,
        scale: 0.2,
        duration: 320,
        ease: 'Cubic.easeOut',
        onComplete: () => spark.destroy(),
      });
    }
  }

  private spawnCallout(x: number, y: number, message: string, color: string, score: number): void {
    const label = this.add
      .text(x, y, message, {
        fontFamily: '"Barlow Condensed", sans-serif',
        fontSize: score >= 40 ? '26px' : '21px',
        fontStyle: '800',
        color,
        stroke: '#0B0D12',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(50);

    this.tweens.add({
      targets: label,
      y: y - 42,
      alpha: 0,
      scale: 1.12,
      duration: 850,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.isCreated || !this.scene.isActive()) return;
    const { width, height } = gameSize;
    if (width <= 0 || height <= 0) return;
    this.cameras.main.setViewport(0, 0, width, height);
    this.computeLayoutMetrics(width, height);
    this.layoutEnvironment(width, height);

    if (this.boardContainer && this.baseBoardRadius > 0) {
      this.boardContainer.setScale(this.boardPlayableRadius / this.baseBoardRadius);
    }
    if (this.floorBody) {
      Matter.Body.setPosition(this.floorBody, { x: width / 2, y: height + 40 });
    }
    if (this.windBadge) {
      this.windBadge
        .setPosition(this.layout.windBadgeX, this.layout.windBadgeY)
        .setScale(this.layout.windBadgeScale);
    }
    if (this.hintText) {
      this.hintText
        .setText(this.layout.hintText)
        .setFontSize(width < 520 ? '10px' : '12px')
        .setPosition(this.layout.hintX, this.layout.hintY)
        .setVisible(this.layout.showHint && this.throwsCount === 0 && this.canThrow);
    }
    if (this.readyDart && this.canThrow) {
      this.readyDart.setScale(this.layout.dartScale).setPosition(this.launchX, this.launchY);
    }
    this.drawThrowDock(0);
  }

  public shutdownScene(): void {
    this.scale.off('resize', this.handleResize, this);
    if (this.moodResetTimer) this.moodResetTimer.remove(false);
    this.stuckDarts.forEach((d) => d.destroy());
    this.stuckDarts = [];
  }
}
