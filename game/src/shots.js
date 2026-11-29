// Posed, deterministic scene states for honest screenshots (?scene=cover |
// clash | ko | title), built through the same match the player fights in:
// health bars, timer, round pips and banners all come from real state.
import { GROUND_Y, MOVES } from './config.js';
import { createMatch } from './combat.js';
import { FIGHTERS } from './config.js';

function baseMatch() {
  const m = createMatch(FIGHTERS.kestrel, FIGHTERS.boulder);
  m.phase = 'fight';
  m.phaseT = 1.0; // past the FIGHT! banner
  return m;
}

export function poseScene(scene) {
  if (scene === 'title') return { mode: 'title', match: null };
  const m = baseMatch();
  const [a, b] = m.fighters;

  if (scene === 'cover') {
    // Mid-fight: Kestrel's kick is landing, Boulder reels, sparks fly.
    m.timer = 42;
    a.hp = 68; b.hp = 74;
    a.x = 520; b.x = 648;
    a.dir = 1; b.dir = -1;
    a.state = 'attack';
    a.attack = { kind: 'kick', t: MOVES.kick.startup + 0.02, id: 9001, hitDone: false, spawned: false };
    a.stateT = MOVES.kick.startup + MOVES.kick.active + MOVES.kick.recovery - a.attack.t;
    b.state = 'hit';
    b.stateT = 0.3;
    b.vx = 160;
    m.sparks.push(
      { x: 640, y: 500, vx: 180, vy: -160, life: 0.4, max: 0.5, kind: 'hit' },
      { x: 652, y: 512, vx: -220, vy: -90, life: 0.35, max: 0.5, kind: 'hit' },
      { x: 636, y: 490, vx: 60, vy: -260, life: 0.45, max: 0.5, kind: 'hit' },
      { x: 660, y: 505, vx: 260, vy: -40, life: 0.3, max: 0.5, kind: 'hit' },
      { x: 628, y: 518, vx: -140, vy: -200, life: 0.4, max: 0.5, kind: 'hit' },
    );
    return { mode: 'fight', match: m };
  }

  if (scene === 'clash') {
    // Kestrel's Ember Bolt meets Boulder's guard: a blue block spark.
    // Fighters close together so the bolt and the guard read at a glance.
    m.timer = 51;
    a.hp = 82; b.hp = 90;
    a.x = 500; b.x = 720;
    a.dir = 1; b.dir = -1;
    a.state = 'attack';
    a.attack = { kind: 'special', t: 0.3, id: 9002, hitDone: false, spawned: true };
    a.stateT = 0.2;
    a.specialReady = 2.1;
    b.state = 'block';
    b.stateT = 0.2;
    b.blocking = true;
    m.projectiles.push({
      id: 9003, kind: 'ember-bolt', owner: 'kestrel',
      x: 668, y: GROUND_Y - 96, vx: 640, r: 20,
      damage: MOVES.special.damage, hitstun: MOVES.special.hitstun,
      knockback: MOVES.special.knockback, freeze: MOVES.special.freeze, life: 1.2,
    });
    m.sparks.push(
      { x: 676, y: 520, vx: 200, vy: -120, life: 0.4, max: 0.5, kind: 'block' },
      { x: 668, y: 530, vx: -180, vy: -160, life: 0.35, max: 0.5, kind: 'block' },
      { x: 684, y: 512, vx: 120, vy: -220, life: 0.4, max: 0.5, kind: 'block' },
      { x: 672, y: 500, vx: -60, vy: -240, life: 0.45, max: 0.5, kind: 'block' },
    );
    return { mode: 'fight', match: m };
  }

  if (scene === 'ko') {
    // The round is over: Boulder is down, Kestrel celebrates, K.O. banner.
    m.phase = 'roundEnd';
    m.phaseT = 0.6;
    m.timer = 23;
    a.hp = 41; b.hp = 0;
    a.wins = 1;
    a.x = 560; b.x = 700;
    a.dir = 1; b.dir = -1;
    a.state = 'win';
    b.state = 'down';
    m.winner = a;
    m.loser = b;
    m.sparks.push(
      { x: 700, y: 560, vx: 150, vy: -140, life: 0.4, max: 0.5, kind: 'hit' },
      { x: 690, y: 570, vx: -170, vy: -100, life: 0.35, max: 0.5, kind: 'hit' },
    );
    return { mode: 'fight', match: m };
  }

  return { mode: 'title', match: null };
}
