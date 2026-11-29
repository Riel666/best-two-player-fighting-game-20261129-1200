// A fighter: state machine, movement, attacks and blocking. Pure logic —
// no canvas, no DOM — so Node can test it. Combat (hits, rounds, projectiles)
// lives in combat.js.
import { ARENA_LEFT, ARENA_RIGHT, GRAVITY, GROUND_Y, MOVES, SPECIAL_COOLDOWN } from './config.js';

let attackSeq = 0;

export function createFighter(def, x, dir) {
  return {
    id: def.id,
    def,
    x,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    dir,
    hp: def.hp,
    maxHp: def.hp,
    state: 'idle', // idle | walk | jump | attack | block | hit | ko | win | down
    stateT: 0,
    attack: null, // { kind, t, id, hitDone, spawned }
    specialReady: 0, // cooldown timer, seconds left
    wins: 0,
    onGround: true,
    blocking: false,
  };
}

// The fighter's body box, for hit detection (feet at y).
export function bodyBox(f) {
  const w = f.def.width;
  const h = f.state === 'down' || f.state === 'ko' ? f.def.height * 0.45 : f.def.height;
  return { x: f.x - w / 2, y: f.y - h, w, h };
}

// The active hitbox of the fighter's current attack, or null.
export function attackBox(f) {
  if (!f.attack) return null;
  const move = MOVES[f.attack.kind];
  const t = f.attack.t;
  if (t < move.startup || t > move.startup + move.active) return null;
  const reach = move.range;
  const x0 = f.dir === 1 ? f.x + f.def.width / 2 - 6 : f.x - f.def.width / 2 + 6 - reach;
  return { x: x0, y: f.y - move.height - 58, w: reach, h: move.height };
}

export function startAttack(f, kind) {
  const move = MOVES[kind];
  if (!move) return false;
  if (kind === 'special' && f.specialReady > 0) return false;
  f.attack = { kind, t: 0, id: ++attackSeq, hitDone: false, spawned: false };
  f.state = 'attack';
  f.stateT = move.startup + move.active + move.recovery;
  f.vx = 0;
  if (kind === 'special') f.specialReady = SPECIAL_COOLDOWN;
  return true;
}

export function takeHit(f, move, fromDir, blocked) {
  if (blocked) {
    f.hp = Math.max(0, f.hp - 1); // chip damage only
    f.state = 'block';
    f.stateT = 0.16;
    f.vx = fromDir * 40;
    return 'block';
  }
  f.hp = Math.max(0, f.hp - move.damage);
  f.attack = null;
  f.state = 'hit';
  f.stateT = move.hitstun;
  f.vx = fromDir * move.knockback;
  f.vy = -120;
  f.onGround = false;
  return 'hit';
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function updateFighter(f, input, opp, dt, events) {
  if (f.specialReady > 0) f.specialReady -= dt;

  if (f.state === 'ko' || f.state === 'win' || f.state === 'down') {
    // A fallen or celebrating fighter only settles on the ground.
    f.vy += GRAVITY * dt;
    f.y += f.vy * dt;
    if (f.y >= GROUND_Y) { f.y = GROUND_Y; f.vy = 0; f.onGround = true; }
    f.vx *= 0.8;
    f.x += f.vx * dt;
    f.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, f.x));
    return;
  }

  // Blocking is held, not tapped: re-read it every frame, and a held block
  // never times out on its own (only a blocked hit sets a short stun).
  const free = f.state !== 'attack' && f.state !== 'hit';
  f.blocking = free && !!input.block && f.onGround;
  if (f.blocking) {
    f.state = 'block';
    f.stateT = Math.max(f.stateT, 0.05);
    f.vx = 0;
  }

  if (f.state === 'hit') {
    f.stateT -= dt;
    if (f.stateT <= 0) { f.state = 'idle'; f.stateT = 0; f.vx = 0; }
  } else if (f.state === 'block') {
    if (!f.blocking) {
      f.stateT -= dt;
      if (f.stateT <= 0) { f.state = 'idle'; f.stateT = 0; f.vx = 0; }
    }
  } else if (f.state === 'attack') {
    const atk = f.attack;
    atk.t += dt;
    f.stateT -= dt;
    // A kick lunges forward while its hitbox is live.
    if (atk.kind === 'kick' && atk.t >= MOVES.kick.startup && atk.t <= MOVES.kick.startup + MOVES.kick.active) {
      f.x += f.dir * 190 * dt;
    }
    if (f.stateT <= 0) { f.attack = null; f.state = 'idle'; f.stateT = 0; }
  } else {
    // Idle / walk / jump: the player drives.
    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (moveDir !== 0) {
      f.vx = moveDir * f.def.speed;
      if (f.onGround) f.state = 'walk';
    } else {
      f.vx = 0;
      if (f.onGround) f.state = 'idle';
    }
    if (input.jump && f.onGround) {
      f.vy = -f.def.jump;
      f.onGround = false;
      f.state = 'jump';
      events.push('jump');
    }
    if (input.jab) startAttack(f, 'jab');
    else if (input.kick) startAttack(f, 'kick');
    else if (input.special) {
      if (startAttack(f, 'special')) events.push({ type: 'special', fighter: f });
    }
  }

  // Face the opponent while free to turn.
  if (f.state !== 'attack' && f.state !== 'hit' && f.state !== 'block') {
    f.dir = opp.x >= f.x ? 1 : -1;
  }

  // Gravity and the floor.
  f.vy += GRAVITY * dt;
  f.y += f.vy * dt;
  if (f.y >= GROUND_Y) {
    f.y = GROUND_Y; f.vy = 0;
    if (!f.onGround) { f.onGround = true; if (f.state === 'jump') f.state = 'idle'; }
  }
  f.x += f.vx * dt;
  f.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, f.x));

  // Bodies never pass through each other.
  const a = bodyBox(f);
  const b = bodyBox(opp);
  if (boxesOverlap(a, b) && f.state !== 'down' && opp.state !== 'down') {
    const push = (a.w + b.w) / 2 - Math.abs(f.x - opp.x) + 1;
    const dir = f.x < opp.x ? -1 : 1;
    f.x += dir * push / 2;
    f.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, f.x));
  }
}
