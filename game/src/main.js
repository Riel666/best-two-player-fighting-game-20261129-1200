// Boot and the game loop: title, fight, pause, match end; a ?scene= query
// poses one fixed frame for screenshots. Keyboard + mouse throughout.
import { CANVAS_H, CANVAS_W, FIGHTERS } from './config.js';
import { createMatch, drainEvents, updateMatch } from './combat.js';
import { attachInput, clickedButton, createInput, endFrame, hoverButton, readPlayer } from './input.js';
import { getButtons, render } from './render.js';
import { ensureAudio, playEvent, toggleMute } from './audio.js';
import { poseScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const scene = params.get('scene');
const posed = scene !== null;

let mode = 'title'; // title | how | fight | paused | matchEnd
let match = null;
let cpu = false;
let hoverId = null;
let time = 0;
let last = performance.now();
let cpuThink = 0;
let cpuPlan = { left: false, right: false, jump: false, block: false, jab: false, kick: false, special: false };

const input = createInput();
attachInput(input, canvas);

// The CPU: walks into range, pokes, sometimes blocks, sometimes jumps.
// Deliberately beatable — it reads the fight, it does not read the future.
function decideCPU(m, dt) {
  cpuThink -= dt;
  if (cpuThink > 0) return cpuPlan;
  cpuThink = 0.14;
  const me = m.fighters[1];
  const foe = m.fighters[0];
  const dist = Math.abs(foe.x - me.x);
  const plan = { left: false, right: false, jump: false, block: false, jab: false, kick: false, special: false };
  if (me.state === 'hit' || me.state === 'attack') { cpuPlan = plan; return plan; }
  const r = Math.random();
  if (foe.state === 'attack' && dist < 180 && r < 0.45) {
    plan.block = true;
  } else if (dist > 110) {
    if (foe.x < me.x) plan.left = true; else plan.right = true;
    if (r < 0.06) plan.jump = true;
  } else if (dist <= 110) {
    if (r < 0.4) plan.jab = true;
    else if (r < 0.62) plan.kick = true;
    else if (r < 0.72 && me.specialReady <= 0) plan.special = true;
    else if (r < 0.8) plan.block = true;
  }
  // Quake Slam travels on the ground: jump it when it is close.
  for (const p of m.projectiles) {
    if (p.kind === 'quake-slam' && Math.abs(p.x - me.x) < 200) plan.jump = true;
    if (p.kind === 'ember-bolt' && Math.abs(p.x - me.x) < 160 && r < 0.5) plan.block = true;
  }
  cpuPlan = plan;
  return plan;
}

function startMatch(vsCpu) {
  cpu = vsCpu;
  match = createMatch(FIGHTERS.kestrel, FIGHTERS.boulder);
  mode = 'fight';
  time = 0;
  ensureAudio();
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;

  const buttons = getButtons(mode === 'fight' ? 'matchEnd' : mode);
  hoverId = hoverButton(input, mode === 'fight' && match && match.phase === 'matchEnd' ? getButtons('matchEnd') : buttons);
  const clicked = clickedButton(input, mode === 'fight' && match && match.phase === 'matchEnd' ? getButtons('matchEnd') : buttons);

  if (input.pressed.has('KeyM')) toggleMute();
  if (input.pressed.has('KeyP') || input.pressed.has('Escape')) {
    if (mode === 'fight') mode = 'paused';
    else if (mode === 'paused') mode = 'fight';
  }
  if (input.pressed.has('KeyR') && (mode === 'fight' || mode === 'paused' || mode === 'matchEnd')) {
    startMatch(cpu);
  }
  if (input.pressed.has('Enter') && mode === 'title') startMatch(false);

  if (mode === 'title' || mode === 'how') {
    if (clicked === 'two') { playEvent('click'); startMatch(false); }
    else if (clicked === 'cpu') { playEvent('click'); startMatch(true); }
    else if (clicked === 'how') { playEvent('click'); mode = 'how'; }
    else if (clicked === 'back') { playEvent('click'); mode = 'title'; }
    render(ctx, match, mode, hoverId, time);
  } else if (mode === 'paused') {
    if (clicked === 'resume') { playEvent('click'); mode = 'fight'; }
    render(ctx, match, mode, hoverId, time);
  } else {
    // Fight (or match end, which still renders the match).
    const p1 = readPlayer(input, 'p1');
    const p2 = cpu ? decideCPU(match, dt) : readPlayer(input, 'p2');
    if (mode === 'fight' && match.phase !== 'matchEnd') {
      updateMatch(match, [p1, p2], dt);
      for (const e of drainEvents(match)) playEvent(e);
    }
    if (match.phase === 'matchEnd') mode = 'matchEnd';
    if (clicked === 'rematch') { playEvent('click'); startMatch(cpu); }
    render(ctx, match, mode, hoverId, time);
  }
  endFrame(input);
  requestAnimationFrame(frame);
}

if (posed) {
  // A screenshot pose: one frozen frame, no loop, no updates.
  const posedState = poseScene(scene);
  mode = posedState.mode;
  match = posedState.match;
  render(ctx, match, mode, null, 0.6);
  document.title = `Ember Clash — ${scene}`;
} else {
  requestAnimationFrame(frame);
}

// Test hook: the headless play-test reads real match state through this.
window.__game = {
  get mode() { return mode; },
  get match() { return match; },
  get cpu() { return cpu; },
  startMatch,
};
