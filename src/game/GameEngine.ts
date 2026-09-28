// Spirit Labyrinth: Ring of Ascension - Game Engine
// Core game logic, rendering, and systems
import { audioManager } from './AudioManager';

// ==================== TYPES ====================
export interface Stats {
  str: number;
  agi: number;
  int: number;
  vit: number;
  luck: number;
}

export interface Spirit {
  name: string;
  element: string;
  color: string;
  bonus: string;
  weakness: string;
  bonusStat: Partial<Stats>;
  weaknessStat: Partial<Stats>;
}

export interface Trait {
  name: string;
  description: string;
  bonusStat: Partial<Stats>;
  weaknessStat: Partial<Stats>;
}

export interface SpiritRing {
  id: string;
  tier: number;
  element: string;
  name: string;
  color: string;
  statBonus: Partial<Stats>;
  skill: Skill | null;
  passive: string;
  corrupted: boolean;
}

export interface Skill {
  name: string;
  damage: number;
  cooldown: number;
  currentCooldown: number;
  type: 'projectile' | 'aoe' | 'dash' | 'buff' | 'heal';
  element: string;
  description: string;
}

export interface Monster {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
  level: number;
  name: string;
  color: string;
  type: 'normal' | 'miniboss' | 'boss';
  state: 'idle' | 'chase' | 'attack' | 'cooldown' | 'dead';
  aggroRange: number;
  attackRange: number;
  attackCooldown: number;
  currentAttackCooldown: number;
  knockbackX: number;
  knockbackY: number;
  hitFlash: number;
  deathTimer: number;
  vx: number;
  vy: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface DamageNumber {
  x: number;
  y: number;
  value: number;
  life: number;
  color: string;
  isCrit: boolean;
}

export interface Pickup {
  x: number;
  y: number;
  type: 'health' | 'mp' | 'shard';
  value: number;
  life: number;
}

export interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  element: string;
  life: number;
  owner: 'player' | 'monster';
  color: string;
  size: number;
}

export interface Room {
  x: number;
  y: number;
  width: number;
  height: number;
  cleared: boolean;
  hasBoss: boolean;
  hasChest: boolean;
  monsters: Monster[];
}

export interface PlayerState {
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  attack: number;
  magicPower: number;
  defense: number;
  speed: number;
  critChance: number;
  dodge: number;
  stats: Stats;
  spirit: Spirit;
  trait: Trait;
  rings: (SpiritRing | null)[];
  soulShards: number;
  combo: number;
  maxCombo: number;
  comboTimer: number;
  hitsTaken: number;
  damageDealt: number;
  facing: { x: number; y: number };
  isDashing: boolean;
  dashCooldown: number;
  dashTimer: number;
  iframes: number;
  attackTimer: number;
  attackCombo: number;
  hitFlash: number;
  knockbackX: number;
  knockbackY: number;
  killsWithoutT4Plus: number;
  floor: number;
  vx: number;
  vy: number;
}

export interface MetaProgress {
  soulShards: number;
  upgrades: {
    vitality: number;
    strength: number;
    luck: number;
    dash: number;
    ringSlots: number;
  };
  unlockedSpirits: string[];
  runsCompleted: number;
  bestFloor: number;
}

export interface GameInput {
  keys: Set<string>;
  mouse: { x: number; y: number; down: boolean; rightDown: boolean };
}

export type GameScreen = 'title' | 'character' | 'game' | 'ring_menu' | 'absorption' | 'death' | 'meta' | 'victory';

// ==================== CONSTANTS ====================
export const SPIRITS: Spirit[] = [
  { name: 'Phoenix', element: 'Fire', color: '#ff4400', bonus: '+10% Fire DMG', weakness: '-5% Water DEF', bonusStat: { str: 2 }, weaknessStat: { vit: -1 } },
  { name: 'Abyss', element: 'Shadow', color: '#6600cc', bonus: '+10% Dodge', weakness: '-10% Max HP', bonusStat: { agi: 2 }, weaknessStat: { vit: -2 } },
  { name: 'Tempest', element: 'Wind', color: '#00ccff', bonus: '+15% Move Speed', weakness: '-10% DMG', bonusStat: { agi: 3 }, weaknessStat: { str: -1 } },
  { name: 'Gaia', element: 'Earth', color: '#88aa00', bonus: '+20% Max HP', weakness: '-10% Speed', bonusStat: { vit: 3 }, weaknessStat: { agi: -1 } },
  { name: 'Radiant', element: 'Light', color: '#ffdd00', bonus: '+10% Healing', weakness: '-15% Night DMG', bonusStat: { int: 2 }, weaknessStat: { str: -1 } },
];

export const TRAITS: Trait[] = [
  { name: 'Bloodlust', description: '+15% DMG, -10% DEF', bonusStat: { str: 3 }, weaknessStat: { vit: -2 } },
  { name: 'Fragile Genius', description: '+20% INT, -15% HP', bonusStat: { int: 4 }, weaknessStat: { vit: -3 } },
  { name: 'Iron Will', description: '+10% DEF, -5% Speed', bonusStat: { vit: 2 }, weaknessStat: { agi: -1 } },
  { name: 'Lucky Star', description: '+20% LUCK, -10% STR', bonusStat: { luck: 4 }, weaknessStat: { str: -2 } },
];

export const ELEMENT_COLORS: Record<string, string> = {
  Fire: '#ff4400',
  Water: '#0066ff',
  Wind: '#00ccff',
  Shadow: '#6600cc',
  Light: '#ffdd00',
  Earth: '#88aa00',
};

export const TIER_COLORS = ['#ffffff', '#ffff00', '#aa00ff', '#333333', '#ff0000', '#ffd700'];
export const TIER_NAMES = ['White', 'Yellow', 'Purple', 'Black', 'Red', 'Gold'];

const SKILL_DB: Record<string, Record<number, Skill>> = {
  Fire: {
    3: { name: 'Fireball', damage: 30, cooldown: 2, currentCooldown: 0, type: 'projectile', element: 'Fire', description: 'Launches a fireball that burns' },
    4: { name: 'Flame Dash', damage: 40, cooldown: 5, currentCooldown: 0, type: 'dash', element: 'Fire', description: 'Dash through enemies with flames' },
    5: { name: 'Meteor', damage: 100, cooldown: 15, currentCooldown: 0, type: 'aoe', element: 'Fire', description: 'Call down a devastating meteor' },
    6: { name: 'Phoenix Rebirth', damage: 0, cooldown: 999, currentCooldown: 0, type: 'heal', element: 'Fire', description: 'Revive with 50% HP (1x per run)' },
  },
  Shadow: {
    3: { name: 'Shadow Bolt', damage: 25, cooldown: 1.5, currentCooldown: 0, type: 'projectile', element: 'Shadow', description: 'Dark energy projectile' },
    4: { name: 'Shadow Step', damage: 35, cooldown: 4, currentCooldown: 0, type: 'dash', element: 'Shadow', description: 'Teleport behind enemies' },
    5: { name: 'Void Pull', damage: 80, cooldown: 12, currentCooldown: 0, type: 'aoe', element: 'Shadow', description: 'Pull all enemies to center' },
    6: { name: 'Eclipse', damage: 150, cooldown: 30, currentCooldown: 0, type: 'aoe', element: 'Shadow', description: 'Darkness engulfs all' },
  },
  Wind: {
    3: { name: 'Wind Blade', damage: 20, cooldown: 1, currentCooldown: 0, type: 'projectile', element: 'Wind', description: 'Fast wind projectile' },
    4: { name: 'Gale Step', damage: 30, cooldown: 3, currentCooldown: 0, type: 'dash', element: 'Wind', description: 'Swift wind dash' },
    5: { name: 'Tornado', damage: 90, cooldown: 14, currentCooldown: 0, type: 'aoe', element: 'Wind', description: 'Summon a devastating tornado' },
    6: { name: "Storm God's Eye", damage: 130, cooldown: 25, currentCooldown: 0, type: 'aoe', element: 'Wind', description: 'Eye of the storm destroys all' },
  },
  Earth: {
    3: { name: 'Rock Throw', damage: 35, cooldown: 2.5, currentCooldown: 0, type: 'projectile', element: 'Earth', description: 'Heavy rock projectile' },
    4: { name: 'Earth Wall', damage: 0, cooldown: 8, currentCooldown: 0, type: 'buff', element: 'Earth', description: 'Raise a protective wall' },
    5: { name: 'Earthquake', damage: 110, cooldown: 16, currentCooldown: 0, type: 'aoe', element: 'Earth', description: 'Shake the ground violently' },
    6: { name: "Gaia's Embrace", damage: 0, cooldown: 60, currentCooldown: 0, type: 'heal', element: 'Earth', description: 'Full HP restore' },
  },
  Light: {
    3: { name: 'Holy Light', damage: 28, cooldown: 2, currentCooldown: 0, type: 'projectile', element: 'Light', description: 'Beam of holy energy' },
    4: { name: 'Light Shield', damage: 0, cooldown: 10, currentCooldown: 0, type: 'buff', element: 'Light', description: 'Protective barrier' },
    5: { name: 'Judgement', damage: 120, cooldown: 18, currentCooldown: 0, type: 'aoe', element: 'Light', description: 'Divine punishment from above' },
    6: { name: 'Divine Ascension', damage: 200, cooldown: 45, currentCooldown: 0, type: 'aoe', element: 'Light', description: 'Ascend and smite all' },
  },
};

