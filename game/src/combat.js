// The match: rounds, the timer, hit resolution, projectiles, hit-stop and
// sparks. Pure logic — no canvas, no DOM — so Node can test it.
import { GROUND_Y, MOVES, ROUND_TIME, ROUNDS_TO_WIN } from './config.js';
import { attackBox, bodyBox, createFighter, takeHit, updateFighter } from './fighter.js';

let projectileSeq = 0;

export function createMatch(defA, defB) {
  return {
    fighters: [createFighter(defA, 440, 1), createFighter(defB, 840, -1)],
    projectiles: [],
    sparks: [],
    round: 1,
    phase: 'intro', // intro | fight | roundEnd | matchEnd
    phaseT: 0,
    introText: 'ROUND 1',
    timer: ROUND_TIME,
    freeze: 0, // hit-stop: while > 0 the fighters do not move
    winner: null,
    loser: null,
    events: [],
    time: 0,
  };
}

function spawnSpecial(m, f) {
  const kind = f.def.special;
  const y = kind === 'quake-slam' ? GROUND_Y - 14 : f.y - 96;
  m.projectiles.push({
    id: ++projectileSeq,
    kind,
    owner: f.id,
    x: f.x + f.dir * (f.def.width / 2 + 14),
    y,
    vx: f.dir * (kind === 'quake-slam' ? 520 : 640),
    r: kind === 'quake-slam' ? 22 : 16,
    damage: MOVES.special.damage,
    hitstun: MOVES.special.hitstun,
    knockback: MOVES.special.knockback,
    freeze: MOVES.special.freeze,
    life: 1.6,
  });
  m.events.push('special');
}

function addSparks(m, x, y, kind, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 120 + Math.random() * 320;
    m.sparks.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80,
      life: 0.28 + Math.random() * 0.22, max: 0.5, kind,
    });
  }
}

function resolveMeleeHit(m, attacker, defender) {
  const atk = attacker.attack;
  if (!atk || atk.hitDone) return;
  const box = attackBox(attacker);
  if (!box) return;
  if (!boxesOverlap(box, bodyBox(defender))) return;
  atk.hitDone = true;
  const move = MOVES[atk.kind];
  const blocked = defender.blocking && defender.dir === -attacker.dir;
  const result = takeHit(defender, move, attacker.dir, blocked);
  m.freeze = blocked ? 0.04 : move.freeze;
  const hx = defender.x - attacker.dir * (defender.def.width / 2);
  addSparks(m, hx, defender.y - 100, blocked ? 'block' : 'hit', blocked ? 6 : 14);
  m.events.push(result === 'block' ? 'block' : (atk.kind === 'kick' ? 'kick' : 'punch'));
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function endRound(m, winner, loser, reason) {
  m.phase = 'roundEnd';
  m.phaseT = 0;
  m.winner = winner;
  m.loser = loser;
  winner.wins += 1;
  winner.state = 'win';
  winner.attack = null;
  winner.vx = 0;
  loser.state = reason === 'ko' ? 'down' : 'hit';
  loser.attack = null;
  loser.hp = reason === 'ko' ? 0 : loser.hp;
  m.events.push(reason === 'ko' ? 'ko' : 'timeout');
  m.projectiles = [];
}

function startRound(m, sameRound = false) {
  if (!sameRound) m.round += 1;
  m.phase = 'intro';
  m.phaseT = 0;
  m.introText = `ROUND ${m.round}`;
  m.timer = ROUND_TIME;
  m.projectiles = [];
  m.sparks = [];
  m.freeze = 0;
  const [a, b] = m.fighters;
  a.x = 440; b.x = 840;
  for (const f of m.fighters) {
    f.y = GROUND_Y; f.vy = 0; f.vx = 0;
    f.hp = f.maxHp;
    f.state = 'idle'; f.stateT = 0; f.attack = null;
    f.specialReady = 0; f.blocking = false; f.onGround = true;
  }
  m.fighters[0].dir = 1;
  m.fighters[1].dir = -1;
}

export function updateMatch(m, inputs, dt) {
  m.time += dt;
  // Sparks always animate, even during hit-stop.
  for (const s of m.sparks) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 900 * dt; s.life -= dt;
  }
  m.sparks = m.sparks.filter((s) => s.life > 0);

  if (m.freeze > 0) { m.freeze -= dt; return; }

  if (m.phase === 'intro') {
    m.phaseT += dt;
    if (m.phaseT >= 1.4) { m.phase = 'fight'; m.phaseT = 0; m.events.push('fight'); }
    return;
  }
  if (m.phase === 'roundEnd') {
    m.phaseT += dt;
    for (const f of m.fighters) updateFighter(f, { left: false, right: false, jump: false, block: false, jab: false, kick: false, special: false }, f === m.fighters[0] ? m.fighters[1] : m.fighters[0], dt, m.events);
    if (m.phaseT >= 2.0) {
      if (m.winner.wins >= ROUNDS_TO_WIN) {
        m.phase = 'matchEnd';
        m.phaseT = 0;
      } else {
        startRound(m);
      }
    }
    return;
  }
  if (m.phase === 'matchEnd') {
    m.phaseT += dt;
    return;
  }

  // Fight phase.
  m.timer -= dt;
  m.phaseT += dt;
  const [a, b] = m.fighters;
  const evA = [];
  const evB = [];
  updateFighter(a, inputs[0], b, dt, evA);
  updateFighter(b, inputs[1], a, dt, evB);
  for (const e of [...evA, ...evB]) {
    if (typeof e === 'object' && e.type === 'special') spawnSpecial(m, e.fighter);
    else m.events.push(e);
  }
  resolveMeleeHit(m, a, b);
  resolveMeleeHit(m, b, a);

  // Projectiles travel, and land on the opponent (or fizzle at the wall).
  for (const p of m.projectiles) {
    p.x += p.vx * dt;
    p.life -= dt;
    const target = p.owner === a.id ? b : a;
    const tb = bodyBox(target);
    const hit = p.x > tb.x - p.r && p.x < tb.x + tb.w + p.r &&
      p.y > tb.y - p.r && p.y < tb.y + tb.h + p.r;
    if (hit && target.state !== 'down' && target.state !== 'ko') {
      const blocked = target.blocking && target.dir === (p.vx > 0 ? -1 : 1);
      const move = { damage: p.damage, hitstun: p.hitstun, knockback: p.knockback };
      const result = takeHit(target, move, p.vx > 0 ? 1 : -1, blocked);
      m.freeze = blocked ? 0.04 : p.freeze;
      addSparks(m, p.x, p.y, blocked ? 'block' : 'hit', blocked ? 6 : 12);
      m.events.push(result === 'block' ? 'block' : 'punch');
      p.life = 0;
    }
    if (p.x < 40 || p.x > 1240) p.life = 0;
  }
  m.projectiles = m.projectiles.filter((p) => p.life > 0);

  // The round ends on a knockout, or on time.
  if (a.hp <= 0 || b.hp <= 0) {
    const winner = a.hp > 0 ? a : b;
    const loser = a.hp > 0 ? b : a;
    endRound(m, winner, loser, 'ko');
    return;
  }
  if (m.timer <= 0) {
    m.timer = 0;
    if (a.hp === b.hp) {
      // A drawn round replays with fresh health, same round number.
      m.events.push('draw');
      startRound(m, true);
      return;
    }
    const winner = a.hp > b.hp ? a : b;
    const loser = a.hp > b.hp ? b : a;
    endRound(m, winner, loser, 'timeout');
  }
}

// Drain the event queue (main.js turns these into sounds).
export function drainEvents(m) {
  const out = m.events;
  m.events = [];
  return out;
}
