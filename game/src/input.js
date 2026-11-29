// Keyboard + mouse into one small state: held keys per player, edge-triggered
// attacks, and clicks on the title / end-screen buttons.
import { KEYS } from './config.js';

export function createInput() {
  return {
    keys: new Set(),
    pressed: new Set(), // edge-triggered, consumed once per frame
    mouse: { x: 0, y: 0, clicked: false, hover: null },
  };
}

export function attachInput(input, canvas) {
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Slash', 'Comma', 'Period'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) input.pressed.add(e.code);
    input.keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => input.keys.delete(e.code));
  window.addEventListener('blur', () => { input.keys.clear(); input.pressed.clear(); });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    input.mouse.clicked = true;
  });
}

// Per-player input for one frame: held movement, edge-triggered attacks.
export function readPlayer(input, which) {
  const k = KEYS[which];
  const held = (code) => input.keys.has(code);
  const hit = (code) => input.pressed.has(code);
  return {
    left: held(k.left),
    right: held(k.right),
    jump: hit(k.jump),
    block: held(k.block),
    jab: hit(k.jab),
    kick: hit(k.kick),
    special: hit(k.special),
  };
}

// Buttons the mouse is over right now, for hover highlight.
export function hoverButton(input, buttons) {
  for (const b of buttons) {
    if (input.mouse.x >= b.x && input.mouse.x <= b.x + b.w &&
        input.mouse.y >= b.y && input.mouse.y <= b.y + b.h) return b.id;
  }
  return null;
}

export function clickedButton(input, buttons) {
  if (!input.mouse.clicked) return null;
  input.mouse.clicked = false;
  return hoverButton(input, buttons);
}

export function endFrame(input) {
  input.pressed.clear();
}