// ==================== GAME ENGINE ====================
export class GameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  width: number = 1280;
  height: number = 720;
  
  screen: GameScreen = 'title';
  player: PlayerState | null = null;
  monsters: Monster[] = [];
  particles: Particle[] = [];
  projectiles: Projectile[] = [];
  rooms: Room[] = [];
  currentRoom: number = 0;
  
  camera = { x: 0, y: 0, zoom: 1.0, targetZoom: 1.0, shakeX: 0, shakeY: 0, shakeIntensity: 0 };
  
  damageNumbers: DamageNumber[] = [];
  pickups: Pickup[] = [];
  
  input: GameInput = { keys: new Set(), mouse: { x: 0, y: 0, down: false, rightDown: false } };
  
  hitstopTimer: number = 0;
  absorptionRing: SpiritRing | null = null;
  absorptionTimer: number = 0;
  
  metaProgress: MetaProgress = {
    soulShards: 0,
    upgrades: { vitality: 0, strength: 0, luck: 0, dash: 0, ringSlots: 0 },
    unlockedSpirits: ['Phoenix', 'Abyss', 'Tempest', 'Gaia', 'Radiant'],
    runsCompleted: 0,
    bestFloor: 0,
  };
  
  floorTimer: number = 0;
  gameTime: number = 0;
  floorTransitionTimer: number = 0;
  floorClearedTimer: number = 0;
  selectedSpirit: number = 0;
  selectedTrait: number = 0;
  statPoints: number = 20;
  tempStats: Stats = { str: 5, agi: 5, int: 5, vit: 5, luck: 0 };
  
  animFrame: number = 0;
  lastTime: number = 0;
  running: boolean = true;
  
  // Minimap data
  minimapRooms: { x: number; y: number; cleared: boolean; current: boolean; hasBoss: boolean }[] = [];
  
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.resize();
    this.loadMetaProgress();
    this.setupInput();
    audioManager.init();
  }
  
  resize() {
    const aspect = 16 / 9;
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (w / h > aspect) {
      this.height = h;
      this.width = h * aspect;
    } else {
      this.width = w;
      this.height = w / aspect;
    }
    this.canvas.width = this.width;
    this.canvas.height = this.height;
  }
  
  setupInput() {
    window.addEventListener('keydown', (e) => {
      this.input.keys.add(e.key.toLowerCase());
      this.handleKeyPress(e.key.toLowerCase());
    });
    window.addEventListener('keyup', (e) => {
      this.input.keys.delete(e.key.toLowerCase());
    });
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.input.mouse.x = e.clientX - rect.left;
      this.input.mouse.y = e.clientY - rect.top;
    });
    this.canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) this.input.mouse.down = true;
      if (e.button === 2) this.input.mouse.rightDown = true;
      this.handleMouseClick(e.button);
    });
    this.canvas.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.input.mouse.down = false;
      if (e.button === 2) this.input.mouse.rightDown = false;
    });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('resize', () => this.resize());
  }
  
  handleKeyPress(key: string) {
    // Global key: M to toggle sound
    if (key === 'm') {
      audioManager.toggle();
      audioManager.uiClick();
      return;
    }
    
    if (this.screen === 'title') {
      if (key === 'enter' || key === ' ') { this.screen = 'character'; audioManager.uiClick(); }
    } else if (this.screen === 'character') {
      if (key === 'enter') this.startGame();
      if (key === 'arrowleft') this.selectedSpirit = (this.selectedSpirit - 1 + SPIRITS.length) % SPIRITS.length;
      if (key === 'arrowright') this.selectedSpirit = (this.selectedSpirit + 1) % SPIRITS.length;
      if (key === 'arrowup') this.selectedTrait = (this.selectedTrait - 1 + TRAITS.length) % TRAITS.length;
      if (key === 'arrowdown') this.selectedTrait = (this.selectedTrait + 1) % TRAITS.length;
      if (key === '1' && this.statPoints > 0) { this.tempStats.str++; this.statPoints--; }
      if (key === '2' && this.statPoints > 0) { this.tempStats.agi++; this.statPoints--; }
      if (key === '3' && this.statPoints > 0) { this.tempStats.int++; this.statPoints--; }
      if (key === '4' && this.statPoints > 0) { this.tempStats.vit++; this.statPoints--; }
      if (key === '5' && this.statPoints > 0) { this.tempStats.luck++; this.statPoints--; }
    } else if (this.screen === 'game') {
      if (key === 'tab') { this.screen = 'ring_menu'; }
      if (key === ' ') this.playerDash();
      if (key === 'e') this.interact();
      if (key === 'q') this.useSkill(1);
      if (key === 'r') this.useUltimate();
      if (key === 'escape') {
        // Exit run - return to meta menu
        if (this.player) {
          this.metaProgress.soulShards += Math.floor(this.player.soulShards * 0.5); // Keep 50% of shards
          this.metaProgress.runsCompleted++;
          this.metaProgress.bestFloor = Math.max(this.metaProgress.bestFloor, this.player.floor);
          this.saveMetaProgress();
        }
        this.screen = 'meta';
      }
    } else if (this.screen === 'ring_menu') {
      if (key === 'tab' || key === 'escape') this.screen = 'game';
    } else if (this.screen === 'absorption') {
      if (key === ' ' || key === 'enter') this.absorbRing();
    } else if (this.screen === 'death') {
      if (key === 'enter') this.screen = 'meta';
    } else if (this.screen === 'meta') {
      if (key === 'enter') this.screen = 'character';
    } else if (this.screen === 'victory') {
      if (key === 'enter') this.screen = 'meta';
    }
  }
  
  handleMouseClick(button: number) {
    if (this.screen === 'game' && this.player) {
      if (button === 0) this.playerAttack();
      if (button === 2) this.useSkill(0);
    }
    if (this.screen === 'title') {
      this.screen = 'character';
    }
    if (this.screen === 'meta') {
      this.handleMetaClick();
    }
  }
  
  handleMetaClick() {
    // Handle upgrade buttons in meta screen
    const mx = this.input.mouse.x;
    const my = this.input.mouse.y;
    const cx = this.width / 2;
    const cy = this.height / 2;
    
    const upgrades = [
      { key: 'vitality' as const, x: cx - 200, y: cy - 50, cost: 50 },
      { key: 'strength' as const, x: cx - 200, y: cy + 20, cost: 50 },
      { key: 'luck' as const, x: cx - 200, y: cy + 90, cost: 50 },
      { key: 'dash' as const, x: cx + 50, y: cy - 50, cost: 100 },
      { key: 'ringSlots' as const, x: cx + 50, y: cy + 20, cost: 200 },
    ];
    
    for (const up of upgrades) {
      if (mx > up.x && mx < up.x + 150 && my > up.y && my < up.y + 40) {
        const level = this.metaProgress.upgrades[up.key];
        const cost = up.cost * (level + 1);
        if (this.metaProgress.soulShards >= cost && level < 5) {
          this.metaProgress.soulShards -= cost;
          this.metaProgress.upgrades[up.key]++;
          this.saveMetaProgress();
        }
      }
    }
    
    // Start run button
    if (mx > cx - 100 && mx < cx + 100 && my > cy + 180 && my < cy + 230) {
      this.screen = 'character';
    }
  }
  
  // ==================== GAME START ====================
  startGame() {
    const spirit = SPIRITS[this.selectedSpirit];
    const trait = TRAITS[this.selectedTrait];
    
    const finalStats: Stats = {
      str: this.tempStats.str + (spirit.bonusStat.str || 0) + (trait.bonusStat.str || 0) + (spirit.weaknessStat.str || 0) + (trait.weaknessStat.str || 0),
      agi: this.tempStats.agi + (spirit.bonusStat.agi || 0) + (trait.bonusStat.agi || 0) + (spirit.weaknessStat.agi || 0) + (trait.weaknessStat.agi || 0),
      int: this.tempStats.int + (spirit.bonusStat.int || 0) + (trait.bonusStat.int || 0) + (spirit.weaknessStat.int || 0) + (trait.weaknessStat.int || 0),
      vit: this.tempStats.vit + (spirit.bonusStat.vit || 0) + (trait.bonusStat.vit || 0) + (spirit.weaknessStat.vit || 0) + (trait.weaknessStat.vit || 0),
      luck: this.tempStats.luck + (spirit.bonusStat.luck || 0) + (trait.bonusStat.luck || 0) + (spirit.weaknessStat.luck || 0) + (trait.weaknessStat.luck || 0),
    };
    
    // Apply meta upgrades
    finalStats.vit += this.metaProgress.upgrades.vitality * 2;
    finalStats.str += this.metaProgress.upgrades.strength;
    finalStats.luck += this.metaProgress.upgrades.luck;
    
    const maxHp = 100 + finalStats.vit * 10 + this.metaProgress.upgrades.vitality * 10;
    const maxMp = 50 + finalStats.int * 5;
    const maxRings = 6 + this.metaProgress.upgrades.ringSlots;
    
    this.player = {
      x: 400, y: 300, width: 32, height: 32,
      hp: maxHp, maxHp: maxHp,
      mp: maxMp, maxMp: maxMp,
      attack: 10 + finalStats.str * 2,
      magicPower: 10 + finalStats.int * 2,
      defense: 5 + finalStats.vit,
      speed: 200 + finalStats.agi * 2,
      critChance: 5 + finalStats.agi * 0.5,
      dodge: 3 + finalStats.agi * 0.3,
      stats: finalStats,
      spirit: spirit,
      trait: trait,
      rings: new Array(Math.min(maxRings, 9)).fill(null),
      soulShards: 0,
      combo: 0, maxCombo: 0, comboTimer: 0,
      hitsTaken: 0, damageDealt: 0,
      facing: { x: 1, y: 0 },
      isDashing: false, dashCooldown: 0, dashTimer: 0, iframes: 0,
      attackTimer: 0, attackCombo: 0,
      hitFlash: 0, knockbackX: 0, knockbackY: 0,
      killsWithoutT4Plus: 0, floor: 1,
      vx: 0, vy: 0,
    };
    
    this.generateFloor();
    this.screen = 'game';
    this.gameTime = 0;
    this.floorTimer = 0;
  }
  
  // ==================== FLOOR GENERATION ====================
  teleporters: { x: number; y: number; targetX: number; targetY: number; id: string }[] = [];
  exploredAreas: Set<string> = new Set();
  fogRadius: number = 120; // Smaller = harder to see
  teleporterWarning: { x: number; y: number } | null = null;
  deathPits: { x: number; y: number; damage: number }[] = [];
  retreatPortal: { x: number; y: number } | null = null;
  
  generateFloor() {
    this.rooms = [];
    this.monsters = [];
    this.projectiles = [];
    this.particles = [];
    this.damageNumbers = [];
    this.pickups = [];
    this.teleporters = [];
    this.exploredAreas = new Set();
    this.deathPits = [];
    
    const floor = this.player!.floor;
    
    // Generate massive confusing labyrinth
    this.generateMazeLabyrinth(floor);
  }
  
  generateMazeLabyrinth(floor: number) {
    // Maze parameters - MASSIVE and confusing
    const mazeWidth = 12 + floor * 3; // 15-42 cells wide
    const mazeHeight = 12 + floor * 3; // 15-42 cells tall
    const cellSize = 120; // Size of each maze cell
    
    // Create maze using recursive backtracker algorithm
    const maze: boolean[][] = [];
    for (let y = 0; y < mazeHeight; y++) {
      maze[y] = [];
      for (let x = 0; x < mazeWidth; x++) {
        maze[y][x] = false; // false = wall, true = path
      }
    }
    
    // Recursive backtracker
    const stack: { x: number; y: number }[] = [];
    const startX = 1;
    const startY = 1;
    maze[startY][startX] = true;
    stack.push({ x: startX, y: startY });
    
    while (stack.length > 0) {
      const current = stack[stack.length - 1];
      const neighbors: { x: number; y: number; dx: number; dy: number }[] = [];
      
      // Check all 4 directions
      const dirs = [
        { dx: 0, dy: -2 }, // up
        { dx: 2, dy: 0 },  // right
        { dx: 0, dy: 2 },  // down
        { dx: -2, dy: 0 }  // left
      ];
      
      for (const dir of dirs) {
        const nx = current.x + dir.dx;
        const ny = current.y + dir.dy;
        if (nx > 0 && nx < mazeWidth - 1 && ny > 0 && ny < mazeHeight - 1 && !maze[ny][nx]) {
          neighbors.push({ x: nx, y: ny, dx: dir.dx, dy: dir.dy });
        }
      }
      
      if (neighbors.length > 0) {
        const next = neighbors[Math.floor(Math.random() * neighbors.length)];
        // Carve path
        maze[current.y + next.dy / 2][current.x + next.dx / 2] = true;
        maze[next.y][next.x] = true;
        stack.push({ x: next.x, y: next.y });
      } else {
        stack.pop();
      }
    }
    
    // Add extra passages to create loops and confusion (20% chance)
    for (let y = 1; y < mazeHeight - 1; y++) {
      for (let x = 1; x < mazeWidth - 1; x++) {
        if (!maze[y][x] && Math.random() < 0.2) {
          maze[y][x] = true;
        }
      }
    }
    
    // Convert maze to rooms
    let roomId = 0;
    const roomMap: Map<string, number> = new Map();
    
    for (let y = 0; y < mazeHeight; y++) {
      for (let x = 0; x < mazeWidth; x++) {
        if (maze[y][x]) {
          const roomX = x * cellSize;
          const roomY = y * cellSize;
          const roomWidth = cellSize;
          const roomHeight = cellSize;
          
          const room: Room = {
            x: roomX,
            y: roomY,
            width: roomWidth,
            height: roomHeight,
            cleared: false,
            hasBoss: false,
            hasChest: Math.random() < 0.1,
            monsters: [],
          };
          
          this.rooms.push(room);
          roomMap.set(`${x},${y}`, roomId);
          roomId++;
        }
      }
    }
    
    // Place player at start
    if (this.rooms.length > 0) {
      this.player!.x = this.rooms[0].x + cellSize / 2;
      this.player!.y = this.rooms[0].y + cellSize / 2;
    }
    
    // Add retreat portal at start (lets player exit run early)
    this.retreatPortal = {
      x: this.rooms[0].x + cellSize / 2 + 40,
      y: this.rooms[0].y + cellSize / 2,
    };
    
    // Find furthest room for exit/boss
    let maxDist = 0;
    let exitRoomIdx = 0;
    for (let i = 0; i < this.rooms.length; i++) {
      const dx = this.rooms[i].x - this.rooms[0].x;
      const dy = this.rooms[i].y - this.rooms[0].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > maxDist) {
        maxDist = dist;
        exitRoomIdx = i;
      }
    }
    
    // Place boss in exit room
    if (floor % 10 === 0 || floor === 10) {
      const bossRoom = this.rooms[exitRoomIdx];
      const boss = this.createBoss(bossRoom.x + cellSize / 2, bossRoom.y + cellSize / 2, floor);
      bossRoom.monsters.push(boss);
      this.monsters.push(boss);
    } else {
      // Place exit portal
      const exitRoom = this.rooms[exitRoomIdx];
      exitRoom.hasBoss = true; // Mark as exit room
    }
    
    // Spawn monsters in random rooms (not start or exit)
    const monsterRooms = this.rooms.slice(1, -1);
    for (const room of monsterRooms) {
      // Higher chance of monsters on higher floors
      const monsterChance = 0.5 + floor * 0.03;
      if (Math.random() < monsterChance) {
        const numMonsters = 1 + Math.floor(Math.random() * (2 + floor / 3));
        for (let j = 0; j < numMonsters; j++) {
          const monster = this.createMonster(
            room.x + 20 + Math.random() * (cellSize - 40),
            room.y + 20 + Math.random() * (cellSize - 40),
            floor
          );
          room.monsters.push(monster);
          this.monsters.push(monster);
        }
      }
      
      // Mini-boss in some rooms
      if (Math.random() < 0.08 + floor * 0.005) {
        const miniBoss = this.createMiniBoss(room.x + cellSize / 2, room.y + cellSize / 2, floor);
        room.monsters.push(miniBoss);
        this.monsters.push(miniBoss);
      }
    }
    
    // Add teleport traps (15-25% of rooms depending on floor)
    const teleporterRooms = this.rooms.filter((_, i) => i > 0 && i < this.rooms.length - 1);
    const teleporterChance = 0.15 + floor * 0.01; // More teleporters on higher floors
    const numTeleporters = Math.floor(teleporterRooms.length * teleporterChance);
    
    for (let i = 0; i < numTeleporters; i++) {
      const room = teleporterRooms[Math.floor(Math.random() * teleporterRooms.length)];
      // Teleport to a random room (often to dead ends or far away)
      const targetRoom = this.rooms[Math.floor(Math.random() * this.rooms.length)];
      
      // Make sure teleporter doesn't go to start or exit
      if (targetRoom !== this.rooms[0] && !targetRoom.hasBoss) {
        this.teleporters.push({
          x: room.x + cellSize / 2,
          y: room.y + cellSize / 2,
          targetX: targetRoom.x + cellSize / 2,
          targetY: targetRoom.y + cellSize / 2,
          id: Math.random().toString(36).substr(2, 9),
        });
      }
    }
    
    // Add death pit traps (spikes that damage player)
    this.deathPits = [];
    const numDeathPits = Math.floor(this.rooms.length * 0.05);
    for (let i = 0; i < numDeathPits; i++) {
      const room = this.rooms[Math.floor(Math.random() * this.rooms.length)];
      if (room !== this.rooms[0] && !room.hasBoss) {
        this.deathPits.push({
          x: room.x + 20 + Math.random() * (cellSize - 40),
          y: room.y + 20 + Math.random() * (cellSize - 40),
          damage: 5 + floor,
        });
      }
    }
    
    this.updateMinimap();
  }
  
  createMonster(x: number, y: number, floor: number): Monster {
    const types = [
      { name: 'Spirit Wolf', color: '#8888ff', hp: 60, attack: 10, defense: 3, speed: 150, width: 28, height: 28 },
      { name: 'Vine Crawler', color: '#44aa44', hp: 90, attack: 8, defense: 6, speed: 80, width: 32, height: 32 },
      { name: 'Crystal Bat', color: '#aa44ff', hp: 45, attack: 12, defense: 2, speed: 180, width: 24, height: 24 },
      { name: 'Shadow Wisp', color: '#6644aa', hp: 55, attack: 14, defense: 1, speed: 160, width: 20, height: 20 },
    ];
    
    const type = types[Math.floor(Math.random() * types.length)];
    const levelScale = 1 + (floor - 1) * 0.15;
    
    return {
      id: Math.random().toString(36).substr(2, 9),
      x, y, width: type.width, height: type.height,
      hp: Math.floor(type.hp * levelScale),
      maxHp: Math.floor(type.hp * levelScale),
      attack: Math.floor(type.attack * levelScale),
      defense: Math.floor(type.defense * levelScale),
      speed: type.speed,
      level: floor,
      name: type.name,
      color: type.color,
      type: 'normal',
      state: 'idle',
      aggroRange: 200,
      attackRange: 40,
      attackCooldown: 1.5,
      currentAttackCooldown: 0,
      knockbackX: 0, knockbackY: 0,
      hitFlash: 0, deathTimer: 0,
      vx: 0, vy: 0,
    };
  }
  
  createMiniBoss(x: number, y: number, floor: number): Monster {
    const levelScale = 1 + (floor - 1) * 0.15;
    return {
      id: Math.random().toString(36).substr(2, 9),
      x, y, width: 48, height: 48,
      hp: Math.floor(300 * levelScale),
      maxHp: Math.floor(300 * levelScale),
      attack: Math.floor(18 * levelScale),
      defense: Math.floor(10 * levelScale),
      speed: 100,
      level: floor + 3,
      name: 'Ancient Treant',
      color: '#556b2f',
      type: 'miniboss',
      state: 'idle',
      aggroRange: 300,
      attackRange: 60,
      attackCooldown: 2.0,
      currentAttackCooldown: 0,
      knockbackX: 0, knockbackY: 0,
      hitFlash: 0, deathTimer: 0,
      vx: 0, vy: 0,
    };
  }
  
  createBoss(x: number, y: number, floor: number): Monster {
    const levelScale = 1 + (floor - 1) * 0.2;
    return {
      id: Math.random().toString(36).substr(2, 9),
      x, y, width: 64, height: 64,
      hp: Math.floor(800 * levelScale),
      maxHp: Math.floor(800 * levelScale),
      attack: Math.floor(25 * levelScale),
      defense: Math.floor(15 * levelScale),
      speed: 80,
      level: floor + 5,
      name: 'Spirit Emperor',
      color: '#ffd700',
      type: 'boss',
      state: 'idle',
      aggroRange: 500,
      attackRange: 80,
      attackCooldown: 2.5,
      currentAttackCooldown: 0,
      knockbackX: 0, knockbackY: 0,
      hitFlash: 0, deathTimer: 0,
      vx: 0, vy: 0,
    };
  }
  
  // ==================== PLAYER ACTIONS ====================
  playerAttack() {
    if (!this.player || this.player.attackTimer > 0) return;
    
    this.player.attackTimer = 0.3;
    this.player.attackCombo = (this.player.attackCombo + 1) % 3;
    
    // Calculate attack direction towards mouse
    const worldMouseX = (this.input.mouse.x - this.width / 2) / this.camera.zoom + this.camera.x;
    const worldMouseY = (this.input.mouse.y - this.height / 2) / this.camera.zoom + this.camera.y;
    const dx = worldMouseX - this.player.x;
    const dy = worldMouseY - this.player.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 0) {
      this.player.facing.x = dx / dist;
      this.player.facing.y = dy / dist;
    }
    
    // Check hits
    const attackRange = 60 + this.player.attackCombo * 10;
    const attackAngle = Math.PI / 3;
    
    for (const monster of this.monsters) {
      if (monster.state === 'dead') continue;
      const mdx = monster.x - this.player.x;
      const mdy = monster.y - this.player.y;
      const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
      
      if (mDist < attackRange + monster.width / 2) {
        const angle = Math.atan2(mdy, mdx);
        const facingAngle = Math.atan2(this.player.facing.y, this.player.facing.x);
        let angleDiff = Math.abs(angle - facingAngle);
        if (angleDiff > Math.PI) angleDiff = 2 * Math.PI - angleDiff;
        
        if (angleDiff < attackAngle) {
          this.hitMonster(monster, this.player.attack * (1 + this.player.attackCombo * 0.2));
        }
      }
    }
    
    // Attack particles
    for (let i = 0; i < 5; i++) {
      this.particles.push({
        x: this.player.x + this.player.facing.x * 30,
        y: this.player.y + this.player.facing.y * 30,
        vx: this.player.facing.x * 100 + (Math.random() - 0.5) * 100,
        vy: this.player.facing.y * 100 + (Math.random() - 0.5) * 100,
        life: 0.3, maxLife: 0.3,
        color: this.player.spirit.color,
        size: 4 + Math.random() * 4,
      });
    }
    
    this.camera.shakeIntensity = 3;
  }
  
  playerDash() {
    if (!this.player || this.player.dashCooldown > 0 || this.player.isDashing) return;
    
    this.player.isDashing = true;
    this.player.dashTimer = 0.2;
    this.player.dashCooldown = 0.8 - this.metaProgress.upgrades.dash * 0.1;
    this.player.iframes = 0.3 + this.metaProgress.upgrades.dash * 0.05;
    audioManager.dash();
    
    // Dash in facing direction or movement direction
    let dx = this.player.facing.x;
    let dy = this.player.facing.y;
    if (this.input.keys.has('w') || this.input.keys.has('a') || this.input.keys.has('s') || this.input.keys.has('d')) {
      dx = 0; dy = 0;
      if (this.input.keys.has('a')) dx -= 1;
      if (this.input.keys.has('d')) dx += 1;
      if (this.input.keys.has('w')) dy -= 1;
      if (this.input.keys.has('s')) dy += 1;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len > 0) { dx /= len; dy /= len; }
    }
    
    this.player.vx = dx * 600;
    this.player.vy = dy * 600;
    
    // Dash particles
    for (let i = 0; i < 8; i++) {
      this.particles.push({
        x: this.player.x, y: this.player.y,
        vx: -dx * 50 + (Math.random() - 0.5) * 80,
        vy: -dy * 50 + (Math.random() - 0.5) * 80,
        life: 0.4, maxLife: 0.4,
        color: '#ffffff',
        size: 3 + Math.random() * 3,
      });
    }
  }
  
  useSkill(slot: number) {
    if (!this.player) return;
    const ring = this.player.rings[slot];
    if (!ring || !ring.skill) return;
    if (ring.skill.currentCooldown > 0) return;
    if (this.player.mp < 15) return;
    
    this.player.mp -= 15;
    ring.skill.currentCooldown = ring.skill.cooldown;
    audioManager.skill();
    
    const skill = ring.skill;
    
    if (skill.type === 'projectile') {
      const worldMouseX = (this.input.mouse.x - this.width / 2) / this.camera.zoom + this.camera.x;
      const worldMouseY = (this.input.mouse.y - this.height / 2) / this.camera.zoom + this.camera.y;
      const dx = worldMouseX - this.player.x;
      const dy = worldMouseY - this.player.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      this.projectiles.push({
        x: this.player.x, y: this.player.y,
        vx: (dx / dist) * 400, vy: (dy / dist) * 400,
        damage: skill.damage + this.player.magicPower,
        element: skill.element,
        life: 2, owner: 'player',
        color: ELEMENT_COLORS[skill.element] || '#ffffff',
        size: 8,
      });
    } else if (skill.type === 'aoe') {
      // Damage all monsters in range
      for (const monster of this.monsters) {
        if (monster.state === 'dead') continue;
        const dx = monster.x - this.player.x;
        const dy = monster.y - this.player.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 200) {
          this.hitMonster(monster, skill.damage + this.player.magicPower);
        }
      }
      // AoE particles
      for (let i = 0; i < 20; i++) {
        const angle = (i / 20) * Math.PI * 2;
        this.particles.push({
          x: this.player.x, y: this.player.y,
          vx: Math.cos(angle) * 200, vy: Math.sin(angle) * 200,
          life: 0.5, maxLife: 0.5,
          color: ELEMENT_COLORS[skill.element] || '#ffffff',
          size: 6,
        });
      }
      this.camera.shakeIntensity = 8;
    } else if (skill.type === 'dash') {
      this.playerDash();
      // Also damage nearby
      for (const monster of this.monsters) {
        if (monster.state === 'dead') continue;
        const dx = monster.x - this.player.x;
        const dy = monster.y - this.player.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 80) {
          this.hitMonster(monster, skill.damage + this.player.magicPower);
        }
      }
    } else if (skill.type === 'heal') {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + this.player.maxHp * 0.5);
      for (let i = 0; i < 15; i++) {
        this.particles.push({
          x: this.player.x + (Math.random() - 0.5) * 40,
          y: this.player.y + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 50,
          vy: -50 - Math.random() * 50,
          life: 0.8, maxLife: 0.8,
          color: '#00ff88',
          size: 5,
        });
      }
    } else if (skill.type === 'buff') {
      this.player.defense += 10;
      for (let i = 0; i < 10; i++) {
        this.particles.push({
          x: this.player.x + (Math.random() - 0.5) * 40,
          y: this.player.y + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 30,
          vy: -30 - Math.random() * 30,
          life: 0.6, maxLife: 0.6,
          color: '#88aaff',
          size: 4,
        });
      }
    }
  }
  
  useUltimate() {
    if (!this.player) return;
    const t5Ring = this.player.rings.find(r => r && r.tier >= 5);
    if (!t5Ring || !t5Ring.skill) return;
    if (this.player.mp < 50) return;
    
    this.player.mp -= 50;
    t5Ring.skill.currentCooldown = t5Ring.skill.cooldown;
    
    // Ultimate: massive AoE
    for (const monster of this.monsters) {
      if (monster.state === 'dead') continue;
      const dx = monster.x - this.player.x;
      const dy = monster.y - this.player.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 350) {
        this.hitMonster(monster, t5Ring.skill.damage + this.player.magicPower * 2);
      }
    }
    
    for (let i = 0; i < 40; i++) {
      const angle = (i / 40) * Math.PI * 2;
      this.particles.push({
        x: this.player.x, y: this.player.y,
        vx: Math.cos(angle) * 300, vy: Math.sin(angle) * 300,
        life: 0.8, maxLife: 0.8,
        color: TIER_COLORS[t5Ring.tier - 1],
        size: 8,
      });
    }
    this.camera.shakeIntensity = 12;
  }
  
  interact() {
    if (!this.player) return;
    const p = this.player;
    
    // Check retreat portal (early exit)
    if (this.retreatPortal) {
      const dx = p.x - this.retreatPortal.x;
      const dy = p.y - this.retreatPortal.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 50) {
        // Retreat - keep 50% of shards
        this.metaProgress.soulShards += Math.floor(p.soulShards * 0.5);
        this.metaProgress.runsCompleted++;
        this.metaProgress.bestFloor = Math.max(this.metaProgress.bestFloor, p.floor);
        this.saveMetaProgress();
        this.screen = 'meta';
        return;
      }
    }
    
    // Check for exit portal (all monsters dead)
    const allMonstersDead = this.monsters.every(m => m.state === 'dead');
    if (allMonstersDead) {
      // Find the exit room (marked with hasBoss in maze)
      const exitRoom = this.rooms.find(r => r.hasBoss);
      if (exitRoom) {
        const portalX = exitRoom.x + exitRoom.width / 2;
        const portalY = exitRoom.y + exitRoom.height / 2;
        const dx = p.x - portalX;
        const dy = p.y - portalY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 80) {
          this.nextFloor();
          return;
        }
      }
    }
    
    // Check for chests
    for (const room of this.rooms) {
      if (room.hasChest) {
        const chestX = room.x + room.width - 40;
        const chestY = room.y + 40;
        const dx = p.x - chestX;
        const dy = p.y - chestY;
        if (Math.sqrt(dx * dx + dy * dy) < 40) {
          room.hasChest = false;
          // Open chest - give rewards
          const reward = Math.random();
          if (reward < 0.4) {
            p.hp = Math.min(p.maxHp, p.hp + 30);
            this.damageNumbers.push({ x: chestX, y: chestY - 20, value: 30, life: 1, color: '#00ff44', isCrit: false });
          } else if (reward < 0.7) {
            p.mp = Math.min(p.maxMp, p.mp + 25);
            this.damageNumbers.push({ x: chestX, y: chestY - 20, value: 25, life: 1, color: '#4488ff', isCrit: false });
          } else {
            p.soulShards += 15;
            this.damageNumbers.push({ x: chestX, y: chestY - 20, value: 15, life: 1, color: '#ff88ff', isCrit: false });
          }
          // Chest particles
          for (let i = 0; i < 10; i++) {
            this.particles.push({
              x: chestX, y: chestY,
              vx: (Math.random() - 0.5) * 100,
              vy: -50 - Math.random() * 80,
              life: 0.6, maxLife: 0.6,
              color: '#ffdd00',
              size: 4 + Math.random() * 4,
            });
          }
          audioManager.uiClick();
          return;
        }
      }
    }
  }
  
  // ==================== COMBAT ====================
  hitMonster(monster: Monster, baseDamage: number) {
    if (!this.player) return;
    
    const isCrit = Math.random() * 100 < this.player.critChance;
    const critMult = isCrit ? 2.0 : 1.0;
    const elementMult = this.getElementMultiplier(this.player.spirit.element, monster.name);
    const damage = Math.max(1, Math.floor((baseDamage * critMult * elementMult) - monster.defense));
    
    monster.hp -= damage;
    monster.hitFlash = 0.15;
    this.player.damageDealt += damage;
    
    // Knockback
    const dx = monster.x - this.player.x;
    const dy = monster.y - this.player.y;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    monster.knockbackX = (dx / dist) * 50;
    monster.knockbackY = (dy / dist) * 50;
    
    // Hit particles
    for (let i = 0; i < 4; i++) {
      this.particles.push({
        x: monster.x, y: monster.y,
        vx: (Math.random() - 0.5) * 150,
        vy: (Math.random() - 0.5) * 150,
        life: 0.3, maxLife: 0.3,
        color: isCrit ? '#ffff00' : '#ff4444',
        size: isCrit ? 6 : 4,
      });
    }
    
    // Hitstop
    this.hitstopTimer = 0.05;
    this.camera.shakeIntensity = isCrit ? 6 : 3;
    
    // Audio
    if (isCrit) audioManager.critHit();
    else audioManager.hit();
    
    // Damage number
    this.damageNumbers.push({
      x: monster.x + (Math.random() - 0.5) * 20,
      y: monster.y - 20,
      value: damage,
      life: 0.8,
      color: isCrit ? '#ffff00' : '#ffffff',
      isCrit: isCrit,
    });
    
    // Combo
    this.player.combo++;
    this.player.comboTimer = 3;
    if (this.player.combo > this.player.maxCombo) this.player.maxCombo = this.player.combo;
    
    // Check death
    if (monster.hp <= 0) {
      monster.state = 'dead';
      monster.deathTimer = 0.5;
      audioManager.monsterDeath();
      this.onMonsterDeath(monster);
    }
  }
  
  getElementMultiplier(playerElement: string, monsterName: string): number {
    // Simple element system
    const advantages: Record<string, string[]> = {
      Fire: ['Vine Crawler', 'Ancient Treant'],
      Water: ['Spirit Wolf', 'Fire'],
      Wind: ['Crystal Bat', 'Shadow Wisp'],
      Shadow: ['Crystal Bat'],
      Light: ['Shadow Wisp'],
      Earth: ['Spirit Wolf'],
    };
    for (const [elem, weak] of Object.entries(advantages)) {
      if (elem === playerElement && weak.some(w => monsterName.includes(w))) return 1.5;
    }
    return 1.0;
  }
  
  onMonsterDeath(monster: Monster) {
    if (!this.player) return;
    
    // Death particles
    for (let i = 0; i < 12; i++) {
      this.particles.push({
        x: monster.x, y: monster.y,
        vx: (Math.random() - 0.5) * 200,
        vy: (Math.random() - 0.5) * 200,
        life: 0.6, maxLife: 0.6,
        color: monster.color,
        size: 5 + Math.random() * 5,
      });
    }
    
    // Soul shards
    const shardGain = monster.type === 'boss' ? 50 : monster.type === 'miniboss' ? 20 : 5;
    this.player.soulShards += shardGain;
    
    // Drop pickups
    if (Math.random() < 0.3) {
      this.pickups.push({
        x: monster.x + (Math.random() - 0.5) * 20,
        y: monster.y + (Math.random() - 0.5) * 20,
        type: 'health',
        value: 15 + Math.floor(Math.random() * 10),
        life: 15,
      });
    }
    if (Math.random() < 0.2) {
      this.pickups.push({
        x: monster.x + (Math.random() - 0.5) * 20,
        y: monster.y + (Math.random() - 0.5) * 20,
        type: 'mp',
        value: 10 + Math.floor(Math.random() * 10),
        life: 15,
      });
    }
    
    // Spirit Ring drop chance
    const dropChance = monster.type === 'boss' ? 1.0 : monster.type === 'miniboss' ? 0.7 : 0.3;
    if (Math.random() < dropChance) {
      const ring = this.generateRing(monster);
      this.absorptionRing = ring;
      this.absorptionTimer = 0;
      this.screen = 'absorption';
      audioManager.ringAbsorb();
    }
    
    // Check floor clear
    this.checkFloorClear();
  }
  
  checkFloorClear() {
    const allDead = this.monsters.every(m => m.state === 'dead');
    if (allDead && this.floorClearedTimer <= 0) {
      // All monsters dead - can proceed
      this.camera.targetZoom = 0.9;
      this.floorClearedTimer = 3; // Show notification for 3 seconds
    } else if (!allDead) {
      this.camera.targetZoom = 1.1;
    }
  }
  
  // ==================== SPIRIT RING SYSTEM ====================
  generateRing(monster: Monster): SpiritRing {
    if (!this.player) return this.createDefaultRing();
    
    const p = this.player;
    
    // Calculate Performance Score
    const comboScore = Math.min(p.maxCombo / 50, 1.0) * 100;
    const noHitBonus = Math.max(0, Math.min(100, (1 - p.hitsTaken / 10) * 100));
    const speedScore = Math.min(1.5, 60 / Math.max(1, this.floorTimer)) * 66.6;
    const damageScore = (p.damageDealt / Math.max(1, monster.maxHp)) * 100;
    const ps = Math.max(0, Math.min(100, comboScore * 0.3 + noHitBonus * 0.4 + speedScore * 0.2 + damageScore * 0.1));
    
    // Level Factor
    const lf = Math.max(0.5, Math.min(2.0, 1 + (monster.level - (p.stats.str + p.stats.agi + p.stats.int + p.stats.vit) / 4) * 0.1));
    
    // Luck Factor
    const lkf = 1 + (p.stats.luck / 200);
    
    // Combo Multiplier
    const c = 1.0 + Math.min(p.maxCombo / 100, 2.0);
    
    // Base chances
    const baseChances = [0.50, 0.25, 0.13, 0.07, 0.04, 0.01];
    let finalChances = baseChances.map((bc, i) => bc * (1 + ps / 100 * 0.8) * lf * lkf * c);
    
    // Pity system
    if (p.killsWithoutT4Plus >= 20) {
      finalChances[3] *= 2;
      finalChances[4] *= 2;
      finalChances[5] *= 2;
    }
    if (p.killsWithoutT4Plus >= 40) {
      // Guaranteed T4+
      finalChances = [0, 0, 0, 0.5, 0.35, 0.15];
    }
    
    // Normalize
    const total = finalChances.reduce((a, b) => a + b, 0);
    finalChances = finalChances.map(c => c / total);
    
    // Roll tier
    let roll = Math.random();
    let tier = 1;
    for (let i = 0; i < finalChances.length; i++) {
      roll -= finalChances[i];
      if (roll <= 0) { tier = i + 1; break; }
    }
    
    // Corruption check
    const corruptChance = 0.05 + tier * 0.03 - p.stats.luck / 500;
    const corrupted = Math.random() < Math.max(0, corruptChance);
    
    // Update pity
    if (tier >= 4) {
      p.killsWithoutT4Plus = 0;
    } else {
      p.killsWithoutT4Plus++;
    }
    
    // Generate ring
    const elements = ['Fire', 'Water', 'Wind', 'Shadow', 'Light', 'Earth'];
    const element = elements[Math.floor(Math.random() * elements.length)];
    const statBonus = this.generateStatBonus(tier, corrupted);
    const skill = tier >= 3 ? this.getSkillForElement(element, tier) : null;
    
    const ringNames = ['Wisp', 'Spirit', 'Soul', 'Phantom', 'Divine', 'Celestial'];
    
    return {
      id: Math.random().toString(36).substr(2, 9),
      tier,
      element,
      name: `${ringNames[tier - 1]} Ring of ${element}`,
      color: TIER_COLORS[tier - 1],
      statBonus,
      skill,
      passive: tier >= 2 ? `+${tier * 2}% ${element} DMG` : '',
      corrupted,
    };
  }
  
  generateStatBonus(tier: number, corrupted: boolean): Partial<Stats> {
    const base = tier * 2;
    const mult = corrupted ? 1.5 : 1.0;
    const stats: Partial<Stats> = {};
    const statKeys: (keyof Stats)[] = ['str', 'agi', 'int', 'vit', 'luck'];
    
    // Give 1-3 random stats
    const numStats = Math.min(3, 1 + Math.floor(tier / 2));
    const chosen = statKeys.sort(() => Math.random() - 0.5).slice(0, numStats);
    for (const key of chosen) {
      stats[key] = Math.floor((base + Math.random() * tier * 2) * mult);
    }
    return stats;
  }
  
  getSkillForElement(element: string, tier: number): Skill | null {
    const clampedTier = Math.min(6, Math.max(3, tier));
    const skillData = SKILL_DB[element]?.[clampedTier];
    if (!skillData) return null;
    return { ...skillData, currentCooldown: 0 };
  }
  
  createDefaultRing(): SpiritRing {
    return {
      id: 'default',
      tier: 1,
      element: 'Fire',
      name: 'Basic Ring',
      color: '#ffffff',
      statBonus: { str: 1 },
      skill: null,
      passive: '',
      corrupted: false,
    };
  }
  
  absorbRing() {
    if (!this.player || !this.absorptionRing) return;
    
    // Find empty slot
    const emptySlot = this.player.rings.findIndex(r => r === null);
    if (emptySlot !== -1) {
      this.player.rings[emptySlot] = this.absorptionRing;
      this.applyRingStats(this.absorptionRing);
    } else {
      // Replace lowest tier ring
      let lowestIdx = 0;
      let lowestTier = 999;
      for (let i = 0; i < this.player.rings.length; i++) {
        if (this.player.rings[i] && this.player.rings[i]!.tier < lowestTier) {
          lowestTier = this.player.rings[i]!.tier;
          lowestIdx = i;
        }
      }
      if (this.absorptionRing.tier > lowestTier) {
        // Remove old ring stats
        if (this.player.rings[lowestIdx]) {
          this.removeRingStats(this.player.rings[lowestIdx]!);
        }
        this.player.rings[lowestIdx] = this.absorptionRing;
        this.applyRingStats(this.absorptionRing);
      }
    }
    
    this.absorptionRing = null;
    this.screen = 'game';
  }
  
  applyRingStats(ring: SpiritRing) {
    if (!this.player) return;
    for (const [key, value] of Object.entries(ring.statBonus)) {
      (this.player.stats as any)[key] += value as number;
    }
    // Recalculate derived stats
    this.recalcPlayerStats();
  }
  
  removeRingStats(ring: SpiritRing) {
    if (!this.player) return;
    for (const [key, value] of Object.entries(ring.statBonus)) {
      (this.player.stats as any)[key] -= value as number;
    }
    this.recalcPlayerStats();
  }
  
  recalcPlayerStats() {
    if (!this.player) return;
    const s = this.player.stats;
    this.player.maxHp = 100 + s.vit * 10;
    this.player.maxMp = 50 + s.int * 5;
    this.player.attack = 10 + s.str * 2;
    this.player.magicPower = 10 + s.int * 2;
    this.player.defense = 5 + s.vit;
    this.player.speed = 200 + s.agi * 2;
    this.player.critChance = 5 + s.agi * 0.5;
    this.player.dodge = 3 + s.agi * 0.3;
  }
  
  // ==================== NEXT FLOOR ====================
  nextFloor() {
    if (!this.player) return;
    this.player.floor++;
    this.floorTimer = 0;
    this.floorTransitionTimer = 2;
    audioManager.portal();
    
    if (this.player.floor > 10) {
      // Victory!
      this.metaProgress.soulShards += this.player.soulShards;
      this.metaProgress.runsCompleted++;
      this.metaProgress.bestFloor = Math.max(this.metaProgress.bestFloor, this.player.floor);
      this.saveMetaProgress();
      this.screen = 'victory';
      audioManager.victory();
      return;
    }
    
    this.generateFloor();
  }
  
  // ==================== UPDATE LOOP ====================
  update(dt: number) {
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }
    
    this.animFrame++;
    this.gameTime += dt;
    
    if (this.screen === 'game') {
      this.updateGame(dt);
    } else if (this.screen === 'absorption') {
      this.absorptionTimer += dt;
    }
  }
  
  updateGame(dt: number) {
    if (!this.player) return;
    const p = this.player;
    
    this.floorTimer += dt;
    if (this.floorClearedTimer > 0) this.floorClearedTimer -= dt;
    if (this.floorTransitionTimer > 0) this.floorTransitionTimer -= dt;
    
    // Player movement
    let moveX = 0, moveY = 0;
    if (this.input.keys.has('w') || this.input.keys.has('arrowup')) moveY -= 1;
    if (this.input.keys.has('s') || this.input.keys.has('arrowdown')) moveY += 1;
    if (this.input.keys.has('a') || this.input.keys.has('arrowleft')) moveX -= 1;
    if (this.input.keys.has('d') || this.input.keys.has('arrowright')) moveX += 1;
    
    if (moveX !== 0 || moveY !== 0) {
      const len = Math.sqrt(moveX * moveX + moveY * moveY);
      moveX /= len;
      moveY /= len;
      p.facing.x = moveX;
      p.facing.y = moveY;
    }
    
    // Apply movement with smooth interpolation
    if (p.isDashing) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.dashTimer -= dt;
      
      // Dash trail particles
      if (this.animFrame % 2 === 0) {
        this.particles.push({
          x: p.x, y: p.y,
          vx: (Math.random() - 0.5) * 30,
          vy: (Math.random() - 0.5) * 30,
          life: 0.3, maxLife: 0.3,
          color: p.spirit.color,
          size: 8,
        });
      }
      
      if (p.dashTimer <= 0) {
        p.isDashing = false;
        p.vx = 0;
        p.vy = 0;
      }
    } else {
      // Smooth movement with acceleration
      const targetVx = moveX * p.speed;
      const targetVy = moveY * p.speed;
      const accel = 0.15; // Acceleration factor
      
      p.vx += (targetVx - p.vx) * accel;
      p.vy += (targetVy - p.vy) * accel;
      
      p.x += p.vx * dt + p.knockbackX * dt * 5;
      p.y += p.vy * dt + p.knockbackY * dt * 5;
      
      // Movement particles
      if ((moveX !== 0 || moveY !== 0) && this.animFrame % 4 === 0) {
        this.particles.push({
          x: p.x + (Math.random() - 0.5) * 10,
          y: p.y + (Math.random() - 0.5) * 10,
          vx: -p.vx * 0.1 + (Math.random() - 0.5) * 20,
          vy: -p.vy * 0.1 + (Math.random() - 0.5) * 20,
          life: 0.2, maxLife: 0.2,
          color: '#ffffff44',
          size: 3,
        });
      }
    }
    
    // Room collision - keep player inside current room
    this.constrainPlayerToRoom(p);
    
    // Knockback decay
    p.knockbackX *= 0.9;
    p.knockbackY *= 0.9;
    
    // Timers
    if (p.dashCooldown > 0) p.dashCooldown -= dt;
    if (p.iframes > 0) p.iframes -= dt;
    if (p.attackTimer > 0) p.attackTimer -= dt;
    if (p.hitFlash > 0) p.hitFlash -= dt;
    if (p.comboTimer > 0) {
      p.comboTimer -= dt;
      if (p.comboTimer <= 0) p.combo = 0;
    }
    
    // MP regen
    p.mp = Math.min(p.maxMp, p.mp + 2 * dt);
    
    // Update skill cooldowns
    for (const ring of p.rings) {
      if (ring?.skill && ring.skill.currentCooldown > 0) {
        ring.skill.currentCooldown -= dt;
        if (ring.skill.currentCooldown < 0) ring.skill.currentCooldown = 0;
      }
    }
    
    // Update monsters
    this.updateMonsters(dt);
    
    // Update projectiles
    this.updateProjectiles(dt);
    
    // Update particles
    this.updateParticles(dt);
    
    // Update damage numbers
    for (const dn of this.damageNumbers) {
      dn.y -= 40 * dt;
      dn.life -= dt;
    }
    this.damageNumbers = this.damageNumbers.filter(d => d.life > 0);
    
    // Ambient particles (spawn occasionally)
    if (Math.random() < 0.05) {
      const biome = this.getBiomeColors();
      const room = this.rooms[Math.floor(Math.random() * this.rooms.length)];
      if (room) {
        this.particles.push({
          x: room.x + Math.random() * room.width,
          y: room.y + Math.random() * room.height,
          vx: (Math.random() - 0.5) * 10,
          vy: -10 - Math.random() * 20,
          life: 2 + Math.random() * 2,
          maxLife: 3,
          color: biome.accent,
          size: 2 + Math.random() * 2,
        });
      }
    }
    
    // Update pickups
    for (const pickup of this.pickups) {
      pickup.life -= dt;
      // Check collection
      const dx = p.x - pickup.x;
      const dy = p.y - pickup.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 30) {
        if (pickup.type === 'health') {
          p.hp = Math.min(p.maxHp, p.hp + pickup.value);
        } else if (pickup.type === 'mp') {
          p.mp = Math.min(p.maxMp, p.mp + pickup.value);
        }
        pickup.life = 0;
        // Collection particles
        for (let i = 0; i < 5; i++) {
          this.particles.push({
            x: pickup.x, y: pickup.y,
            vx: (Math.random() - 0.5) * 80,
            vy: -50 - Math.random() * 50,
            life: 0.4, maxLife: 0.4,
            color: pickup.type === 'health' ? '#00ff44' : '#4488ff',
            size: 4,
          });
        }
      }
    }
    this.pickups = this.pickups.filter(pk => pk.life > 0);
    
    // Update explored areas (fog of war)
    this.updateFogOfWar(p);
    
    // Check teleporter collision
    this.checkTeleporters(p);
    
    // Check teleporter proximity warning
    this.teleporterWarning = null;
    for (const teleporter of this.teleporters) {
      const dx = p.x - teleporter.x;
      const dy = p.y - teleporter.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 60) {
        this.teleporterWarning = teleporter;
        break;
      }
    }
    
    // Check death pit collision
    for (const pit of this.deathPits) {
      const dx = p.x - pit.x;
      const dy = p.y - pit.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 20 && p.iframes <= 0) {
        p.hp -= pit.damage * dt * 5;
        p.hitFlash = 0.1;
        if (this.animFrame % 10 === 0) {
          this.particles.push({
            x: pit.x, y: pit.y,
            vx: (Math.random() - 0.5) * 50,
            vy: -30 - Math.random() * 30,
            life: 0.3, maxLife: 0.3,
            color: '#ff0000',
            size: 3,
          });
        }
      }
    }
    
    // Update camera
    this.updateCamera(dt);
    
    // Check player death
    if (p.hp <= 0) {
      this.metaProgress.soulShards += p.soulShards;
      this.metaProgress.runsCompleted++;
      this.metaProgress.bestFloor = Math.max(this.metaProgress.bestFloor, p.floor);
      this.saveMetaProgress();
      this.screen = 'death';
      audioManager.death();
    }
  }
  
  updateFogOfWar(p: PlayerState) {
    // Mark area around player as explored
    const gridX = Math.floor(p.x / 120);
    const gridY = Math.floor(p.y / 120);
    
    // Explore 3x3 area around player
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        this.exploredAreas.add(`${gridX + dx},${gridY + dy}`);
      }
    }
  }
  
  checkTeleporters(p: PlayerState) {
    for (const teleporter of this.teleporters) {
      const dx = p.x - teleporter.x;
      const dy = p.y - teleporter.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 30) {
        // Teleport player
        p.x = teleporter.targetX;
        p.y = teleporter.targetY;
        
        // Teleport effect
        for (let i = 0; i < 15; i++) {
          this.particles.push({
            x: p.x, y: p.y,
            vx: (Math.random() - 0.5) * 200,
            vy: (Math.random() - 0.5) * 200,
            life: 0.5, maxLife: 0.5,
            color: '#ff00ff',
            size: 6,
          });
        }
        
        audioManager.portal();
        this.camera.shakeIntensity = 8;
        
        // Remove teleporter after use
        this.teleporters = this.teleporters.filter(t => t.id !== teleporter.id);
        break;
      }
    }
  }
  
  constrainPlayerToRoom(p: PlayerState) {
    // Solid collision - player cannot pass through walls
    const cellSize = 120;
    const margin = 12; // Player collision margin
    
    // Check if player is inside any walkable cell
    let insideWalkable = false;
    for (const room of this.rooms) {
      if (p.x >= room.x + margin && p.x <= room.x + room.width - margin &&
          p.y >= room.y + margin && p.y <= room.y + room.height - margin) {
        insideWalkable = true;
        break;
      }
    }
    
    if (!insideWalkable) {
      // Find the closest walkable cell and push player back
      let closestRoom: Room | null = null;
      let minDist = Infinity;
      
      for (const room of this.rooms) {
        // Find closest point on room to player
        const closestX = Math.max(room.x + margin, Math.min(room.x + room.width - margin, p.x));
        const closestY = Math.max(room.y + margin, Math.min(room.y + room.height - margin, p.y));
        const dist = Math.sqrt((p.x - closestX) ** 2 + (p.y - closestY) ** 2);
        
        if (dist < minDist) {
          minDist = dist;
          closestRoom = room;
        }
      }
      
      if (closestRoom) {
        // Clamp to room bounds
        p.x = Math.max(closestRoom.x + margin, Math.min(closestRoom.x + closestRoom.width - margin, p.x));
        p.y = Math.max(closestRoom.y + margin, Math.min(closestRoom.y + closestRoom.height - margin, p.y));
      }
    }
  }
  
  updateMonsters(dt: number) {
    if (!this.player) return;
    const p = this.player;
    const cellSize = 120;
    
    for (const monster of this.monsters) {
      if (monster.state === 'dead') {
        monster.deathTimer -= dt;
        continue;
      }
      
      // Knockback
      monster.x += monster.knockbackX * dt * 5;
      monster.y += monster.knockbackY * dt * 5;
      monster.knockbackX *= 0.9;
      monster.knockbackY *= 0.9;
      
      if (monster.hitFlash > 0) monster.hitFlash -= dt;
      if (monster.currentAttackCooldown > 0) monster.currentAttackCooldown -= dt;
      
      const dx = p.x - monster.x;
      const dy = p.y - monster.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      // State machine
      if (dist < monster.aggroRange) {
        if (dist < monster.attackRange) {
          monster.state = 'attack';
          if (monster.currentAttackCooldown <= 0) {
            this.monsterAttack(monster);
          }
        } else {
          monster.state = 'chase';
          // Smart pathfinding - move through corridors
          const speed = monster.speed * dt;
          const moveX = (dx / dist) * speed;
          const moveY = (dy / dist) * speed;
          
          // Try to move, check collision
          const newX = monster.x + moveX;
          const newY = monster.y + moveY;
          
          // Check if new position is valid
          if (this.isPositionWalkable(newX, newY, cellSize)) {
            monster.x = newX;
            monster.y = newY;
          } else {
            // Try moving only in X or Y direction
            if (this.isPositionWalkable(newX, monster.y, cellSize)) {
              monster.x = newX;
            } else if (this.isPositionWalkable(monster.x, newY, cellSize)) {
              monster.y = newY;
            }
          }
        }
      } else {
        monster.state = 'idle';
        // Wander within current room
        if (Math.random() < 0.02) {
          const angle = Math.random() * Math.PI * 2;
          monster.vx = Math.cos(angle) * monster.speed * 0.3;
          monster.vy = Math.sin(angle) * monster.speed * 0.3;
        }
        
        const newX = monster.x + monster.vx * dt;
        const newY = monster.y + monster.vy * dt;
        
        if (this.isPositionWalkable(newX, newY, cellSize)) {
          monster.x = newX;
          monster.y = newY;
        } else {
          // Hit wall, change direction
          monster.vx = 0;
          monster.vy = 0;
        }
        
        monster.vx *= 0.95;
        monster.vy *= 0.95;
      }
      
      // Constrain monster to walkable area
      if (!this.isPositionWalkable(monster.x, monster.y, cellSize)) {
        // Find closest walkable position
        let closestRoom: Room | null = null;
        let minDist = Infinity;
        
        for (const room of this.rooms) {
          const closestX = Math.max(room.x + 15, Math.min(room.x + room.width - 15, monster.x));
          const closestY = Math.max(room.y + 15, Math.min(room.y + room.height - 15, monster.y));
          const dist = Math.sqrt((monster.x - closestX) ** 2 + (monster.y - closestY) ** 2);
          
          if (dist < minDist) {
            minDist = dist;
            closestRoom = room;
          }
        }
        
        if (closestRoom) {
          monster.x = Math.max(closestRoom.x + 15, Math.min(closestRoom.x + closestRoom.width - 15, monster.x));
          monster.y = Math.max(closestRoom.y + 15, Math.min(closestRoom.y + closestRoom.height - 15, monster.y));
        }
      }
    }
    
    // Remove fully dead monsters
    this.monsters = this.monsters.filter(m => m.state !== 'dead' || m.deathTimer > 0);
  }
  
  isPositionWalkable(x: number, y: number, cellSize: number): boolean {
    // Check if position is inside any room
    for (const room of this.rooms) {
      if (x >= room.x + 10 && x <= room.x + room.width - 10 &&
          y >= room.y + 10 && y <= room.y + room.height - 10) {
        return true;
      }
    }
    return false;
  }
  
  monsterAttack(monster: Monster) {
    if (!this.player) return;
    const p = this.player;
    
    monster.currentAttackCooldown = monster.attackCooldown;
    
    // Check dodge
    if (Math.random() * 100 < p.dodge) {
      // Dodged!
      this.particles.push({
        x: p.x, y: p.y - 20,
        vx: 0, vy: -50,
        life: 0.8, maxLife: 0.8,
        color: '#ffffff',
        size: 8,
      });
      return;
    }
    
    // Check iframes
    if (p.iframes > 0) return;
    
    // Boss special attacks
    if (monster.type === 'boss' && Math.random() < 0.3) {
      // Projectile attack
      const dx = p.x - monster.x;
      const dy = p.y - monster.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      for (let i = 0; i < 5; i++) {
        const angle = Math.atan2(dy, dx) + (i - 2) * 0.3;
        this.projectiles.push({
          x: monster.x, y: monster.y,
          vx: Math.cos(angle) * 250, vy: Math.sin(angle) * 250,
          damage: monster.attack,
          element: 'Shadow',
          life: 3, owner: 'monster',
          color: '#ff00ff',
          size: 10,
        });
      }
      return;
    }
    
    // Normal attack
    const damage = Math.max(1, monster.attack - p.defense);
    p.hp -= damage;
    p.hitsTaken++;
    p.hitFlash = 0.2;
    audioManager.playerHit();
    
    // Knockback player
    const dx = p.x - monster.x;
    const dy = p.y - monster.y;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    p.knockbackX = (dx / dist) * 80;
    p.knockbackY = (dy / dist) * 80;
    
    this.camera.shakeIntensity = 5;
    
    // Damage particles
    for (let i = 0; i < 3; i++) {
      this.particles.push({
        x: p.x, y: p.y,
        vx: (Math.random() - 0.5) * 100,
        vy: (Math.random() - 0.5) * 100,
        life: 0.3, maxLife: 0.3,
        color: '#ff0000',
        size: 5,
      });
    }
  }
  
  updateProjectiles(dt: number) {
    if (!this.player) return;
    
    for (const proj of this.projectiles) {
      proj.x += proj.vx * dt;
      proj.y += proj.vy * dt;
      proj.life -= dt;
      
      if (proj.owner === 'player') {
        // Check monster hits
        for (const monster of this.monsters) {
          if (monster.state === 'dead') continue;
          const dx = monster.x - proj.x;
          const dy = monster.y - proj.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < monster.width / 2 + proj.size) {
            this.hitMonster(monster, proj.damage);
            proj.life = 0;
            break;
          }
        }
      } else {
        // Check player hit
        const dx = this.player.x - proj.x;
        const dy = this.player.y - proj.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < this.player.width / 2 + proj.size && this.player.iframes <= 0) {
          const damage = Math.max(1, proj.damage - this.player.defense);
          this.player.hp -= damage;
          this.player.hitsTaken++;
          this.player.hitFlash = 0.2;
          this.player.iframes = 0.5;
          proj.life = 0;
          this.camera.shakeIntensity = 5;
        }
      }
    }
    
    this.projectiles = this.projectiles.filter(p => p.life > 0);
  }
  
  updateParticles(dt: number) {
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      
      // Smooth deceleration
      p.vx *= 0.92;
      p.vy *= 0.92;
      
      // Gravity for some particles
      if (p.size > 5) {
        p.vy += 50 * dt;
      }
    }
    this.particles = this.particles.filter(p => p.life > 0);
  }
  
  updateCamera(dt: number) {
    if (!this.player) return;
    
    // Follow player with look-ahead - smoother interpolation
    const lookAhead = 50;
    const targetX = this.player.x + this.player.facing.x * lookAhead;
    const targetY = this.player.y + this.player.facing.y * lookAhead;
    
    // Smooth camera follow with easing
    const followSpeed = 6;
    this.camera.x += (targetX - this.camera.x) * followSpeed * dt;
    this.camera.y += (targetY - this.camera.y) * followSpeed * dt;
    
    // Zoom - smoother transition
    const zoomSpeed = 4;
    this.camera.zoom += (this.camera.targetZoom - this.camera.zoom) * zoomSpeed * dt;
    
    // Shake - decay smoothly
    if (this.camera.shakeIntensity > 0) {
      this.camera.shakeX = (Math.random() - 0.5) * this.camera.shakeIntensity * 2;
      this.camera.shakeY = (Math.random() - 0.5) * this.camera.shakeIntensity * 2;
      this.camera.shakeIntensity *= 0.9; // Slower decay for smoother feel
      if (this.camera.shakeIntensity < 0.3) {
        this.camera.shakeIntensity = 0;
        this.camera.shakeX = 0;
        this.camera.shakeY = 0;
      }
    }
  }
  
  // ==================== RENDERING ====================
  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);
    
    switch (this.screen) {
      case 'title': this.renderTitle(); break;
      case 'character': this.renderCharacterSelect(); break;
      case 'game': this.renderGame(); break;
      case 'ring_menu': this.renderGame(); this.renderRingMenu(); break;
      case 'absorption': this.renderGame(); this.renderAbsorption(); break;
      case 'death': this.renderDeath(); break;
      case 'meta': this.renderMeta(); break;
      case 'victory': this.renderVictory(); break;
    }
  }
  
  renderTitle() {
    const ctx = this.ctx;
    const cx = this.width / 2;
    const cy = this.height / 2;
    
    // Background
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, this.width);
    gradient.addColorStop(0, '#1a0a2e');
    gradient.addColorStop(1, '#0a0a0f');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
    
    // Animated rings
    const time = this.animFrame * 0.02;
    for (let i = 0; i < 6; i++) {
      const radius = 80 + i * 30;
      const alpha = 0.3 - i * 0.04;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = TIER_COLORS[i];
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 50, radius, radius * 0.4, time * 0.1 + i * 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    
    // Title
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 48px "Segoe UI", system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('SPIRIT LABYRINTH', cx, cy - 80);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '24px "Segoe UI", system-ui';
    ctx.fillText('Ring of Ascension', cx, cy - 40);
    
    // Prompt
    const blink = Math.sin(this.animFrame * 0.05) > 0;
    if (blink) {
      ctx.fillStyle = '#aaaaaa';
      ctx.font = '18px "Segoe UI", system-ui';
      ctx.fillText('Press ENTER or Click to Start', cx, cy + 150);
    }
    
    // Version
    ctx.fillStyle = '#666666';
    ctx.font = '12px "Segoe UI", system-ui';
    ctx.fillText('v1.0 - Web Edition', cx, this.height - 20);
  }
  
  renderCharacterSelect() {
    const ctx = this.ctx;
    const cx = this.width / 2;
    const cy = this.height / 2;
    
    // Background
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, this.width, this.height);
    
    // Title
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 32px "Segoe UI", system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('CREATE YOUR SPIRIT', cx, 60);
    
    // Spirit selection
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px "Segoe UI", system-ui';
    ctx.fillText('← → Select Spirit', cx, 100);
    
    const spirit = SPIRITS[this.selectedSpirit];
    ctx.fillStyle = spirit.color;
    ctx.font = 'bold 28px "Segoe UI", system-ui';
    ctx.fillText(spirit.name, cx, 140);
    ctx.fillStyle = '#aaaaaa';
    ctx.font = '16px "Segoe UI", system-ui';
    ctx.fillText(`Element: ${spirit.element}`, cx, 170);
    ctx.fillText(`Bonus: ${spirit.bonus}`, cx, 195);
    ctx.fillStyle = '#ff6666';
    ctx.fillText(`Weakness: ${spirit.weakness}`, cx, 220);
    
    // Spirit preview circle
    ctx.beginPath();
    ctx.arc(cx, 280, 40, 0, Math.PI * 2);
    ctx.fillStyle = spirit.color;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Trait selection
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px "Segoe UI", system-ui';
    ctx.fillText('↑ ↓ Select Trait', cx, 350);
    
    const trait = TRAITS[this.selectedTrait];
    ctx.fillStyle = '#00ffaa';
    ctx.font = 'bold 22px "Segoe UI", system-ui';
    ctx.fillText(trait.name, cx, 385);
    ctx.fillStyle = '#aaaaaa';
    ctx.font = '16px "Segoe UI", system-ui';
    ctx.fillText(trait.description, cx, 410);
    
    // Stat allocation
    ctx.fillStyle = '#ffffff';
    ctx.font = '18px "Segoe UI", system-ui';
    ctx.fillText(`Stat Points: ${this.statPoints}`, cx, 460);
    
    const statNames = ['STR (1)', 'AGI (2)', 'INT (3)', 'VIT (4)', 'LUCK (5)'];
    const statValues = [this.tempStats.str, this.tempStats.agi, this.tempStats.int, this.tempStats.vit, this.tempStats.luck];
    
    for (let i = 0; i < 5; i++) {
      const y = 490 + i * 30;
      ctx.fillStyle = '#cccccc';
      ctx.font = '16px "Segoe UI", system-ui';
      ctx.textAlign = 'right';
      ctx.fillText(statNames[i], cx - 20, y);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(statValues[i].toString(), cx + 20, y);
      
      // Bar
      ctx.fillStyle = '#333333';
      ctx.fillRect(cx + 60, y - 12, 150, 16);
      ctx.fillStyle = '#4488ff';
      ctx.fillRect(cx + 60, y - 12, Math.min(150, statValues[i] * 7.5), 16);
    }
    
    // Start prompt
    ctx.textAlign = 'center';
    const blink = Math.sin(this.animFrame * 0.05) > 0;
    if (blink) {
      ctx.fillStyle = '#ffd700';
      ctx.font = 'bold 20px "Segoe UI", system-ui';
      ctx.fillText('Press ENTER to Enter the Labyrinth', cx, this.height - 50);
    }
  }
  
  renderGame() {
    const ctx = this.ctx;
    if (!this.player) return;
    
    ctx.save();
    
    // Apply camera transform
    const zoom = this.camera.zoom;
    const cx = this.width / 2;
    const cy = this.height / 2;
    
    ctx.translate(cx + this.camera.shakeX, cy + this.camera.shakeY);
    ctx.scale(zoom, zoom);
    ctx.translate(-this.camera.x, -this.camera.y);
    
    // Render rooms (floor)
    this.renderRooms();
    
    // Render retreat portal at start
    if (this.retreatPortal) {
      const gridX = Math.floor(this.retreatPortal.x / 120);
      const gridY = Math.floor(this.retreatPortal.y / 120);
      if (this.exploredAreas.has(`${gridX},${gridY}`)) {
        this.renderRetreatPortal(this.retreatPortal.x, this.retreatPortal.y);
      }
    }
    
    // Render exit portal if all cleared
    const allDead = this.monsters.filter(m => m.state !== 'dead').length === 0;
    if (allDead && this.rooms.length > 0) {
      // Find the exit room (marked with hasBoss in maze)
      const exitRoom = this.rooms.find(r => r.hasBoss);
      if (exitRoom) {
        const gridX = Math.floor(exitRoom.x / 120);
        const gridY = Math.floor(exitRoom.y / 120);
        if (this.exploredAreas.has(`${gridX},${gridY}`)) {
          this.renderPortal(exitRoom.x + exitRoom.width / 2, exitRoom.y + exitRoom.height / 2);
        }
      }
    }
    
    // Render chests
    for (const room of this.rooms) {
      if (room.hasChest) {
        this.renderChest(room.x + room.width - 40, room.y + 40);
      }
    }
    
    // Render projectiles with trails
    for (const proj of this.projectiles) {
      // Trail
      const trailLength = 3;
      for (let i = 1; i <= trailLength; i++) {
        const alpha = (1 - i / trailLength) * 0.5;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = proj.color;
        ctx.beginPath();
        ctx.arc(
          proj.x - proj.vx * 0.01 * i,
          proj.y - proj.vy * 0.01 * i,
          proj.size * (1 - i / trailLength * 0.5),
          0, Math.PI * 2
        );
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      
      // Main projectile
      const projGradient = ctx.createRadialGradient(proj.x, proj.y, 0, proj.x, proj.y, proj.size);
      projGradient.addColorStop(0, '#ffffff');
      projGradient.addColorStop(0.5, proj.color);
      projGradient.addColorStop(1, proj.color + '00');
      ctx.fillStyle = projGradient;
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.size * 1.5, 0, Math.PI * 2);
      ctx.fill();
      
      // Core
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.size * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Render monsters
    for (const monster of this.monsters) {
      this.renderMonster(monster);
    }
    
    // Render player
    this.renderPlayer();
    
    // Render pickups
    for (const pickup of this.pickups) {
      const bob = Math.sin(this.animFrame * 0.1 + pickup.x) * 3;
      ctx.fillStyle = pickup.type === 'health' ? '#00ff44' : '#4488ff';
      ctx.beginPath();
      ctx.arc(pickup.x, pickup.y + bob, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
      
      // Icon
      ctx.fillStyle = '#ffffff';
      ctx.font = '8px "Segoe UI", system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(pickup.type === 'health' ? '+' : '◆', pickup.x, pickup.y + bob + 3);
    }
    
    // Render particles with glow
    for (const p of this.particles) {
      const alpha = p.life / p.maxLife;
      const size = p.size * alpha;
      
      // Glow
      ctx.globalAlpha = alpha * 0.5;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, size * 1.5, 0, Math.PI * 2);
      ctx.fill();
      
      // Core
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, size * 0.6, 0, Math.PI * 2);
      ctx.fill();
      
      // Outer
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    
    // Render damage numbers (in world space)
    for (const dn of this.damageNumbers) {
      const alpha = dn.life / 0.8;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = dn.color;
      ctx.font = dn.isCrit ? 'bold 20px "Segoe UI", system-ui' : 'bold 14px "Segoe UI", system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(dn.value.toString(), dn.x, dn.y);
      if (dn.isCrit) {
        ctx.fillStyle = '#ff8800';
        ctx.font = '10px "Segoe UI", system-ui';
        ctx.fillText('CRIT!', dn.x, dn.y - 15);
      }
    }
    ctx.globalAlpha = 1;
    
    ctx.restore();
    
    // Render fog of war overlay
    this.renderFogOfWar();
    
    // Render HUD (screen space)
    this.renderHUD();
    
    // Vignette effect
    const vignetteGradient = ctx.createRadialGradient(
      this.width / 2, this.height / 2, this.height * 0.3,
      this.width / 2, this.height / 2, this.height * 0.8
    );
    vignetteGradient.addColorStop(0, 'rgba(0,0,0,0)');
    vignetteGradient.addColorStop(1, 'rgba(0,0,0,0.4)');
    ctx.fillStyle = vignetteGradient;
    ctx.fillRect(0, 0, this.width, this.height);
  }
  
  getBiomeColors(): { floor: string; wall: string; pattern: string; accent: string } {
    const floor = this.player?.floor || 1;
    if (floor <= 2) return { floor: '#1a2e1a', wall: '#3a5e3a', pattern: '#224022', accent: '#44aa44' }; // Spirit Forest
    if (floor <= 4) return { floor: '#1a1a2e', wall: '#3a3a6e', pattern: '#222240', accent: '#4488ff' }; // Crystal Cave
    if (floor <= 6) return { floor: '#2e1a1a', wall: '#5e3a3a', pattern: '#402222', accent: '#aa6644' }; // Ancient Ruins
    if (floor <= 8) return { floor: '#1a0a2e', wall: '#3a1a5e', pattern: '#220a40', accent: '#8844cc' }; // Void Abyss
    return { floor: '#2e2a0a', wall: '#5e4a1a', pattern: '#403a0a', accent: '#ffcc00' }; // God Domain
  }
  
  renderRooms() {
    const ctx = this.ctx;
    const biome = this.getBiomeColors();
    const cellSize = 120;
    
    // Render maze cells
    for (const room of this.rooms) {
      const gridX = Math.floor(room.x / cellSize);
      const gridY = Math.floor(room.y / cellSize);
      const key = `${gridX},${gridY}`;
      
      // Only render if explored
      if (!this.exploredAreas.has(key)) continue;
      
      // Floor with gradient
      const floorGradient = ctx.createRadialGradient(
        room.x + room.width / 2, room.y + room.height / 2, 0,
        room.x + room.width / 2, room.y + room.height / 2, room.width * 0.7
      );
      floorGradient.addColorStop(0, biome.floor);
      floorGradient.addColorStop(1, biome.pattern);
      ctx.fillStyle = floorGradient;
      ctx.fillRect(room.x, room.y, room.width, room.height);
      
      // Walls (only draw borders that are adjacent to non-path cells)
      ctx.strokeStyle = biome.wall;
      ctx.lineWidth = 3;
      
      // Check adjacent cells to draw walls properly
      const hasPathUp = this.exploredAreas.has(`${gridX},${gridY - 1}`);
      const hasPathDown = this.exploredAreas.has(`${gridX},${gridY + 1}`);
      const hasPathLeft = this.exploredAreas.has(`${gridX - 1},${gridY}`);
      const hasPathRight = this.exploredAreas.has(`${gridX + 1},${gridY}`);
      
      // Draw walls only where needed
      if (!hasPathUp) {
        ctx.beginPath();
        ctx.moveTo(room.x, room.y);
        ctx.lineTo(room.x + room.width, room.y);
        ctx.stroke();
      }
      if (!hasPathDown) {
        ctx.beginPath();
        ctx.moveTo(room.x, room.y + room.height);
        ctx.lineTo(room.x + room.width, room.y + room.height);
        ctx.stroke();
      }
      if (!hasPathLeft) {
        ctx.beginPath();
        ctx.moveTo(room.x, room.y);
        ctx.lineTo(room.x, room.y + room.height);
        ctx.stroke();
      }
      if (!hasPathRight) {
        ctx.beginPath();
        ctx.moveTo(room.x + room.width, room.y);
        ctx.lineTo(room.x + room.width, room.y + room.height);
        ctx.stroke();
      }
      
      // Floor pattern - biome specific
      ctx.fillStyle = biome.pattern;
      const patternSize = 40;
      for (let gx = room.x + 20; gx < room.x + room.width; gx += patternSize) {
        for (let gy = room.y + 20; gy < room.y + room.height; gy += patternSize) {
          const floor = this.player?.floor || 1;
          if (floor <= 2) {
            ctx.fillRect(gx, gy, 3, 3);
            ctx.fillRect(gx + 2, gy - 2, 2, 2);
          } else if (floor <= 4) {
            ctx.beginPath();
            ctx.moveTo(gx, gy + 4);
            ctx.lineTo(gx + 2, gy);
            ctx.lineTo(gx + 4, gy + 4);
            ctx.fill();
          } else if (floor <= 6) {
            ctx.fillRect(gx, gy, 6, 6);
          } else if (floor <= 8) {
            ctx.fillRect(gx, gy, 1, 8);
            ctx.fillRect(gx - 2, gy + 3, 6, 1);
          } else {
            ctx.beginPath();
            ctx.arc(gx + 3, gy + 3, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      
      // Room accent glow (for boss rooms)
      if (room.hasBoss) {
        const bossGlow = ctx.createRadialGradient(
          room.x + room.width / 2, room.y + room.height / 2, 0,
          room.x + room.width / 2, room.y + room.height / 2, room.width * 0.5
        );
        bossGlow.addColorStop(0, biome.accent + '33');
        bossGlow.addColorStop(1, biome.accent + '00');
        ctx.fillStyle = bossGlow;
        ctx.fillRect(room.x, room.y, room.width, room.height);
      }
      
      // Ambient light around player
      if (this.player) {
        const playerInRoom = room.x <= this.player.x && this.player.x <= room.x + room.width &&
                            room.y <= this.player.y && this.player.y <= room.y + room.height;
        if (playerInRoom) {
          const lightGradient = ctx.createRadialGradient(
            this.player.x, this.player.y, 0,
            this.player.x, this.player.y, 150
          );
          lightGradient.addColorStop(0, '#ffffff22');
          lightGradient.addColorStop(1, '#ffffff00');
          ctx.fillStyle = lightGradient;
          ctx.fillRect(room.x, room.y, room.width, room.height);
        }
      }
    }
    
    // Render teleporters
    for (const teleporter of this.teleporters) {
      const gridX = Math.floor(teleporter.x / cellSize);
      const gridY = Math.floor(teleporter.y / cellSize);
      const key = `${gridX},${gridY}`;
      
      if (!this.exploredAreas.has(key)) continue;
      
      // Teleporter visual
      const time = this.animFrame * 0.05;
      ctx.save();
      ctx.translate(teleporter.x, teleporter.y);
      ctx.rotate(time);
      
      // Outer ring
      ctx.strokeStyle = '#ff00ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.stroke();
      
      // Inner pattern
      ctx.strokeStyle = '#ff88ff';
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(angle) * 15, Math.sin(angle) * 15);
        ctx.stroke();
      }
      
      ctx.restore();
      
      // Warning text
      ctx.fillStyle = '#ff00ff';
      ctx.font = '10px "Segoe UI", system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ TRAP', teleporter.x, teleporter.y - 25);
    }
    
    // Render death pits
    for (const pit of this.deathPits) {
      const gridX = Math.floor(pit.x / 120);
      const gridY = Math.floor(pit.y / 120);
      if (!this.exploredAreas.has(`${gridX},${gridY}`)) continue;
      
      // Spike visual
      const time = this.animFrame * 0.03;
      ctx.fillStyle = '#440000';
      ctx.beginPath();
      ctx.arc(pit.x, pit.y, 12, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#ff2200';
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + time;
        const sx = pit.x + Math.cos(angle) * 8;
        const sy = pit.y + Math.sin(angle) * 8;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(angle) * 5, sy + Math.sin(angle) * 5);
        ctx.lineTo(sx + Math.cos(angle + 0.5) * 3, sy + Math.sin(angle + 0.5) * 3);
        ctx.fill();
      }
    }
  }
  
  renderPortal(x: number, y: number) {
    const ctx = this.ctx;
    const time = this.animFrame * 0.05;
    
    // Glowing portal
    for (let i = 3; i >= 0; i--) {
      const radius = 20 + i * 8 + Math.sin(time + i) * 3;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(100, 200, 255, ${0.3 - i * 0.07})`;
      ctx.fill();
    }
    
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#66ccff';
    ctx.fill();
    
    // Text
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px "Segoe UI", system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('Press E - Next Floor', x, y - 35);
  }
  
  renderRetreatPortal(x: number, y: number) {
    const ctx = this.ctx;
    const time = this.animFrame * 0.04;
    
    // Red/orange retreat portal
    for (let i = 3; i >= 0; i--) {
      const radius = 18 + i * 6 + Math.sin(time + i) * 2;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 100, 50, ${0.25 - i * 0.05})`;
      ctx.fill();
    }
    
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#ff6633';
    ctx.fill();
    ctx.strokeStyle = '#ffaa00';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Arrow symbol
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px "Segoe UI", system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('←', x, y + 5);
    
    // Text
    ctx.fillStyle = '#ffaa00';
    ctx.font = '11px "Segoe UI", system-ui';
    ctx.fillText('RETREAT', x, y - 25);
    ctx.fillStyle = '#aaaaaa';
    ctx.font = '9px "Segoe UI", system-ui';
    ctx.fillText('Press E to exit', x, y - 14);
  }
  
  renderChest(x: number, y: number) {
    const ctx = this.ctx;
    ctx.fillStyle = '#aa8833';
    ctx.fillRect(x - 12, y - 10, 24, 20);
    ctx.strokeStyle = '#ffcc44';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 12, y - 10, 24, 20);
    ctx.fillStyle = '#ffdd00';
    ctx.fillRect(x - 3, y - 3, 6, 6);
  }
  
  renderMonster(monster: Monster) {
    const ctx = this.ctx;
    const time = this.animFrame * 0.05;
    
    if (monster.state === 'dead') {
      ctx.globalAlpha = monster.deathTimer / 0.5;
    }
    
    const flash = monster.hitFlash > 0;
    
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(monster.x, monster.y + monster.height / 2 + 2, monster.width / 2 + 2, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Monster glow
    if (monster.type !== 'normal') {
      const glowColor = monster.type === 'boss' ? '#ffd700' : '#ff8800';
      const glowGradient = ctx.createRadialGradient(
        monster.x, monster.y, 0,
        monster.x, monster.y, monster.width
      );
      glowGradient.addColorStop(0, glowColor + '44');
      glowGradient.addColorStop(1, glowColor + '00');
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(monster.x, monster.y, monster.width, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Body
    ctx.fillStyle = flash ? '#ffffff' : monster.color;
    
    if (monster.type === 'boss') {
      // Boss - larger, more detailed with animation
      const pulse = Math.sin(time * 2) * 2;
      
      // Outer ring
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(monster.x, monster.y, monster.width / 2 + pulse, 0, Math.PI * 2);
      ctx.stroke();
      
      // Main body
      const bossGradient = ctx.createRadialGradient(
        monster.x - 10, monster.y - 10, 0,
        monster.x, monster.y, monster.width / 2
      );
      bossGradient.addColorStop(0, flash ? '#ffffff' : '#ffaa00');
      bossGradient.addColorStop(1, flash ? '#ffffff' : monster.color);
      ctx.fillStyle = bossGradient;
      ctx.beginPath();
      ctx.arc(monster.x, monster.y, monster.width / 2, 0, Math.PI * 2);
      ctx.fill();
      
      // Crown
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.moveTo(monster.x - 18, monster.y - 32);
      ctx.lineTo(monster.x - 12, monster.y - 45);
      ctx.lineTo(monster.x - 6, monster.y - 35);
      ctx.lineTo(monster.x, monster.y - 50);
      ctx.lineTo(monster.x + 6, monster.y - 35);
      ctx.lineTo(monster.x + 12, monster.y - 45);
      ctx.lineTo(monster.x + 18, monster.y - 32);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffaa00';
      ctx.lineWidth = 1;
      ctx.stroke();
      
    } else if (monster.type === 'miniboss') {
      // Mini-boss with glow
      const pulse = Math.sin(time * 3) * 1.5;
      
      ctx.strokeStyle = '#ff8800';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(monster.x, monster.y, monster.width / 2 + pulse, 0, Math.PI * 2);
      ctx.stroke();
      
      const miniGradient = ctx.createRadialGradient(
        monster.x - 5, monster.y - 5, 0,
        monster.x, monster.y, monster.width / 2
      );
      miniGradient.addColorStop(0, flash ? '#ffffff' : '#ffaa44');
      miniGradient.addColorStop(1, flash ? '#ffffff' : monster.color);
      ctx.fillStyle = miniGradient;
      ctx.beginPath();
      ctx.arc(monster.x, monster.y, monster.width / 2, 0, Math.PI * 2);
      ctx.fill();
      
    } else {
      // Normal monster - rounded rectangle
      const cornerRadius = 8;
      const x = monster.x - monster.width / 2;
      const y = monster.y - monster.height / 2;
      const w = monster.width;
      const h = monster.height;
      
      ctx.beginPath();
      ctx.moveTo(x + cornerRadius, y);
      ctx.lineTo(x + w - cornerRadius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + cornerRadius);
      ctx.lineTo(x + w, y + h - cornerRadius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - cornerRadius, y + h);
      ctx.lineTo(x + cornerRadius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - cornerRadius);
      ctx.lineTo(x, y + cornerRadius);
      ctx.quadraticCurveTo(x, y, x + cornerRadius, y);
      ctx.closePath();
      ctx.fill();
      
      // Inner highlight
      ctx.fillStyle = '#ffffff22';
      ctx.beginPath();
      ctx.arc(monster.x - 5, monster.y - 5, monster.width / 4, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Eyes - glowing
    const eyeOffset = monster.width / 6;
    const eyeGlow = flash ? '#ff0000' : '#ff4444';
    
    // Eye glow
    ctx.fillStyle = eyeGlow + '66';
    ctx.beginPath();
    ctx.arc(monster.x - eyeOffset, monster.y - 3, 5, 0, Math.PI * 2);
    ctx.arc(monster.x + eyeOffset, monster.y - 3, 5, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye core
    ctx.fillStyle = flash ? '#ff0000' : '#ff3333';
    ctx.beginPath();
    ctx.arc(monster.x - eyeOffset, monster.y - 3, 3, 0, Math.PI * 2);
    ctx.arc(monster.x + eyeOffset, monster.y - 3, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye highlight
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(monster.x - eyeOffset + 1, monster.y - 4, 1, 0, Math.PI * 2);
    ctx.arc(monster.x + eyeOffset + 1, monster.y - 4, 1, 0, Math.PI * 2);
    ctx.fill();
    
    // HP bar
    if (monster.state !== 'dead') {
      const barWidth = monster.width + 10;
      const barHeight = 6;
      const barX = monster.x - barWidth / 2;
      const barY = monster.y - monster.height / 2 - 14;
      
      // Bar background
      ctx.fillStyle = '#000000';
      ctx.fillRect(barX - 1, barY - 1, barWidth + 2, barHeight + 2);
      
      ctx.fillStyle = '#330000';
      ctx.fillRect(barX, barY, barWidth, barHeight);
      
      // HP fill with gradient
      const hpPercent = monster.hp / monster.maxHp;
      const hpColor = hpPercent > 0.5 ? '#ff3333' : hpPercent > 0.25 ? '#ffaa00' : '#ff0000';
      ctx.fillStyle = monster.type === 'boss' ? '#ffd700' : hpColor;
      ctx.fillRect(barX, barY, barWidth * hpPercent, barHeight);
      
      // Bar border
      ctx.strokeStyle = '#666666';
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY, barWidth, barHeight);
      
      // Name for bosses
      if (monster.type !== 'normal') {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px "Segoe UI", system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(monster.name, monster.x, barY - 6);
      }
    }
    
    ctx.globalAlpha = 1;
  }
  
  renderPlayer() {
    const ctx = this.ctx;
    if (!this.player) return;
    const p = this.player;
    
    const flash = p.hitFlash > 0;
    const dashEffect = p.isDashing;
    const time = this.animFrame * 0.05;
    
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + p.height / 2 + 2, p.width / 2 + 2, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Dash trail - multiple afterimages
    if (dashEffect) {
      for (let i = 3; i >= 1; i--) {
        const alpha = 0.3 - i * 0.08;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.spirit.color;
        ctx.beginPath();
        ctx.arc(p.x - p.vx * 0.01 * i, p.y - p.vy * 0.01 * i, p.width / 2 + 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    
    // Iframes visual - flashing
    if (p.iframes > 0 && this.animFrame % 4 < 2) {
      ctx.globalAlpha = 0.4;
    }
    
    // Outer glow
    const glowSize = 20 + Math.sin(time) * 3;
    const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowSize);
    gradient.addColorStop(0, p.spirit.color + '44');
    gradient.addColorStop(1, p.spirit.color + '00');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(p.x, p.y, glowSize, 0, Math.PI * 2);
    ctx.fill();
    
    // Body - main circle
    ctx.fillStyle = flash ? '#ffffff' : p.spirit.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.width / 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Inner highlight
    const innerGradient = ctx.createRadialGradient(p.x - 5, p.y - 5, 0, p.x, p.y, p.width / 2);
    innerGradient.addColorStop(0, '#ffffff88');
    innerGradient.addColorStop(1, '#ffffff00');
    ctx.fillStyle = innerGradient;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.width / 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Outline
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Spirit ring visual (orbiting) - more rings visible
    const ringCount = p.rings.filter(r => r !== null).length;
    for (let i = 0; i < Math.min(ringCount, 5); i++) {
      const ring = p.rings[i];
      if (!ring) continue;
      const angle = time * 2 + (i * Math.PI * 2 / Math.min(ringCount, 5));
      const radius = 22 + i * 3;
      const rx = p.x + Math.cos(angle) * radius;
      const ry = p.y + Math.sin(angle) * (radius * 0.6);
      
      // Ring glow
      ctx.fillStyle = ring.color + '66';
      ctx.beginPath();
      ctx.arc(rx, ry, 6, 0, Math.PI * 2);
      ctx.fill();
      
      // Ring core
      ctx.fillStyle = ring.color;
      ctx.beginPath();
      ctx.arc(rx, ry, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Facing indicator - arrow
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + p.facing.x * 22, p.y + p.facing.y * 22);
    ctx.stroke();
    
    // Arrow head
    const arrowAngle = Math.atan2(p.facing.y, p.facing.x);
    const arrowSize = 8;
    ctx.beginPath();
    ctx.moveTo(p.x + p.facing.x * 22, p.y + p.facing.y * 22);
    ctx.lineTo(
      p.x + p.facing.x * 22 - Math.cos(arrowAngle - 0.5) * arrowSize,
      p.y + p.facing.y * 22 - Math.sin(arrowAngle - 0.5) * arrowSize
    );
    ctx.moveTo(p.x + p.facing.x * 22, p.y + p.facing.y * 22);
    ctx.lineTo(
      p.x + p.facing.x * 22 - Math.cos(arrowAngle + 0.5) * arrowSize,
      p.y + p.facing.y * 22 - Math.sin(arrowAngle + 0.5) * arrowSize
    );
    ctx.stroke();
    ctx.lineCap = 'butt';
    
    // Attack visual - slash effect
    if (p.attackTimer > 0.15) {
      const attackAngle = Math.atan2(p.facing.y, p.facing.x);
      const slashProgress = (0.3 - p.attackTimer) / 0.15;
      
      // Slash arc
      ctx.strokeStyle = p.spirit.color;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 40 + slashProgress * 10, attackAngle - 0.8, attackAngle + 0.8);
      ctx.stroke();
      
      // Slash particles
      if (this.animFrame % 2 === 0) {
        const particleAngle = attackAngle + (Math.random() - 0.5) * 1.6;
        const particleDist = 35 + Math.random() * 15;
        this.particles.push({
          x: p.x + Math.cos(particleAngle) * particleDist,
          y: p.y + Math.sin(particleAngle) * particleDist,
          vx: Math.cos(particleAngle) * 100,
          vy: Math.sin(particleAngle) * 100,
          life: 0.2, maxLife: 0.2,
          color: p.spirit.color,
          size: 4,
        });
      }
      ctx.lineCap = 'butt';
    }
    
    ctx.globalAlpha = 1;
  }
  
  renderFogOfWar() {
    const ctx = this.ctx;
    if (!this.player) return;
    
    const cellSize = 120;
    const zoom = this.camera.zoom;
    const cx = this.width / 2;
    const cy = this.height / 2;
    
    // Calculate visible area in world coordinates
    const viewWidth = this.width / zoom;
    const viewHeight = this.height / zoom;
    const viewLeft = this.camera.x - viewWidth / 2;
    const viewTop = this.camera.y - viewHeight / 2;
    const viewRight = this.camera.x + viewWidth / 2;
    const viewBottom = this.camera.y + viewHeight / 2;
    
    // Render fog overlay for unexplored areas
    ctx.save();
    ctx.translate(cx + this.camera.shakeX, cy + this.camera.shakeY);
    ctx.scale(zoom, zoom);
    ctx.translate(-this.camera.x, -this.camera.y);
    
    // Draw dark fog over unexplored areas
    ctx.fillStyle = 'rgba(0, 0, 0, 0.95)';
    
    const startGridX = Math.floor(viewLeft / cellSize) - 1;
    const endGridX = Math.ceil(viewRight / cellSize) + 1;
    const startGridY = Math.floor(viewTop / cellSize) - 1;
    const endGridY = Math.ceil(viewBottom / cellSize) + 1;
    
    for (let gy = startGridY; gy <= endGridY; gy++) {
      for (let gx = startGridX; gx <= endGridX; gx++) {
        const key = `${gx},${gy}`;
        if (!this.exploredAreas.has(key)) {
          ctx.fillRect(gx * cellSize, gy * cellSize, cellSize, cellSize);
        }
      }
    }
    
    // Add fog edge effect around player (soft darkness)
    const playerGridX = Math.floor(this.player.x / cellSize);
    const playerGridY = Math.floor(this.player.y / cellSize);
    
    // Draw fog gradient around explored edges
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const gx = playerGridX + dx;
        const gy = playerGridY + dy;
        const key = `${gx},${gy}`;
        
        if (this.exploredAreas.has(key)) {
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 1.5) {
            // Edge of explored area - add darkness
            const alpha = 0.3 * (dist - 1.5);
            ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(0.6, alpha)})`;
            ctx.fillRect(gx * cellSize, gy * cellSize, cellSize, cellSize);
          }
        }
      }
    }
    
    // Swirling fog wisps at the edge of visibility
    const time = this.animFrame * 0.01;
    for (let i = 0; i < 8; i++) {
      const angle = time + (i / 8) * Math.PI * 2;
      const radius = 100 + Math.sin(time * 2 + i) * 30;
      const fx = this.player.x + Math.cos(angle) * radius;
      const fy = this.player.y + Math.sin(angle) * radius;
      
      const gridX = Math.floor(fx / cellSize);
      const gridY = Math.floor(fy / cellSize);
      const key = `${gridX},${gridY}`;
      
      // Only draw if at the edge of fog (not yet explored)
      if (!this.exploredAreas.has(key)) {
        const alpha = 0.2 + Math.sin(time * 3 + i) * 0.05;
        ctx.fillStyle = `rgba(20, 10, 40, ${alpha})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 15 + Math.sin(time + i) * 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    
    ctx.restore();
  }
  
  renderHUD() {
    const ctx = this.ctx;
    if (!this.player) return;
    const p = this.player;
    
    // HP Bar
    const hpBarX = 20;
    const hpBarY = 20;
    const hpBarW = 250;
    const hpBarH = 20;
    
    ctx.fillStyle = '#330000';
    ctx.fillRect(hpBarX, hpBarY, hpBarW, hpBarH);
    const hpPercent = p.hp / p.maxHp;
    const hpColor = hpPercent > 0.5 ? '#00cc44' : hpPercent > 0.25 ? '#ccaa00' : '#cc0000';
    ctx.fillStyle = hpColor;
    ctx.fillRect(hpBarX, hpBarY, hpBarW * hpPercent, hpBarH);
    ctx.strokeStyle = '#666666';
    ctx.lineWidth = 2;
    ctx.strokeRect(hpBarX, hpBarY, hpBarW, hpBarH);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px "Segoe UI", system-ui';
    ctx.textAlign = 'left';
    ctx.fillText(`HP: ${Math.ceil(p.hp)}/${p.maxHp}`, hpBarX + 5, hpBarY + 15);
    
    // MP Bar
    const mpBarY = hpBarY + hpBarH + 5;
    ctx.fillStyle = '#000033';
    ctx.fillRect(hpBarX, mpBarY, hpBarW, 14);
    ctx.fillStyle = '#4488ff';
    ctx.fillRect(hpBarX, mpBarY, hpBarW * (p.mp / p.maxMp), 14);
    ctx.strokeStyle = '#666666';
    ctx.strokeRect(hpBarX, mpBarY, hpBarW, 14);
    ctx.fillStyle = '#ffffff';
    ctx.font = '10px "Segoe UI", system-ui';
    ctx.fillText(`MP: ${Math.ceil(p.mp)}/${p.maxMp}`, hpBarX + 5, mpBarY + 11);
    
    // Combo counter
    if (p.combo > 1) {
      ctx.fillStyle = '#ffd700';
      ctx.font = 'bold 36px "Segoe UI", system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(`${p.combo}x`, this.width / 2, 60);
      ctx.fillStyle = '#ffffff';
      ctx.font = '14px "Segoe UI", system-ui';
      ctx.fillText('COMBO', this.width / 2, 80);
    }
    
    // Floor info
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px "Segoe UI", system-ui';
    ctx.textAlign = 'right';
    const biomeNames = ['Spirit Forest', 'Spirit Forest', 'Crystal Cave', 'Crystal Cave', 'Ancient Ruins', 'Ancient Ruins', 'Void Abyss', 'Void Abyss', 'God Domain', 'God Domain'];
    const biomeName = biomeNames[Math.min(p.floor - 1, 9)];
    ctx.fillText(`Floor ${p.floor}/10 - ${biomeName}`, this.width - 20, 30);
    
    // Boss health bar
    const boss = this.monsters.find(m => m.type === 'boss' && m.state !== 'dead');
    if (boss) {
      const bossBarW = 400;
      const bossBarH = 16;
      const bossBarX = (this.width - bossBarW) / 2;
      const bossBarY = this.height - 60;
      
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(bossBarX - 5, bossBarY - 20, bossBarW + 10, bossBarH + 30);
      
      ctx.fillStyle = '#330000';
      ctx.fillRect(bossBarX, bossBarY, bossBarW, bossBarH);
      ctx.fillStyle = '#ff2200';
      ctx.fillRect(bossBarX, bossBarY, bossBarW * (boss.hp / boss.maxHp), bossBarH);
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 2;
      ctx.strokeRect(bossBarX, bossBarY, bossBarW, bossBarH);
      
      ctx.fillStyle = '#ffd700';
      ctx.font = 'bold 14px "Segoe UI", system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(`★ ${boss.name} ★`, this.width / 2, bossBarY - 5);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = '11px "Segoe UI", system-ui';
      ctx.fillText(`${Math.ceil(boss.hp)} / ${boss.maxHp}`, this.width / 2, bossBarY + 12);
    }
    
    ctx.fillStyle = '#aaaaaa';
    ctx.font = '12px "Segoe UI", system-ui';
    ctx.fillText(`Soul Shards: ${p.soulShards}`, this.width - 20, 50);
    ctx.fillText(`${p.spirit.name} | ${p.trait.name}`, this.width - 20, 70);
    
    // Active rings display
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px "Segoe UI", system-ui';
    ctx.fillText('Active Rings:', this.width - 20, 100);
    
    for (let i = 0; i < Math.min(3, p.rings.length); i++) {
      const ring = p.rings[i];
      const ry = 115 + i * 25;
      
      if (ring) {
        ctx.fillStyle = ring.color;
        ctx.beginPath();
        ctx.arc(this.width - 120, ry, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '11px "Segoe UI", system-ui';
        ctx.fillText(`${ring.name} (T${ring.tier})`, this.width - 20, ry + 4);
        
        // Cooldown indicator
        if (ring.skill && ring.skill.currentCooldown > 0) {
          ctx.fillStyle = '#ff4444';
          ctx.font = '10px "Segoe UI", system-ui';
          ctx.fillText(`${ring.skill.currentCooldown.toFixed(1)}s`, this.width - 20, ry + 16);
        }
      } else {
        ctx.fillStyle = '#444444';
        ctx.beginPath();
        ctx.arc(this.width - 120, ry, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#666666';
        ctx.font = '11px "Segoe UI", system-ui';
        ctx.fillText('Empty', this.width - 20, ry + 4);
      }
    }
    
    // Dash cooldown
    if (p.dashCooldown > 0) {
      ctx.fillStyle = '#888888';
      ctx.font = '12px "Segoe UI", system-ui';
      ctx.textAlign = 'left';
      ctx.fillText(`Dash: ${p.dashCooldown.toFixed(1)}s`, 20, this.height - 40);
    } else {
      ctx.fillStyle = '#00ff88';
      ctx.font = '12px "Segoe UI", system-ui';
      ctx.textAlign = 'left';
      ctx.fillText('Dash: Ready [SPACE]', 20, this.height - 40);
    }
    
    // Controls hint
    ctx.fillStyle = '#666666';
    ctx.font = '11px "Segoe UI", system-ui';
    ctx.textAlign = 'left';
    ctx.fillText('WASD: Move | LClick: Attack | RClick: Skill1 | Q: Skill2 | SPACE: Dash | TAB: Rings | E: Interact | ESC: Exit Run', 20, this.height - 15);
    
    // Sound indicator
    ctx.fillStyle = audioManager.isEnabled() ? '#44ff44' : '#ff4444';
    ctx.font = '12px "Segoe UI", system-ui';
    ctx.textAlign = 'right';
    ctx.fillText(audioManager.isEnabled() ? '🔊 Sound ON' : '🔇 Sound OFF', this.width - 20, this.height - 15);
    
    // Teleporter warning
    if (this.teleporterWarning) {
      const blink = Math.sin(this.animFrame * 0.15) > 0;
      if (blink) {
        ctx.fillStyle = '#ff00ff';
        ctx.font = 'bold 18px "Segoe UI", system-ui';
        ctx.textAlign = 'center';
        ctx.fillText('⚠ TELEPORT TRAP NEARBY! ⚠', this.width / 2, this.height - 80);
      }
    }
    
    // Rooms explored counter
    ctx.fillStyle = '#888888';
    ctx.font = '11px "Segoe UI", system-ui';
    ctx.textAlign = 'left';
    ctx.fillText(`Explored: ${this.exploredAreas.size}/${this.rooms.length} rooms`, 20, this.height - 55);
    
    // Danger level indicator
    const nearbyMonsters = this.monsters.filter(m => {
      if (m.state === 'dead') return false;
      const dx = m.x - p.x;
      const dy = m.y - p.y;
      return Math.sqrt(dx * dx + dy * dy) < 300;
    }).length;
    
    const nearbyTraps = this.teleporters.filter(t => {
      const dx = t.x - p.x;
      const dy = t.y - p.y;
      return Math.sqrt(dx * dx + dy * dy) < 200;
    }).length;
    
    const dangerLevel = Math.min(5, nearbyMonsters + nearbyTraps * 2);
    if (dangerLevel > 0) {
      ctx.fillStyle = dangerLevel >= 4 ? '#ff0000' : dangerLevel >= 2 ? '#ffaa00' : '#ffff00';
      ctx.font = '12px "Segoe UI", system-ui';
      ctx.textAlign = 'left';
      ctx.fillText(`Danger: ${'⚠'.repeat(dangerLevel)}`, 20, this.height - 70);
    }
    
    // Exit compass (when all monsters dead)
    const allCleared = this.monsters.every(m => m.state === 'dead');
    if (allCleared) {
      const exitRoom = this.rooms.find(r => r.hasBoss);
      if (exitRoom) {
        const exitX = exitRoom.x + exitRoom.width / 2;
        const exitY = exitRoom.y + exitRoom.height / 2;
        const dx = exitX - p.x;
        const dy = exitY - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);
        
        // Draw compass at top center
        const compassX = this.width / 2;
        const compassY = 100;
        
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.beginPath();
        ctx.arc(compassX, compassY, 25, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#66ccff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(compassX, compassY, 25, 0, Math.PI * 2);
        ctx.stroke();
        
        // Arrow pointing to exit
        ctx.save();
        ctx.translate(compassX, compassY);
        ctx.rotate(angle);
        ctx.fillStyle = '#66ccff';
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.lineTo(10, -6);
        ctx.lineTo(10, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        
        // Distance text
        ctx.fillStyle = '#ffffff';
        ctx.font = '10px "Segoe UI", system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(`EXIT: ${Math.floor(dist)}px`, compassX, compassY + 40);
      }
    }
    
    // Floor cleared notification
    if (this.floorClearedTimer > 0) {
      const alpha = Math.min(1, this.floorClearedTimer);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#00ff88';
      ctx.font = 'bold 32px "Segoe UI", system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('FLOOR CLEARED!', this.width / 2, this.height / 2 - 40);
      ctx.fillStyle = '#ffffff';
      ctx.font = '16px "Segoe UI", system-ui';
      ctx.fillText('Press E near the portal to advance', this.width / 2, this.height / 2);
      ctx.globalAlpha = 1;
    }
    
    // Floor transition text
    if (this.floorTransitionTimer > 0) {
      const alpha = Math.min(1, this.floorTransitionTimer);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffd700';
      ctx.font = 'bold 40px "Segoe UI", system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(`Floor ${p.floor}`, this.width / 2, this.height / 2);
      const biomeNames = ['Spirit Forest', 'Spirit Forest', 'Crystal Cave', 'Crystal Cave', 'Ancient Ruins', 'Ancient Ruins', 'Void Abyss', 'Void Abyss', 'God Domain', 'God Domain'];
      const biomeName = biomeNames[Math.min(p.floor - 1, 9)];
      ctx.fillStyle = '#aaaaaa';
      ctx.font = '20px "Segoe UI", system-ui';
      ctx.fillText(biomeName, this.width / 2, this.height / 2 + 35);
      ctx.globalAlpha = 1;
    }
    
    // Minimap
    this.renderMinimap();
    
    // Vignette when low HP
    if (p.hp / p.maxHp < 0.3) {
      const gradient = ctx.createRadialGradient(this.width / 2, this.height / 2, this.height * 0.3, this.width / 2, this.height / 2, this.height * 0.7);
      gradient.addColorStop(0, 'rgba(0,0,0,0)');
      gradient.addColorStop(1, 'rgba(255,0,0,0.3)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, this.width, this.height);
    }
  }
  
  renderMinimap() {
    const ctx = this.ctx;
    const mapX = 20;
    const mapY = this.height - 180;
    const mapSize = 150;
    const cellSize = 120;
    
    // Calculate map bounds
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const room of this.rooms) {
      minX = Math.min(minX, room.x);
      minY = Math.min(minY, room.y);
      maxX = Math.max(maxX, room.x + room.width);
      maxY = Math.max(maxY, room.y + room.height);
    }
    
    const worldWidth = maxX - minX;
    const worldHeight = maxY - minY;
    const mapScale = Math.min(mapSize / worldWidth, mapSize / worldHeight);
    
    // Background
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(mapX - 5, mapY - 20, mapSize + 10, mapSize + 30);
    ctx.strokeStyle = '#444444';
    ctx.lineWidth = 1;
    ctx.strokeRect(mapX - 5, mapY - 20, mapSize + 10, mapSize + 30);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '10px "Segoe UI", system-ui';
    ctx.textAlign = 'left';
    ctx.fillText('MAP (explored only)', mapX, mapY - 8);
    
    // Render explored rooms
    for (const room of this.rooms) {
      const gridX = Math.floor(room.x / cellSize);
      const gridY = Math.floor(room.y / cellSize);
      const key = `${gridX},${gridY}`;
      
      if (!this.exploredAreas.has(key)) continue;
      
      const rx = mapX + (room.x - minX) * mapScale;
      const ry = mapY + (room.y - minY) * mapScale;
      const rw = room.width * mapScale;
      const rh = room.height * mapScale;
      
      const allRoomMonstersDead = room.monsters.every(m => m.state === 'dead');
      ctx.fillStyle = allRoomMonstersDead ? '#335533' : '#553333';
      if (room.hasBoss) ctx.fillStyle = allRoomMonstersDead ? '#555533' : '#553333';
      ctx.fillRect(rx, ry, Math.max(2, rw), Math.max(2, rh));
    }
    
    // Render teleporters on minimap
    for (const teleporter of this.teleporters) {
      const gridX = Math.floor(teleporter.x / cellSize);
      const gridY = Math.floor(teleporter.y / cellSize);
      if (!this.exploredAreas.has(`${gridX},${gridY}`)) continue;
      
      const tx = mapX + (teleporter.x - minX) * mapScale;
      const ty = mapY + (teleporter.y - minY) * mapScale;
      ctx.fillStyle = '#ff00ff';
      ctx.beginPath();
      ctx.arc(tx, ty, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Render death pits on minimap
    for (const pit of this.deathPits) {
      const gridX = Math.floor(pit.x / cellSize);
      const gridY = Math.floor(pit.y / cellSize);
      if (!this.exploredAreas.has(`${gridX},${gridY}`)) continue;
      
      const px = mapX + (pit.x - minX) * mapScale;
      const py = mapY + (pit.y - minY) * mapScale;
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(px - 1, py - 1, 2, 2);
    }
    
    // Player dot
    if (this.player) {
      const px = mapX + (this.player.x - minX) * mapScale;
      const py = mapY + (this.player.y - minY) * mapScale;
      ctx.fillStyle = '#00ff00';
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  renderRingMenu() {
    const ctx = this.ctx;
    if (!this.player) return;
    
    // Overlay
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(0, 0, this.width, this.height);
    
    const cx = this.width / 2;
    const cy = this.height / 2;
    
    // Title
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 28px "Segoe UI", system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('SPIRIT RINGS', cx, 60);
    
    // 3x3 Grid
    const gridSize = 100;
    const startX = cx - (gridSize * 3) / 2;
    const startY = cy - (gridSize * 3) / 2 + 20;
    
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const idx = row * 3 + col;
        const x = startX + col * gridSize;
        const y = startY + row * gridSize;
        
        // Slot background
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(x + 5, y + 5, gridSize - 10, gridSize - 10);
        ctx.strokeStyle = '#444466';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 5, y + 5, gridSize - 10, gridSize - 10);
        
        const ring = this.player.rings[idx];
        if (ring) {
          // Ring visual
          ctx.beginPath();
          ctx.arc(x + gridSize / 2, y + gridSize / 2 - 5, 20, 0, Math.PI * 2);
          ctx.fillStyle = ring.color;
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();
          
          // Tier indicator
          ctx.fillStyle = ring.color;
          ctx.font = 'bold 12px "Segoe UI", system-ui';
          ctx.textAlign = 'center';
          ctx.fillText(`T${ring.tier}`, x + gridSize / 2, y + 22);
          
          // Name
          ctx.fillStyle = '#ffffff';
          ctx.font = '10px "Segoe UI", system-ui';
          ctx.fillText(ring.element, x + gridSize / 2, y + gridSize - 15);
          
          if (ring.skill) {
            ctx.fillStyle = '#aaaaff';
            ctx.font = '9px "Segoe UI", system-ui';
            ctx.fillText(ring.skill.name, x + gridSize / 2, y + gridSize - 5);
          }
          
          if (ring.corrupted) {
            ctx.fillStyle = '#ff0000';
            ctx.font = 'bold 10px "Segoe UI", system-ui';
            ctx.fillText('CORRUPTED', x + gridSize / 2, y + gridSize - 25);
          }
        } else {
          ctx.fillStyle = '#444444';
          ctx.font = '12px "Segoe UI", system-ui';
          ctx.textAlign = 'center';
          ctx.fillText('Empty', x + gridSize / 2, y + gridSize / 2);
        }
      }
    }
    
    // Stats summary
    const p = this.player;
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px "Segoe UI", system-ui';
    ctx.textAlign = 'left';
    const statsX = cx + 180;
    ctx.fillText('Total Stats:', statsX, cy - 100);
    ctx.fillStyle = '#cccccc';
    ctx.font = '12px "Segoe UI", system-ui';
    ctx.fillText(`STR: ${p.stats.str}`, statsX, cy - 75);
    ctx.fillText(`AGI: ${p.stats.agi}`, statsX, cy - 55);
    ctx.fillText(`INT: ${p.stats.int}`, statsX, cy - 35);
    ctx.fillText(`VIT: ${p.stats.vit}`, statsX, cy - 15);
    ctx.fillText(`LUCK: ${p.stats.luck}`, statsX, cy + 5);
    ctx.fillText(`ATK: ${p.attack}`, statsX, cy + 35);
    ctx.fillText(`DEF: ${p.defense}`, statsX, cy + 55);
    ctx.fillText(`CRIT: ${p.critChance.toFixed(1)}%`, statsX, cy + 75);
    ctx.fillText(`DODGE: ${p.dodge.toFixed(1)}%`, statsX, cy + 95);
    
    // Close hint
    ctx.fillStyle = '#aaaaaa';
    ctx.font = '16px "Segoe UI", system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('Press TAB or ESC to close', cx, this.height - 40);
  }
  
  renderAbsorption() {
    const ctx = this.ctx;
    if (!this.absorptionRing) return;
    
    const ring = this.absorptionRing;
    const cx = this.width / 2;
    const cy = this.height / 2;
    
    // Overlay
    ctx.fillStyle = 'rgba(0,0,0,0.9)';
    ctx.fillRect(0, 0, this.width, this.height);
    
    // Animated ring
    const time = this.absorptionTimer;
    const scale = Math.min(1, time * 3);
    const rotation = time * 2;
    
    ctx.save();
    ctx.translate(cx, cy - 50);
    ctx.rotate(rotation);
    ctx.scale(scale, scale);
    
    // Glow
    for (let i = 3; i >= 0; i--) {
      ctx.beginPath();
      ctx.arc(0, 0, 40 + i * 15, 0, Math.PI * 2);
      ctx.fillStyle = ring.color + Math.floor((0.2 - i * 0.05) * 255).toString(16).padStart(2, '0');
      ctx.fill();
    }
    
    // Ring body
    ctx.beginPath();
    ctx.arc(0, 0, 35, 0, Math.PI * 2);
    ctx.fillStyle = ring.color;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Inner ring
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.restore();
    
    // Text
    ctx.fillStyle = ring.color;
    ctx.font = 'bold 28px "Segoe UI", system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(ring.name, cx, cy + 60);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '18px "Segoe UI", system-ui';
    ctx.fillText(`Tier ${ring.tier} (${TIER_NAMES[ring.tier - 1]}) | ${ring.element}`, cx, cy + 90);
    
    // Stats
    ctx.fillStyle = '#aaffaa';
    ctx.font = '14px "Segoe UI", system-ui';
    let statY = cy + 120;
    for (const [key, value] of Object.entries(ring.statBonus)) {
      ctx.fillText(`+${value} ${key.toUpperCase()}`, cx, statY);
      statY += 20;
    }
    
    if (ring.skill) {
      ctx.fillStyle = '#aaaaff';
      ctx.fillText(`Skill: ${ring.skill.name} - ${ring.skill.description}`, cx, statY);
      statY += 20;
    }
    
    if (ring.corrupted) {
      ctx.fillStyle = '#ff4444';
      ctx.font = 'bold 16px "Segoe UI", system-ui';
      ctx.fillText('⚠ CORRUPTED: +50% stats, random negative effect', cx, statY);
      statY += 25;
    }
    
    // Prompt
    const blink = Math.sin(this.animFrame * 0.08) > 0;
    if (blink) {
      ctx.fillStyle = '#ffd700';
      ctx.font = 'bold 20px "Segoe UI", system-ui';
      ctx.fillText('Press SPACE to Absorb', cx, this.height - 60);
    }
  }
  
  renderDeath() {
    const ctx = this.ctx;
    const cx = this.width / 2;
    const cy = this.height / 2;
    
    ctx.fillStyle = '#0a0000';
    ctx.fillRect(0, 0, this.width, this.height);
    
    // Blood vignette
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, this.width * 0.6);
    gradient.addColorStop(0, 'rgba(50,0,0,0)');
    gradient.addColorStop(1, 'rgba(100,0,0,0.5)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
    
    ctx.fillStyle = '#ff3333';
    ctx.font = 'bold 48px "Segoe UI", system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('SOUL CONSUMED', cx, cy - 60);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px "Segoe UI", system-ui';
    if (this.player) {
      ctx.fillText(`Reached Floor ${this.player.floor}`, cx, cy);
      ctx.fillText(`Soul Shards Earned: ${this.player.soulShards}`, cx, cy + 35);
      ctx.fillText(`Max Combo: ${this.player.maxCombo}x`, cx, cy + 65);
    }
    
    const blink = Math.sin(this.animFrame * 0.05) > 0;
    if (blink) {
      ctx.fillStyle = '#aaaaaa';
      ctx.font = '18px "Segoe UI", system-ui';
      ctx.fillText('Press ENTER to return to the Temple', cx, cy + 130);
    }
  }
  
  renderMeta() {
    const ctx = this.ctx;
    const cx = this.width / 2;
    const cy = this.height / 2;
    
    // Background
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, this.width);
    gradient.addColorStop(0, '#1a1a3e');
    gradient.addColorStop(1, '#0a0a1f');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
    
    // Title
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 32px "Segoe UI", system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('TEMPLE OF SPIRITS', cx, 50);
    
    ctx.fillStyle = '#aaaaff';
    ctx.font = '16px "Segoe UI", system-ui';
    ctx.fillText('Mirror of Spirits - Permanent Upgrades', cx, 80);
    
    // Soul Shards
    ctx.fillStyle = '#ff88ff';
    ctx.font = 'bold 20px "Segoe UI", system-ui';
    ctx.fillText(`Soul Shards: ${this.metaProgress.soulShards}`, cx, 120);
    
    // Stats
    ctx.fillStyle = '#aaaaaa';
    ctx.font = '14px "Segoe UI", system-ui';
    ctx.fillText(`Runs: ${this.metaProgress.runsCompleted} | Best Floor: ${this.metaProgress.bestFloor}`, cx, 150);
    
    // Upgrades
    const upgrades = [
      { key: 'vitality', name: 'Vitality', desc: '+10 Max HP per level', cost: 50, icon: '❤️' },
      { key: 'strength', name: 'Strength', desc: '+1 STR per level', cost: 50, icon: '⚔️' },
      { key: 'luck', name: 'Luck', desc: '+1 LUCK per level', cost: 50, icon: '🍀' },
      { key: 'dash', name: 'Swift Dash', desc: '+0.05s i-frames', cost: 100, icon: '💨' },
      { key: 'ringSlots', name: 'Ring Slots', desc: '+1 Ring Slot', cost: 200, icon: '💍' },
    ];
    
    for (let i = 0; i < upgrades.length; i++) {
      const up = upgrades[i];
      const col = i < 3 ? 0 : 1;
      const row = i < 3 ? i : i - 3;
      const x = cx - 200 + col * 250;
      const y = cy - 80 + row * 80;
      
      const level = this.metaProgress.upgrades[up.key as keyof typeof this.metaProgress.upgrades];
      const cost = up.cost * (level + 1);
      const canAfford = this.metaProgress.soulShards >= cost && level < 5;
      
      // Button background
      ctx.fillStyle = canAfford ? '#2a2a4e' : '#1a1a2e';
      ctx.fillRect(x, y, 200, 60);
      ctx.strokeStyle = canAfford ? '#4488ff' : '#333355';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 200, 60);
      
      // Text
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px "Segoe UI", system-ui';
      ctx.textAlign = 'left';
      ctx.fillText(`${up.icon} ${up.name} Lv.${level}/5`, x + 10, y + 20);
      ctx.fillStyle = '#aaaaaa';
      ctx.font = '11px "Segoe UI", system-ui';
      ctx.fillText(up.desc, x + 10, y + 38);
      ctx.fillStyle = canAfford ? '#ffdd00' : '#666666';
      ctx.font = '12px "Segoe UI", system-ui';
      ctx.fillText(level >= 5 ? 'MAX' : `Cost: ${cost}`, x + 10, y + 54);
    }
    
    // Start button
    ctx.fillStyle = '#224422';
    ctx.fillRect(cx - 100, cy + 180, 200, 50);
    ctx.strokeStyle = '#44ff44';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 100, cy + 180, 200, 50);
    ctx.fillStyle = '#44ff44';
    ctx.font = 'bold 18px "Segoe UI", system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('START NEW RUN', cx, cy + 210);
    
    ctx.fillStyle = '#888888';
    ctx.font = '12px "Segoe UI", system-ui';
    ctx.fillText('Click upgrades to purchase | Press ENTER to start', cx, this.height - 30);
  }
  
  renderVictory() {
    const ctx = this.ctx;
    const cx = this.width / 2;
    const cy = this.height / 2;
    
    // Golden background
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, this.width);
    gradient.addColorStop(0, '#2a2a00');
    gradient.addColorStop(1, '#0a0a00');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
    
    // Celebration particles
    for (let i = 0; i < 20; i++) {
      const angle = (this.animFrame * 0.01 + i * 0.3) % (Math.PI * 2);
      const radius = 100 + Math.sin(this.animFrame * 0.02 + i) * 50;
      const px = cx + Math.cos(angle) * radius;
      const py = cy + Math.sin(angle) * radius * 0.5;
      ctx.fillStyle = TIER_COLORS[i % 6];
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 48px "Segoe UI", system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('ASCENSION COMPLETE', cx, cy - 60);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '24px "Segoe UI", system-ui';
    ctx.fillText('You have conquered the Spirit Labyrinth!', cx, cy);
    
    if (this.player) {
      ctx.fillStyle = '#aaaaff';
      ctx.font = '18px "Segoe UI", system-ui';
      ctx.fillText(`Soul Shards: ${this.player.soulShards} | Max Combo: ${this.player.maxCombo}x`, cx, cy + 50);
    }
    
    const blink = Math.sin(this.animFrame * 0.05) > 0;
    if (blink) {
      ctx.fillStyle = '#aaaaaa';
      ctx.font = '18px "Segoe UI", system-ui';
      ctx.fillText('Press ENTER to return to the Temple', cx, cy + 120);
    }
  }
  
  // ==================== SAVE/LOAD ====================
  saveMetaProgress() {
    try {
      localStorage.setItem('spiritLabyrinth_meta', JSON.stringify(this.metaProgress));
    } catch (e) { /* ignore */ }
  }
  
  loadMetaProgress() {
    try {
      const data = localStorage.getItem('spiritLabyrinth_meta');
      if (data) {
        this.metaProgress = JSON.parse(data);
      }
    } catch (e) { /* ignore */ }
  }
  
  // ==================== GAME LOOP ====================
  gameLoop(timestamp: number) {
    if (!this.running) return;
    
    const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000);
    this.lastTime = timestamp;
    
    this.update(dt);
    this.render();
    
    requestAnimationFrame((t) => this.gameLoop(t));
  }
  
  start() {
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.gameLoop(t));
  }
  
  stop() {
    this.running = false;
  }
  
  updateMinimap() {
    this.minimapRooms = this.rooms.map((r, i) => ({
      x: r.x, y: r.y,
      cleared: r.monsters.every(m => m.state === 'dead'),
      current: i === this.currentRoom,
      hasBoss: r.hasBoss,
    }));
  }
}
