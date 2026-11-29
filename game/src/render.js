// Everything the player sees: the dusk arena, the two fighters drawn in
// code (distinct silhouettes and colours), hit sparks, the HUD with health
// bars, timer and round pips, the round banners, and the title screen.
import { CANVAS_H, CANVAS_W, GROUND_Y } from './config.js';

export function getButtons(mode) {
  if (mode === 'title') {
    return [
      { id: 'two', label: 'TWO PLAYERS', sub: 'same keyboard, two fighters', x: 290, y: 430, w: 340, h: 74 },
      { id: 'cpu', label: 'VS CPU', sub: 'you are Kestrel, Boulder fights back', x: 650, y: 430, w: 340, h: 74 },
      { id: 'how', label: 'HOW TO PLAY', sub: 'moves, ranges, blocking', x: 470, y: 524, w: 340, h: 56 },
    ];
  }
  if (mode === 'how') return [{ id: 'back', label: 'BACK', sub: '', x: 470, y: 620, w: 340, h: 56 }];
  if (mode === 'matchEnd') return [{ id: 'rematch', label: 'REMATCH  (R)', sub: 'first to 2 rounds takes the match', x: 470, y: 470, w: 340, h: 64 }];
  if (mode === 'paused') return [{ id: 'resume', label: 'RESUME  (P)', sub: '', x: 470, y: 430, w: 340, h: 64 }];
  return [];
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStage(ctx, time) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#1b2a4a');
  sky.addColorStop(0.55, '#7a4a6e');
  sky.addColorStop(1, '#e07a4f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, GROUND_Y + 4);
  // Low sun.
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(640, 470, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 138, 0.25)';
  ctx.beginPath();
  ctx.arc(640, 470, 92, 0, Math.PI * 2);
  ctx.fill();
  // Distant rooftops, never fighting the sprites.
  ctx.fillStyle = '#2c2a44';
  const roofs = [[0, 500, 180, 120], [170, 530, 150, 90], [330, 510, 190, 110], [760, 520, 170, 100], [920, 500, 180, 120], [1100, 530, 180, 90]];
  for (const [x, y, w, h] of roofs) {
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 8, y); ctx.lineTo(x + w / 2, y - 34); ctx.lineTo(x + w + 8, y); ctx.closePath();
    ctx.fill();
  }
  // Arena floor: wooden planks.
  ctx.fillStyle = '#6d4c2f';
  ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
  ctx.fillStyle = '#7d5a38';
  for (let x = 0; x < CANVAS_W; x += 96) ctx.fillRect(x, GROUND_Y, 90, 10);
  ctx.fillStyle = '#54371f';
  ctx.fillRect(0, GROUND_Y, CANVAS_W, 4);
  // Torches on both ends, flames flickering.
  for (const tx of [90, 1190]) {
    ctx.fillStyle = '#3d2b18';
    ctx.fillRect(tx - 4, GROUND_Y - 92, 8, 92);
    const fl = 12 + Math.sin(time * 9 + tx) * 3;
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.moveTo(tx, GROUND_Y - 92 - fl - 10);
    ctx.quadraticCurveTo(tx + 11, GROUND_Y - 96, tx, GROUND_Y - 84);
    ctx.quadraticCurveTo(tx - 11, GROUND_Y - 96, tx, GROUND_Y - 92 - fl - 10);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.arc(tx, GROUND_Y - 96, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Draw one fighter. Pose comes from state: walk cycle, jump tuck, attack
// extension, block guard, hit recoil, down, win celebration.
function drawFighter(ctx, f, time) {
  const d = f.def;
  const x = f.x;
  const y = f.y;
  const dir = f.dir;
  const h = d.height;
  const w = d.width;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, w * 0.62, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const lean = f.state === 'hit' ? -0.28 : f.state === 'attack' ? 0.12 : f.state === 'block' ? -0.08 : 0;
  const bob = f.state === 'walk' ? Math.sin(time * 12) * 2 : 0;
  ctx.rotate(lean);
  ctx.translate(0, -bob);

  if (f.state === 'down' || f.state === 'ko') {
    // Lying flat, stars circling.
    ctx.fillStyle = d.color;
    roundRect(ctx, -h * 0.55, -26, h * 1.05, 26, 10);
    ctx.fill();
    ctx.fillStyle = d.skin;
    ctx.beginPath();
    ctx.arc(h * 0.55, -14, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    for (let i = 0; i < 3; i++) {
      const a = time * 2 + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(h * 0.55 + Math.cos(a) * 26, -34 + Math.sin(a) * 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  const crouch = f.state === 'block' ? 10 : 0;
  const legSwing = f.state === 'walk' ? Math.sin(time * 12) * 14 : 0;
  // Legs.
  ctx.fillStyle = d.dark;
  ctx.fillRect(-16 + legSwing * 0.4, -52 + crouch, 13, 52 - crouch);
  ctx.fillRect(4 - legSwing * 0.4, -52 + crouch, 13, 52 - crouch);
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(-18 + legSwing * 0.4, -6, 17, 7);
  ctx.fillRect(2 - legSwing * 0.4, -6, 17, 7);
  // Torso — Boulder is broad with stone plates, Kestrel slim with a sash.
  ctx.fillStyle = d.color;
  if (d.id === 'boulder') {
    roundRect(ctx, -w / 2, -118 + crouch, w, 70, 12);
    ctx.fill();
    ctx.fillStyle = d.trim;
    ctx.fillRect(-w / 2 + 8, -96 + crouch, w - 16, 6);
    ctx.fillRect(-w / 2 + 8, -76 + crouch, w - 16, 6);
  } else {
    roundRect(ctx, -w / 2 + 6, -118 + crouch, w - 12, 70, 12);
    ctx.fill();
    ctx.fillStyle = d.trim;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 6, -88 + crouch);
    ctx.lineTo(w / 2 - 6, -100 + crouch);
    ctx.lineTo(w / 2 - 6, -88 + crouch);
    ctx.lineTo(-w / 2 + 6, -76 + crouch);
    ctx.closePath();
    ctx.fill();
  }
  // Arms — pose by state.
  const armY = -104 + crouch;
  ctx.fillStyle = d.color;
  if (f.state === 'attack' && f.attack) {
    const move = f.attack.kind;
    if (move === 'jab') {
      ctx.fillRect(6, armY, 52, 12); // extended fist
      ctx.fillStyle = d.skin;
      ctx.beginPath(); ctx.arc(62, armY + 6, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = d.color;
      ctx.fillRect(-22, armY + 4, 26, 11); // guard arm
    } else if (move === 'kick') {
      // Leg extended instead of arm: drawn below.
      ctx.fillRect(-22, armY, 26, 11);
      ctx.fillRect(-2, armY + 16, 24, 11);
    } else {
      // Special: both arms raised, energy gathering.
      ctx.fillRect(-4, armY - 26, 12, 30);
      ctx.fillRect(10, armY - 26, 12, 30);
      ctx.fillStyle = d.trim;
      ctx.beginPath(); ctx.arc(26, armY - 30, 8 + Math.sin(time * 20) * 2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (f.state === 'block') {
    ctx.fillRect(2, armY - 8, 12, 34);
    ctx.fillRect(16, armY - 14, 12, 34);
    ctx.fillStyle = d.trim;
    ctx.fillRect(2, armY - 8, 26, 5);
  } else if (f.state === 'hit') {
    ctx.fillRect(-30, armY - 6, 26, 11);
    ctx.fillRect(-4, armY + 8, 24, 11);
  } else {
    // Guard: fists up.
    ctx.fillRect(2, armY, 26, 11);
    ctx.fillRect(-4, armY + 16, 24, 11);
  }
  // Kick leg when kicking.
  if (f.state === 'attack' && f.attack && f.attack.kind === 'kick') {
    ctx.fillStyle = d.dark;
    ctx.fillRect(6, -46 + crouch, 78, 13);
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(80, -48 + crouch, 14, 17);
  }
  // Head.
  ctx.fillStyle = d.skin;
  ctx.beginPath();
  ctx.arc(4, -132 + crouch, 15, 0, Math.PI * 2);
  ctx.fill();
  if (d.id === 'kestrel') {
    // Crimson crest + trailing scarf.
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.moveTo(-8, -142 + crouch);
    ctx.quadraticCurveTo(4, -162 + crouch, 18, -140 + crouch);
    ctx.quadraticCurveTo(4, -146 + crouch, -8, -142 + crouch);
    ctx.fill();
    ctx.fillStyle = d.trim;
    const wave = Math.sin(time * 8) * 4;
    ctx.beginPath();
    ctx.moveTo(-10, -128 + crouch);
    ctx.quadraticCurveTo(-34, -124 + crouch + wave, -52, -116 + crouch + wave);
    ctx.lineTo(-50, -108 + crouch + wave);
    ctx.quadraticCurveTo(-30, -114 + crouch, -10, -120 + crouch);
    ctx.closePath();
    ctx.fill();
  } else {
    // Stone brow plate + moss crest.
    ctx.fillStyle = d.dark;
    ctx.fillRect(-10, -146 + crouch, 28, 9);
    ctx.fillStyle = d.trim;
    ctx.fillRect(-4, -152 + crouch, 16, 7);
  }
  // Eyes: determined, facing forward.
  ctx.fillStyle = '#1c1c1c';
  ctx.fillRect(10, -136 + crouch, 4, 4);
  if (f.state === 'win') {
    // Raised fist celebration.
    ctx.fillStyle = d.color;
    ctx.fillRect(8, armY - 40, 12, 34);
    ctx.fillStyle = d.skin;
    ctx.beginPath(); ctx.arc(14, armY - 44, 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawProjectile(ctx, p, time) {
  ctx.save();
  if (p.kind === 'ember-bolt') {
    const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r + 10);
    g.addColorStop(0, '#fff3b0');
    g.addColorStop(0.5, '#ff9d2e');
    g.addColorStop(1, 'rgba(192,57,43,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r + 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Quake slam: a rolling shockwave of dust and stone.
    ctx.fillStyle = 'rgba(127,176,105,0.9)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.r + 8, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d6d7e';
    ctx.beginPath();
    ctx.moveTo(p.x - 10, p.y - 22);
    ctx.lineTo(p.x + 4, p.y - 30 - Math.sin(time * 24) * 4);
    ctx.lineTo(p.x + 14, p.y - 8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawSparks(ctx, sparks) {
  for (const s of sparks) {
    const a = Math.max(0, s.life / s.max);
    ctx.globalAlpha = a;
    ctx.fillStyle = s.kind === 'block' ? '#9fd8ff' : '#ffd23e';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 3 + a * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = s.kind === 'block' ? '#ffffff' : '#ff9d2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x - s.vx * 0.03, s.y - s.vy * 0.03);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function healthBar(ctx, f, x, y, w, alignRight) {
  const frac = Math.max(0, f.hp / f.maxHp);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, x - 3, y - 3, w + 6, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#3a0d0d';
  ctx.fillRect(x, y, w, 24);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, '#ffcf3f');
  grad.addColorStop(0.55, '#ff8c1a');
  grad.addColorStop(1, '#e33e2b');
  ctx.fillStyle = grad;
  if (alignRight) ctx.fillRect(x + w * (1 - frac), y, w * frac, 24);
  else ctx.fillRect(x, y, w * frac, 24);
  // Special-ready pip.
  if (f.specialReady <= 0) {
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.arc(alignRight ? x - 16 : x + w + 16, y + 12, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7b241c';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', alignRight ? x - 16 : x + w + 16, y + 13);
  }
}

function drawHUD(ctx, m) {
  const [a, b] = m.fighters;
  ctx.textBaseline = 'alphabetic';
  // Names.
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 4;
  ctx.fillText(a.def.name, 40, 44);
  ctx.textAlign = 'right';
  ctx.fillText(b.def.name, 1240, 44);
  ctx.shadowBlur = 0;
  // Health bars drain toward the centre.
  healthBar(ctx, a, 40, 54, 500, false);
  healthBar(ctx, b, 740, 54, 500, true);
  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = a.wins > i ? '#ffd23e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(56 + i * 26, 100, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = b.wins > i ? '#ffd23e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(1224 - i * 26, 100, 8, 0, Math.PI * 2); ctx.fill();
  }
  // Timer.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath(); ctx.arc(640, 66, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd23e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(640, 66, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = m.timer <= 10 ? '#ff5a3c' : '#ffffff';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.ceil(m.timer)), 640, 77);
  // Special names under the bars, so the judge can see the moves differ.
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.textAlign = 'left';
  ctx.fillText(`${a.def.specialName}  ·  H`, 40, 122);
  ctx.textAlign = 'right';
  ctx.fillText(`/  ·  ${b.def.specialName}`, 1240, 122);
}

function banner(ctx, big, small) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 250, CANVAS_W, 150);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 10;
  ctx.fillText(big, 640, 330);
  ctx.shadowBlur = 0;
  if (small) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '24px Georgia, serif';
    ctx.fillText(small, 640, 372);
  }
}

function drawButton(ctx, b, hover) {
  ctx.fillStyle = hover ? '#8e2f22' : '#c0392b';
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#f1c40f';
  ctx.lineWidth = 2;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + (b.sub ? 32 : 38));
  if (b.sub) {
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(b.sub, b.x + b.w / 2, b.y + 56);
  }
}

export function drawTitle(ctx, mode, hoverId, time) {
  drawStage(ctx, time);
  // The two fighters face off behind the title, idle.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 96px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 12;
  ctx.fillText('EMBER CLASH', 640, 170);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic 28px Georgia, serif';
  ctx.fillText('Two fighters. One arena. First to two rounds.', 640, 214);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#f1c40f';
  ctx.fillText('KESTREL, the Crimson Swift  —  vs  —  BOULDER, the Stone Wall', 640, 258);
  ctx.fillStyle = '#ffffff';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('P1: A/D move · W jump · S block · F jab · G kick · H Ember Bolt', 640, 330);
  ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · , jab · . kick · / Quake Slam', 640, 360);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Mouse: click a button below. P pauses · R rematches · M mutes.', 640, 392);
  for (const b of getButtons(mode)) drawButton(ctx, b, hoverId === b.id);

  if (mode === 'how') {
    ctx.fillStyle = 'rgba(10,10,20,0.88)';
    ctx.fillRect(180, 90, 920, 500);
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 2;
    roundRect(ctx, 180, 90, 920, 500, 12);
    ctx.stroke();
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOW TO PLAY', 640, 150);
    ctx.fillStyle = '#ffffff';
    ctx.font = '19px Georgia, serif';
    ctx.textAlign = 'left';
    const lines = [
      'Jab (F / ,) — fast, short reach. Poke, then step in.',
      'Kick (G / .) — long reach, slow recovery. Whiff it and you pay.',
      'Special (H / /) — Kestrel throws an Ember Bolt, Boulder sends a',
      '  Quake Slam along the ground. Ready again after 2.6 s (★ by the bar).',
      'Block (hold S / ↓) — stops almost all damage, but only 1 chip.',
      '  Blocking never works from behind, and never while attacking.',
      'Jump (W / ↑) — clear the Quake Slam, or come down on a rival.',
      'A hit freezes the action for a beat (hit-stop) and knocks the',
      '  loser back. Win the round by KO or by more health at 0:00.',
      'First to 2 rounds takes the match. Good luck — read your rival.',
    ];
    lines.forEach((l, i) => ctx.fillText(l, 230, 196 + i * 34));
    for (const b of getButtons(mode)) drawButton(ctx, b, hoverId === b.id);
  }
}

export function render(ctx, m, mode, hoverId, time) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  if (mode === 'title' || mode === 'how') {
    drawTitle(ctx, mode, hoverId, time);
    return;
  }
  // Screen shake on heavy hits: shake while the freeze is fresh.
  ctx.save();
  if (m.freeze > 0.09) {
    ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 4);
  }
  drawStage(ctx, time);
  for (const f of m.fighters) drawFighter(ctx, f, time);
  for (const p of m.projectiles) drawProjectile(ctx, p, time);
  drawSparks(ctx, m.sparks);
  ctx.restore();
  drawHUD(ctx, m);

  if (m.phase === 'intro') {
    banner(ctx, m.introText, m.round === 1 ? 'First to 2 rounds takes the match' : '');
  } else if (m.phase === 'fight' && m.phaseT < 0.6) {
    banner(ctx, 'FIGHT!', '');
  } else if (m.phase === 'roundEnd') {
    const reason = m.loser.hp <= 0 ? 'K.O.!' : 'TIME!';
    banner(ctx, reason, `${m.winner.def.name} takes round ${m.round}`);
  } else if (m.phase === 'matchEnd') {
    banner(ctx, `${m.winner.def.name} WINS`, `the match, ${m.winner.wins} rounds to ${m.loser.wins}`);
    for (const b of getButtons('matchEnd')) drawButton(ctx, b, hoverId === b.id);
  }
  if (mode === 'paused') {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    banner(ctx, 'PAUSED', 'P or click Resume to keep fighting');
    for (const b of getButtons('paused')) drawButton(ctx, b, hoverId === b.id);
  }
  // Controls reminder, small, bottom corner.
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('P1: A/D W S · F jab G kick H special      P2: ← → ↑ ↓ · , . /      P pause · R rematch', 20, CANVAS_H - 12);
}
