// Ember Clash — every tuning number in one place: canvas, arena, gravity,
// the two fighters and their moves. All art is drawn in code; all sound is
// synthesized; no file is loaded from the network.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const GROUND_Y = 620;
export const ARENA_LEFT = 70;
export const ARENA_RIGHT = 1210;
export const GRAVITY = 2600;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;

// A move: how long before the hit lands (startup), how long the hitbox is
// live (active), how long the fighter is stuck after it (recovery), how far
// it reaches, how hard it hits and how long it freezes the action on hit.
export const MOVES = {
  jab:     { startup: 0.06, active: 0.07, recovery: 0.15, range: 58,  damage: 6,  hitstun: 0.32, knockback: 120, freeze: 0.05, height: 34 },
  kick:    { startup: 0.13, active: 0.08, recovery: 0.26, range: 92,  damage: 10, hitstun: 0.42, knockback: 260, freeze: 0.08, height: 40 },
  special: { startup: 0.20, active: 0.10, recovery: 0.42, range: 70,  damage: 14, hitstun: 0.55, knockback: 380, freeze: 0.13, height: 44 },
};

export const FIGHTERS = {
  kestrel: {
    id: 'kestrel',
    name: 'KESTREL',
    title: 'the Crimson Swift',
    color: '#c0392b',
    dark: '#7b241c',
    trim: '#f1c40f',
    skin: '#f5c99b',
    speed: 350,
    jump: 980,
    hp: 100,
    width: 56,
    height: 148,
    special: 'ember-bolt',
    specialName: 'Ember Bolt',
    specialBlurb: 'A bolt of thrown fire — jump it, or block it.',
  },
  boulder: {
    id: 'boulder',
    name: 'BOULDER',
    title: 'the Stone Wall',
    color: '#5d6d7e',
    dark: '#2e4053',
    trim: '#7fb069',
    skin: '#8a7d6b',
    speed: 255,
    jump: 860,
    hp: 120,
    width: 78,
    height: 158,
    special: 'quake-slam',
    specialName: 'Quake Slam',
    specialBlurb: 'A shockwave that races along the ground.',
  },
};

export const SPECIAL_COOLDOWN = 2.6;

// P1 keys (left side of the keyboard), P2 keys (right side).
export const KEYS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', jab: 'KeyF', kick: 'KeyG', special: 'KeyH' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', jab: 'Comma', kick: 'Period', special: 'Slash' },
};
