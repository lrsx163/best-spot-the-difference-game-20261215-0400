// Scene painter: every object is drawn as bold, outlined shapes on canvas — no
// external assets. Variant 0/1/2 changes stripes, dots or a badge so "pattern"
// differences are visible at a glance.

import { PANEL_HEIGHT, PANEL_WIDTH } from "./sceneObjects.js";

const INK = "rgba(24,28,48,0.85)";

export function paintScene(ctx, theme, objects, seed) {
  paintBackdrop(ctx, theme, seed);
  for (const object of objects) paintObject(ctx, object);
}

function seededStream(seed) {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function paintBackdrop(ctx, theme, seed) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_HEIGHT);
  sky.addColorStop(0, theme.skyTop);
  sky.addColorStop(0.62, theme.skyBottom);
  sky.addColorStop(0.63, theme.ground);
  sky.addColorStop(1, theme.groundDark);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
  paintSunOrMoon(ctx, theme, seed);
  paintClouds(ctx, theme, seed);
  paintHillLayer(ctx, theme.hill, seed, 296, 34, 0.38);
  paintHillLayer(ctx, theme.hill, seed + 41, 330, 26, 0.62);
  paintSparkles(ctx, seed);
  paintGroundTexture(ctx, theme, seed);
  paintFestoonLights(ctx, theme, seed);
}

function paintSunOrMoon(ctx, theme, seed) {
  const night = theme.id === "observatory" || theme.id === "harbor";
  const x = 84 + (seed % 5) * 118;
  const y = 74;
  const glow = ctx.createRadialGradient(x, y, 8, x, y, 96);
  glow.addColorStop(0, night ? "rgba(255,233,168,0.55)" : "rgba(255,210,63,0.6)");
  glow.addColorStop(1, "rgba(255,210,63,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = night ? "#ffe9a8" : "#ffd23f";
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  if (night) {
    ctx.fillStyle = theme.skyTop;
    ctx.beginPath();
    ctx.arc(x + 15, y - 9, 28, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintClouds(ctx, theme, seed) {
  const random = seededStream(seed + 7);
  ctx.fillStyle = theme.id === "observatory" ? "rgba(120,140,210,0.35)" : "rgba(255,255,255,0.72)";
  for (let i = 0; i < 5; i++) {
    const x = 60 + random() * (PANEL_WIDTH - 120);
    const y = 42 + random() * 120;
    const s = 26 + random() * 22;
    ctx.beginPath();
    ctx.ellipse(x, y, s * 1.5, s * 0.52, 0, 0, Math.PI * 2);
    ctx.ellipse(x - s * 0.7, y + s * 0.14, s * 0.85, s * 0.4, 0, 0, Math.PI * 2);
    ctx.ellipse(x + s * 0.72, y + s * 0.12, s * 0.9, s * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintHillLayer(ctx, color, seed, baseY, amp, alpha) {
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(0, baseY + 40);
  for (let x = 0; x <= PANEL_WIDTH; x += 32) {
    ctx.lineTo(x, baseY - Math.sin((x + (seed % 97)) / 86) * amp - Math.cos(x / 150) * 10);
  }
  ctx.lineTo(PANEL_WIDTH, baseY + 52);
  ctx.lineTo(0, baseY + 52);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}

function paintSparkles(ctx, seed) {
  const random = seededStream(seed);
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  for (let i = 0; i < 46; i++) {
    const x = random() * PANEL_WIDTH;
    const y = random() * 300;
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintGroundTexture(ctx, theme, seed) {
  const random = seededStream(seed + 13);
  // winding light path across the ground so the lower scene reads as a place
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.ellipse(PANEL_WIDTH / 2, 482, 312, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(PANEL_WIDTH / 2 - 90, 392, 250, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  // waves, grass tufts, floorboards or snow drifts, drawn as bold arcs
  ctx.strokeStyle = "rgba(255,255,255,0.4)";
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = 26 + random() * (PANEL_WIDTH - 52);
    const y = 348 + random() * 152;
    const w = 15 + random() * 20;
    ctx.beginPath();
    ctx.arc(x, y, w, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  // scattered ground flowers / pebbles in the theme accent
  ctx.fillStyle = theme.accent;
  for (let i = 0; i < 18; i++) {
    const x = 22 + random() * (PANEL_WIDTH - 44);
    const y = 356 + random() * 146;
    ctx.beginPath();
    ctx.arc(x, y, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintFestoonLights(ctx, theme, seed) {
  // Two swags of bunting + glowing bulbs across the top: instant festival depth.
  const bulbColors = ["#e5484d", "#ffd23f", "#3fd68f", "#2ea8c9", "#ef7aa5", "#f2a65a"];
  for (const [x0, x1, sag] of [[-10, 330, 54], [310, 650, 54]]) {
    ctx.strokeStyle = "rgba(24,28,48,0.65)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0, 6);
    ctx.quadraticCurveTo((x0 + x1) / 2, sag + 34, x1, 6);
    ctx.stroke();
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
      const y = (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * (sag + 34) + t * t * 6;
      const color = bulbColors[(i + (seed % 3)) % bulbColors.length];
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - 11, y + 2);
      ctx.lineTo(x + 11, y + 2);
      ctx.lineTo(x, y + 26);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = "rgba(255,246,200,0.95)";
      ctx.beginPath();
      ctx.arc(x, y + 30, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = theme.accent;
  ctx.globalAlpha = 0.9;
  ctx.fillRect(0, 0, PANEL_WIDTH, 5);
  ctx.globalAlpha = 1;
}

function outline(ctx, width = 3.5) {
  ctx.lineWidth = width;
  ctx.strokeStyle = INK;
  ctx.lineJoin = "round";
  ctx.stroke();
}

function patternBadge(ctx, object) {
  const { x, y, s, variant } = object;
  ctx.save();
  if (variant === 0) {
    // star badge
    ctx.fillStyle = "#ffd23f";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.09 : s * 0.2;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const px = x + Math.cos(a) * r;
      const py = y + s * 0.36 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
  } else if (variant === 1) {
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    for (const dx of [-0.36, 0, 0.36]) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y + s * 0.36, s * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  } else {
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - s * 0.48, y + s * 0.44);
    ctx.lineTo(x + s * 0.48, y + s * 0.44);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.48, y + s * 0.52);
    ctx.lineTo(x + s * 0.48, y + s * 0.52);
    ctx.stroke();
  }
  ctx.restore();
}

export function paintObject(ctx, object) {
  const { kind, x, y, s, color, flip } = object;
  // Bold ground shadow so objects sit in the scene — and so a stolen
  // shadow (the shadowless twin-trick) is impossible to miss.
  if (object.shadow !== false) {
    ctx.fillStyle = "rgba(10,16,32,0.42)";
    ctx.beginPath();
    ctx.ellipse(x + s * 0.14, y + s * 0.86, s * 0.8, s * 0.19, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(object.rot || 0);
  ctx.scale(flip, 1);
  ctx.translate(-x, -y);
  const painter = PAINTERS[kind] || PAINTERS.crate;
  painter(ctx, x, y, s, color, object);
  if (object.striped) paintStripes(ctx, x, y, s);
  ctx.restore();
  patternBadge(ctx, object);
}

// Zebra stripes painted across the whole object (the striped twin-trick).
function paintStripes(ctx, x, y, s) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, s * 0.78, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = "rgba(18,20,38,0.88)";
  ctx.lineWidth = s * 0.22;
  ctx.lineCap = "round";
  for (const offset of [-0.62, -0.05, 0.52]) {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.85, y + offset * s + s * 0.3);
    ctx.lineTo(x + s * 0.85, y + offset * s - s * 0.3);
    ctx.stroke();
  }
  ctx.restore();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.fill();
  outline(ctx);
}
function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx);
}
function triangle(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
  outline(ctx);
}

const PAINTERS = {
  house(ctx, x, y, s, color) {
    rect(ctx, x - s * 0.62, y - s * 0.1, s * 1.24, s * 0.9, "#fdf6e3");
    triangle(ctx, x - s * 0.78, y - s * 0.08, x + s * 0.78, y - s * 0.08, x, y - s * 0.85, color);
    rect(ctx, x - s * 0.16, y + s * 0.3, s * 0.32, s * 0.5, color);
    circle(ctx, x + s * 0.36, y + s * 0.28, s * 0.15, "#ffe9a8");
    circle(ctx, x - s * 0.38, y + s * 0.28, s * 0.15, "#ffe9a8");
  },
  lighthouse(ctx, x, y, s, color) {
    triangle(ctx, x - s * 0.4, y + s * 0.85, x + s * 0.4, y + s * 0.85, x + s * 0.22, y - s * 0.55, "#fdf6e3");
    rect(ctx, x - s * 0.3, y + s * 0.05, s * 0.6, s * 0.26, color);
    rect(ctx, x - s * 0.34, y - s * 0.85, s * 0.68, s * 0.34, color);
    circle(ctx, x, y - s * 0.68, s * 0.16, "#fff3b0");
    ctx.fillStyle = "rgba(255,243,176,0.35)";
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.68);
    ctx.lineTo(x + s * 1.5, y - s * 1.0);
    ctx.lineTo(x + s * 1.5, y - s * 0.3);
    ctx.closePath();
    ctx.fill();
  },
  boat(ctx, x, y, s, color) {
    triangle(ctx, x, y - s * 0.95, x, y + s * 0.15, x + s * 0.62, y + s * 0.15, "#fdf6e3");
    triangle(ctx, x - s * 0.08, y - s * 0.8, x - s * 0.08, y + s * 0.15, x - s * 0.55, y + s * 0.15, color);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.98); ctx.lineTo(x, y + s * 0.3); ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.85, y + s * 0.28);
    ctx.lineTo(x + s * 0.85, y + s * 0.28);
    ctx.lineTo(x + s * 0.55, y + s * 0.78);
    ctx.lineTo(x - s * 0.55, y + s * 0.78);
    ctx.closePath(); ctx.fill(); outline(ctx);
  },
  lantern(ctx, x, y, s, color) {
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y - s * 1.15); ctx.lineTo(x, y - s * 0.55); ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, s * 0.58, s * 0.72, 0, 0, Math.PI * 2);
    ctx.fill(); outline(ctx);
    ctx.strokeStyle = "rgba(24,28,48,0.5)"; ctx.lineWidth = 2.5;
    for (const dx of [-0.32, 0, 0.32]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y, s * 0.2, s * 0.7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    rect(ctx, x - s * 0.3, y - s * 0.88, s * 0.6, s * 0.18, "#8a5a2b");
    rect(ctx, x - s * 0.3, y + s * 0.7, s * 0.6, s * 0.18, "#8a5a2b");
    circle(ctx, x, y, s * 0.2, "rgba(255,246,200,0.95)");
  },
  cat(ctx, x, y, s, color) {
    circle(ctx, x, y + s * 0.3, s * 0.52, color);
    circle(ctx, x, y - s * 0.32, s * 0.42, color);
    triangle(ctx, x - s * 0.4, y - s * 0.55, x - s * 0.12, y - s * 0.62, x - s * 0.34, y - s * 0.95, color);
    triangle(ctx, x + s * 0.4, y - s * 0.55, x + s * 0.12, y - s * 0.62, x + s * 0.34, y - s * 0.95, color);
    circle(ctx, x - s * 0.16, y - s * 0.36, s * 0.07, "#182030");
    circle(ctx, x + s * 0.16, y - s * 0.36, s * 0.07, "#182030");
    ctx.strokeStyle = color; ctx.lineWidth = s * 0.18; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x + s * 0.45, y + s * 0.6); ctx.quadraticCurveTo(x + s * 0.95, y + s * 0.5, x + s * 0.85, y - s * 0.1); ctx.stroke();
  },
  dog(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.25, s * 0.68, s * 0.42, 0, 0, Math.PI * 2); ctx.fill(); outline(ctx);
    circle(ctx, x + s * 0.62, y - s * 0.18, s * 0.38, color);
    ctx.fillStyle = "#8a5a2b";
    ctx.beginPath(); ctx.ellipse(x + s * 0.45, y - s * 0.34, s * 0.16, s * 0.3, 0.4, 0, Math.PI * 2); ctx.fill(); outline(ctx);
    circle(ctx, x + s * 0.72, y - s * 0.24, s * 0.07, "#182030");
    circle(ctx, x + s * 0.98, y - s * 0.08, s * 0.1, "#182030");
    rect(ctx, x - s * 0.5, y + s * 0.55, s * 0.18, s * 0.34, color);
    rect(ctx, x + s * 0.32, y + s * 0.55, s * 0.18, s * 0.34, color);
    ctx.strokeStyle = color; ctx.lineWidth = s * 0.14; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - s * 0.65, y + s * 0.05); ctx.quadraticCurveTo(x - s * 1.0, y - s * 0.3, x - s * 0.9, y - s * 0.55); ctx.stroke();
  },
  bird(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.62, s * 0.46, -0.3, 0, Math.PI * 2); ctx.fill(); outline(ctx);
    circle(ctx, x + s * 0.5, y - s * 0.34, s * 0.3, color);
    triangle(ctx, x + s * 0.78, y - s * 0.4, x + s * 1.12, y - s * 0.26, x + s * 0.76, y - s * 0.14, "#f2a65a");
    circle(ctx, x + s * 0.56, y - s * 0.4, s * 0.07, "#182030");
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath(); ctx.ellipse(x - s * 0.05, y - s * 0.02, s * 0.36, s * 0.2, -0.5, 0, Math.PI * 2); ctx.fill(); outline(ctx, 2.5);
    triangle(ctx, x - s * 0.55, y + s * 0.05, x - s * 1.0, y - s * 0.2, x - s * 0.95, y + s * 0.3, color);
  },
  seagull(ctx, x, y, s, color) {
    PAINTERS.bird(ctx, x, y, s, "#fdf6e3");
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x - s * 0.05, y - s * 0.02, s * 0.36, s * 0.2, -0.5, 0, Math.PI * 2); ctx.fill(); outline(ctx, 2.5);
  },
  barrel(ctx, x, y, s, color) {
    ctx.fillStyle = "#a9743f";
    ctx.beginPath();
    ctx.moveTo(x - s * 0.5, y - s * 0.65);
    ctx.quadraticCurveTo(x - s * 0.68, y, x - s * 0.5, y + s * 0.7);
    ctx.lineTo(x + s * 0.5, y + s * 0.7);
    ctx.quadraticCurveTo(x + s * 0.68, y, x + s * 0.5, y - s * 0.65);
    ctx.closePath(); ctx.fill(); outline(ctx);
    rect(ctx, x - s * 0.58, y - s * 0.42, s * 1.16, s * 0.18, color);
    rect(ctx, x - s * 0.6, y + s * 0.3, s * 1.2, s * 0.18, color);
  },
  crate(ctx, x, y, s, color) {
    rect(ctx, x - s * 0.62, y - s * 0.5, s * 1.24, s * 1.15, "#c98d54");
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.62, y - s * 0.5); ctx.lineTo(x + s * 0.62, y + s * 0.65);
    ctx.moveTo(x + s * 0.62, y - s * 0.5); ctx.lineTo(x - s * 0.62, y + s * 0.65);
    ctx.stroke();
    circle(ctx, x, y + s * 0.08, s * 0.2, color);
  },
  flag(ctx, x, y, s, color) {
    ctx.strokeStyle = "#6b4a2a"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - s * 0.4, y + s * 0.85); ctx.lineTo(x - s * 0.4, y - s * 0.9); ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.4, y - s * 0.9);
    ctx.quadraticCurveTo(x + s * 0.3, y - s * 0.72, x + s * 0.85, y - s * 0.55);
    ctx.quadraticCurveTo(x + s * 0.3, y - s * 0.38, x - s * 0.4, y - s * 0.22);
    ctx.closePath(); ctx.fill(); outline(ctx);
    circle(ctx, x + s * 0.12, y - s * 0.56, s * 0.14, "#fdf6e3");
  },
  stall(ctx, x, y, s, color) {
    rect(ctx, x - s * 0.7, y + s * 0.05, s * 1.4, s * 0.75, "#a9743f");
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? "#fdf6e3" : color;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.85 + i * s * 0.43, y - s * 0.25);
      ctx.lineTo(x - s * 0.64 + i * s * 0.43, y - s * 0.78);
      ctx.lineTo(x - s * 0.21 + i * s * 0.43, y - s * 0.78);
      ctx.lineTo(x - s * 0.42 + i * s * 0.43, y - s * 0.25);
      ctx.closePath(); ctx.fill(); outline(ctx, 2.5);
    }
    circle(ctx, x - s * 0.4, y - s * 0.02, s * 0.17, "#e5484d");
    circle(ctx, x, y - s * 0.06, s * 0.17, "#ffd23f");
    circle(ctx, x + s * 0.4, y - s * 0.02, s * 0.17, "#3fd68f");
  },
  tree(ctx, x, y, s, color) {
    rect(ctx, x - s * 0.13, y + s * 0.25, s * 0.26, s * 0.62, "#7a4d26");
    circle(ctx, x, y - s * 0.32, s * 0.62, color === "#f4f1de" ? "#5da85f" : color);
    circle(ctx, x - s * 0.45, y - s * 0.02, s * 0.42, color === "#f4f1de" ? "#4c9450" : color);
    circle(ctx, x + s * 0.45, y - s * 0.02, s * 0.42, color === "#f4f1de" ? "#6cb86e" : color);
    circle(ctx, x - s * 0.25, y - s * 0.4, s * 0.1, "#e5484d");
    circle(ctx, x + s * 0.3, y - s * 0.18, s * 0.1, "#e5484d");
    circle(ctx, x + s * 0.05, y - s * 0.62, s * 0.1, "#ffd23f");
  },
  pine(ctx, x, y, s, color) {
    rect(ctx, x - s * 0.11, y + s * 0.55, s * 0.22, s * 0.35, "#6b4a2a");
    const green = color === "#f4f1de" ? "#2f7d5b" : color;
    triangle(ctx, x - s * 0.62, y + s * 0.62, x + s * 0.62, y + s * 0.62, x, y - s * 0.05, green);
    triangle(ctx, x - s * 0.5, y + s * 0.18, x + s * 0.5, y + s * 0.18, x, y - s * 0.48, green);
    triangle(ctx, x - s * 0.36, y - s * 0.22, x + s * 0.36, y - s * 0.22, x, y - s * 0.92, green);
    circle(ctx, x, y - s * 0.92, s * 0.11, "#ffd23f");
  },
  umbrella(ctx, x, y, s, color) {
    ctx.strokeStyle = "#6b4a2a"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.2); ctx.lineTo(x, y + s * 0.8); ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y - s * 0.15, s * 0.85, Math.PI, 0); ctx.closePath(); ctx.fill(); outline(ctx);
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath(); ctx.moveTo(x, y - s * 1.0); ctx.lineTo(x - s * 0.3, y - s * 0.15); ctx.lineTo(x + s * 0.3, y - s * 0.15); ctx.closePath(); ctx.fill();
  },
  flowerpot(ctx, x, y, s, color) {
    ctx.fillStyle = "#c96f4a";
    ctx.beginPath();
    ctx.moveTo(x - s * 0.5, y + s * 0.05); ctx.lineTo(x + s * 0.5, y + s * 0.05);
    ctx.lineTo(x + s * 0.36, y + s * 0.75); ctx.lineTo(x - s * 0.36, y + s * 0.75);
    ctx.closePath(); ctx.fill(); outline(ctx);
    ctx.strokeStyle = "#3e8e4f"; ctx.lineWidth = 4;
    for (const dx of [-0.3, 0, 0.3]) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + dx * s, y - s * 0.4, x + dx * s * 1.2, y - s * 0.62); ctx.stroke();
      circle(ctx, x + dx * s * 1.2, y - s * 0.7, s * 0.2, color);
      circle(ctx, x + dx * s * 1.2, y - s * 0.7, s * 0.08, "#ffd23f");
    }
  },
  window(ctx, x, y, s, color) {
    rect(ctx, x - s * 0.6, y - s * 0.75, s * 1.2, s * 1.5, "#fdf6e3");
    rect(ctx, x - s * 0.46, y - s * 0.6, s * 0.92, s * 1.2, "#a8d8ea");
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.6); ctx.lineTo(x, y + s * 0.6);
    ctx.moveTo(x - s * 0.46, y); ctx.lineTo(x + s * 0.46, y);
    ctx.stroke();
    triangle(ctx, x - s * 0.6, y - s * 0.75, x - s * 0.18, y - s * 0.75, x - s * 0.6, y + s * 0.1, color);
    triangle(ctx, x + s * 0.6, y - s * 0.75, x + s * 0.18, y - s * 0.75, x + s * 0.6, y + s * 0.1, color);
    circle(ctx, x + s * 0.24, y - s * 0.34, s * 0.13, "#ffd23f");
  },
  shelf(ctx, x, y, s, color) {
    rect(ctx, x - s * 0.75, y - s * 0.62, s * 1.5, s * 0.14, "#8a5a2b");
    rect(ctx, x - s * 0.75, y + s * 0.28, s * 1.5, s * 0.14, "#8a5a2b");
    const jars = [color, "#3fd68f", "#ffd23f", "#ef7aa5"];
    jars.forEach((jar, i) => {
      rect(ctx, x - s * 0.62 + i * s * 0.36, y - s * 1.05, s * 0.27, s * 0.43, jar);
      rect(ctx, x - s * 0.62 + i * s * 0.36, y - s * 0.15, s * 0.27, s * 0.43, jars[(i + 2) % 4]);
    });
  },
  teapot(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.15, s * 0.62, s * 0.48, 0, 0, Math.PI * 2); ctx.fill(); outline(ctx);
    triangle(ctx, x + s * 0.5, y - s * 0.05, x + s * 0.98, y - s * 0.42, x + s * 0.62, y + s * 0.3, color);
    ctx.strokeStyle = color; ctx.lineWidth = s * 0.15;
    ctx.beginPath(); ctx.arc(x - s * 0.62, y + s * 0.1, s * 0.3, Math.PI * 0.6, Math.PI * 1.7); ctx.stroke();
    circle(ctx, x, y - s * 0.38, s * 0.14, "#8a5a2b");
    circle(ctx, x - s * 0.18, y + s * 0.12, s * 0.1, "rgba(255,255,255,0.85)");
    circle(ctx, x + s * 0.2, y + s * 0.3, s * 0.1, "rgba(255,255,255,0.85)");
  },
  chair(ctx, x, y, s, color) {
    rect(ctx, x - s * 0.5, y - s * 0.8, s * 0.16, s * 1.1, "#8a5a2b");
    rect(ctx, x - s * 0.5, y - s * 0.72, s * 0.95, s * 0.18, color);
    rect(ctx, x - s * 0.5, y - s * 0.3, s * 0.95, s * 0.18, color);
    rect(ctx, x - s * 0.55, y + s * 0.18, s * 1.1, s * 0.18, "#a9743f");
    rect(ctx, x - s * 0.48, y + s * 0.36, s * 0.15, s * 0.5, "#8a5a2b");
    rect(ctx, x + s * 0.36, y + s * 0.36, s * 0.15, s * 0.5, "#8a5a2b");
  },
  plant(ctx, x, y, s, color) {
    PAINTERS.flowerpot(ctx, x, y, s, color);
  },
  clock(ctx, x, y, s, color) {
    circle(ctx, x, y, s * 0.72, "#fdf6e3");
    circle(ctx, x, y, s * 0.72, "rgba(0,0,0,0)");
    ctx.strokeStyle = color; ctx.lineWidth = s * 0.14;
    ctx.beginPath(); ctx.arc(x, y, s * 0.66, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s * 0.45); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s * 0.36, y + s * 0.18); ctx.stroke();
    circle(ctx, x, y, s * 0.09, color);
  },
  mug(ctx, x, y, s, color) {
    rect(ctx, x - s * 0.45, y - s * 0.5, s * 0.9, s * 1.05, color);
    ctx.strokeStyle = color; ctx.lineWidth = s * 0.16;
    ctx.beginPath(); ctx.arc(x + s * 0.58, y, s * 0.32, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.strokeStyle = "rgba(120,120,140,0.8)"; ctx.lineWidth = 3.5;
    for (const dx of [-0.18, 0.14]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * s, y - s * 0.68);
      ctx.quadraticCurveTo(x + dx * s - 6, y - s * 0.9, x + dx * s, y - s * 1.12);
      ctx.stroke();
    }
  },
  cake(ctx, x, y, s, color) {
    rect(ctx, x - s * 0.68, y + s * 0.08, s * 1.36, s * 0.55, "#fdf0d5");
    rect(ctx, x - s * 0.52, y - s * 0.42, s * 1.04, s * 0.5, color);
    circle(ctx, x - s * 0.3, y - s * 0.55, s * 0.14, "#e5484d");
    circle(ctx, x, y - s * 0.62, s * 0.15, "#e5484d");
    circle(ctx, x + s * 0.3, y - s * 0.55, s * 0.14, "#e5484d");
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - s * 0.8, y + s * 0.68); ctx.lineTo(x + s * 0.8, y + s * 0.68); ctx.stroke();
  },
  dome(ctx, x, y, s, color) {
    rect(ctx, x - s * 0.72, y + s * 0.05, s * 1.44, s * 0.8, "#e8e4d8");
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y + s * 0.08, s * 0.72, Math.PI, 0); ctx.closePath(); ctx.fill(); outline(ctx);
    rect(ctx, x + s * 0.08, y - s * 0.72, s * 0.3, s * 0.5, "#2c3560");
    rect(ctx, x - s * 0.16, y + s * 0.32, s * 0.32, s * 0.53, "#8a5a2b");
    circle(ctx, x - s * 0.42, y + s * 0.42, s * 0.13, "#ffe9a8");
    circle(ctx, x + s * 0.42, y + s * 0.42, s * 0.13, "#ffe9a8");
  },
  telescope(ctx, x, y, s, color) {
    ctx.save();
    ctx.translate(x, y - s * 0.25);
    ctx.rotate(-0.62);
    rect(ctx, -s * 0.15, -s * 0.85, s * 0.3, s * 1.15, color);
    rect(ctx, -s * 0.2, -s * 0.98, s * 0.4, s * 0.2, "#ffd23f");
    ctx.restore();
    ctx.strokeStyle = "#6b4a2a"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.05); ctx.lineTo(x - s * 0.45, y + s * 0.85);
    ctx.moveTo(x, y - s * 0.05); ctx.lineTo(x + s * 0.45, y + s * 0.85);
    ctx.moveTo(x, y - s * 0.05); ctx.lineTo(x, y + s * 0.85);
    ctx.stroke();
  },
  star(ctx, x, y, s, color) {
    ctx.fillStyle = color === "#f4f1de" ? "#ffd23f" : color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.45 : s * 0.95;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); outline(ctx);
  },
  planet(ctx, x, y, s, color) {
    circle(ctx, x, y, s * 0.55, color);
    ctx.strokeStyle = "#ffd97a"; ctx.lineWidth = s * 0.16;
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.1, s * 0.95, s * 0.3, -0.25, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, x - s * 0.18, y - s * 0.15, s * 0.12, "rgba(255,255,255,0.6)");
    circle(ctx, x + s * 0.22, y + s * 0.22, s * 0.09, "rgba(255,255,255,0.6)");
  },
  owl(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.55, s * 0.72, 0, 0, Math.PI * 2); ctx.fill(); outline(ctx);
    circle(ctx, x - s * 0.22, y - s * 0.28, s * 0.2, "#fdf6e3");
    circle(ctx, x + s * 0.22, y - s * 0.28, s * 0.2, "#fdf6e3");
    circle(ctx, x - s * 0.22, y - s * 0.28, s * 0.09, "#182030");
    circle(ctx, x + s * 0.22, y - s * 0.28, s * 0.09, "#182030");
    triangle(ctx, x - s * 0.1, y - s * 0.05, x + s * 0.1, y - s * 0.05, x, y + s * 0.12, "#f2a65a");
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.38, s * 0.3, s * 0.26, 0, 0, Math.PI * 2); ctx.fill();
  },
  moon(ctx, x, y, s, color) {
    ctx.fillStyle = color === "#f4f1de" ? "#ffe9a8" : color;
    ctx.beginPath(); ctx.arc(x, y, s * 0.72, 0, Math.PI * 2); ctx.fill(); outline(ctx);
    ctx.fillStyle = "rgba(19,28,63,0.92)";
    ctx.beginPath(); ctx.arc(x + s * 0.38, y - s * 0.22, s * 0.6, 0, Math.PI * 2); ctx.fill();
    circle(ctx, x - s * 0.3, y + s * 0.3, s * 0.1, "rgba(180,150,80,0.7)");
  },
  tent(ctx, x, y, s, color) {
    triangle(ctx, x - s * 0.85, y + s * 0.75, x + s * 0.85, y + s * 0.75, x, y - s * 0.8, color);
    triangle(ctx, x - s * 0.34, y + s * 0.75, x + s * 0.34, y + s * 0.75, x, y - s * 0.05, "#4a3220");
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x - s * 0.55, y + s * 0.28); ctx.lineTo(x + s * 0.55, y + s * 0.28); ctx.stroke();
    circle(ctx, x, y - s * 0.8, s * 0.1, "#ffd23f");
  },
  camel(ctx, x, y, s, color) {
    const body = color === "#f4f1de" ? "#d9a45f" : color;
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.05, s * 0.72, s * 0.4, 0, 0, Math.PI * 2); ctx.fill(); outline(ctx);
    circle(ctx, x - s * 0.22, y - s * 0.32, s * 0.3, body);
    circle(ctx, x + s * 0.28, y - s * 0.32, s * 0.3, body);
    rect(ctx, x - s * 0.28, y - s * 0.55, s * 0.56, s * 0.3, "#b54434");
    ctx.strokeStyle = body; ctx.lineWidth = s * 0.22; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x + s * 0.62, y - s * 0.1); ctx.quadraticCurveTo(x + s * 0.95, y - s * 0.55, x + s * 0.88, y - s * 0.82); ctx.stroke();
    circle(ctx, x + s * 0.92, y - s * 0.85, s * 0.2, body);
    circle(ctx, x + s * 0.98, y - s * 0.9, s * 0.05, "#182030");
    rect(ctx, x - s * 0.52, y + s * 0.36, s * 0.16, s * 0.5, body);
    rect(ctx, x + s * 0.36, y + s * 0.36, s * 0.16, s * 0.5, body);
  },
  cactus(ctx, x, y, s, color) {
    const green = color === "#f4f1de" ? "#3e9e5f" : color;
    ctx.fillStyle = green;
    ctx.beginPath();
    ctx.roundRect(x - s * 0.24, y - s * 0.85, s * 0.48, s * 1.7, s * 0.24);
    ctx.fill(); outline(ctx);
    ctx.beginPath(); ctx.roundRect(x - s * 0.72, y - s * 0.42, s * 0.34, s * 0.72, s * 0.17); ctx.fill(); outline(ctx);
    ctx.beginPath(); ctx.roundRect(x + s * 0.38, y - s * 0.62, s * 0.34, s * 0.8, s * 0.17); ctx.fill(); outline(ctx);
    circle(ctx, x, y - s * 0.92, s * 0.16, "#ef7aa5");
  },
  palm(ctx, x, y, s, color) {
    ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = s * 0.2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - s * 0.25, y + s * 0.85); ctx.quadraticCurveTo(x - s * 0.05, y, x + s * 0.18, y - s * 0.55); ctx.stroke();
    ctx.strokeStyle = color === "#f4f1de" ? "#3e9e5f" : color; ctx.lineWidth = s * 0.14;
    for (const a of [-2.6, -1.9, -1.2, -0.5, 0.15]) {
      ctx.beginPath();
      ctx.moveTo(x + s * 0.18, y - s * 0.55);
      ctx.quadraticCurveTo(
        x + s * 0.18 + Math.cos(a) * s * 0.55, y - s * 0.55 + Math.sin(a) * s * 0.55 - s * 0.18,
        x + s * 0.18 + Math.cos(a) * s * 0.95, y - s * 0.55 + Math.sin(a) * s * 0.95 + s * 0.22);
      ctx.stroke();
    }
    circle(ctx, x + s * 0.05, y - s * 0.42, s * 0.13, "#8a5a2b");
    circle(ctx, x + s * 0.32, y - s * 0.4, s * 0.13, "#8a5a2b");
  },
  sun(ctx, x, y, s, color) {
    ctx.strokeStyle = "#f2a65a"; ctx.lineWidth = 6; ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * s * 0.68, y + Math.sin(a) * s * 0.68);
      ctx.lineTo(x + Math.cos(a) * s * 0.98, y + Math.sin(a) * s * 0.98);
      ctx.stroke();
    }
    circle(ctx, x, y, s * 0.58, color === "#f4f1de" ? "#ffd23f" : color);
    circle(ctx, x - s * 0.18, y - s * 0.08, s * 0.07, "#7a4d12");
    circle(ctx, x + s * 0.18, y - s * 0.08, s * 0.07, "#7a4d12");
    ctx.strokeStyle = "#7a4d12"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(x, y + s * 0.08, s * 0.26, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  },
  snowman(ctx, x, y, s, color) {
    circle(ctx, x, y + s * 0.42, s * 0.52, "#ffffff");
    circle(ctx, x, y - s * 0.34, s * 0.38, "#ffffff");
    rect(ctx, x - s * 0.34, y - s * 0.98, s * 0.68, s * 0.16, "#2c3560");
    rect(ctx, x - s * 0.24, y - s * 1.28, s * 0.48, s * 0.34, "#2c3560");
    rect(ctx, x - s * 0.36, y - s * 0.02, s * 0.72, s * 0.2, color);
    triangle(ctx, x, y - s * 0.38, x + s * 0.42, y - s * 0.3, x, y - s * 0.22, "#f28c3f");
    circle(ctx, x - s * 0.14, y - s * 0.46, s * 0.06, "#182030");
    circle(ctx, x + s * 0.14, y - s * 0.46, s * 0.06, "#182030");
    circle(ctx, x, y + s * 0.32, s * 0.07, "#182030");
    circle(ctx, x, y + s * 0.58, s * 0.07, "#182030");
  },
  sled(ctx, x, y, s, color) {
    ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - s * 0.8, y + s * 0.62);
    ctx.lineTo(x + s * 0.62, y + s * 0.62);
    ctx.quadraticCurveTo(x + s * 0.95, y + s * 0.6, x + s * 0.92, y + s * 0.28);
    ctx.stroke();
    rect(ctx, x - s * 0.72, y + s * 0.18, s * 1.35, s * 0.2, color);
    rect(ctx, x - s * 0.55, y - s * 0.22, s * 0.62, s * 0.42, "#3fd68f");
    rect(ctx, x + s * 0.12, y - s * 0.22, s * 0.5, s * 0.42, "#ffd23f");
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - s * 0.4, y + s * 0.38); ctx.lineTo(x - s * 0.4, y + s * 0.62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + s * 0.4, y + s * 0.38); ctx.lineTo(x + s * 0.4, y + s * 0.62); ctx.stroke();
  },
  fish(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.72, s * 0.46, 0, 0, Math.PI * 2); ctx.fill(); outline(ctx);
    triangle(ctx, x - s * 0.62, y, x - s * 1.05, y - s * 0.48, x - s * 1.05, y + s * 0.48, color);
    triangle(ctx, x - s * 0.1, y - s * 0.42, x + s * 0.28, y - s * 0.42, x + s * 0.08, y - s * 0.78, color);
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.beginPath(); ctx.ellipse(x + s * 0.08, y + s * 0.05, s * 0.3, s * 0.2, -0.5, 0, Math.PI * 2); ctx.fill(); outline(ctx, 2.5);
    circle(ctx, x + s * 0.44, y - s * 0.14, s * 0.09, "#182030");
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + s * 0.62, y + s * 0.12, s * 0.12, 0.2, Math.PI * 0.9); ctx.stroke();
  },
  turtle(ctx, x, y, s, color) {
    const shell = color === "#f4f1de" ? "#3e9e5f" : color;
    ctx.fillStyle = "#7fc97f";
    ctx.beginPath(); ctx.ellipse(x - s * 0.55, y + s * 0.5, s * 0.3, s * 0.16, 0.6, 0, Math.PI * 2); ctx.fill(); outline(ctx, 2.5);
    ctx.beginPath(); ctx.ellipse(x + s * 0.45, y + s * 0.55, s * 0.3, s * 0.16, -0.5, 0, Math.PI * 2); ctx.fill(); outline(ctx, 2.5);
    circle(ctx, x + s * 0.78, y - s * 0.05, s * 0.26, "#7fc97f");
    circle(ctx, x + s * 0.86, y - s * 0.14, s * 0.06, "#182030");
    ctx.fillStyle = shell;
    ctx.beginPath(); ctx.arc(x, y + s * 0.35, s * 0.72, Math.PI, 0); ctx.closePath(); ctx.fill(); outline(ctx);
    ctx.strokeStyle = "rgba(24,28,48,0.55)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y + s * 0.35, s * 0.45, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.37); ctx.lineTo(x, y + s * 0.35); ctx.stroke();
    circle(ctx, x - s * 0.34, y - s * 0.05, s * 0.11, "rgba(255,255,255,0.7)");
    circle(ctx, x + s * 0.34, y - s * 0.05, s * 0.11, "rgba(255,255,255,0.7)");
  },
  coral(ctx, x, y, s, color) {
    ctx.strokeStyle = color; ctx.lineCap = "round";
    const branches = [
      [0, 0.8, 0, -0.7, 0.3], [-0.1, 0.2, -0.62, -0.5, 0.24], [0.1, 0.1, 0.62, -0.62, 0.24],
      [-0.35, -0.25, -0.8, -0.75, 0.17], [0.38, -0.35, 0.85, -0.85, 0.17],
    ];
    for (const [x1, y1, x2, y2, w] of branches) {
      ctx.lineWidth = s * w;
      ctx.beginPath();
      ctx.moveTo(x + x1 * s, y + y1 * s);
      ctx.quadraticCurveTo(x + (x1 + x2) / 2 * s, y + (y1 + y2) / 2 * s - s * 0.1, x + x2 * s, y + y2 * s);
      ctx.stroke();
      circle(ctx, x + x2 * s, y + y2 * s, s * w * 0.55, "#ffd97a");
    }
    ctx.fillStyle = "rgba(242,212,146,0.9)";
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.82, s * 0.62, s * 0.18, 0, 0, Math.PI * 2); ctx.fill(); outline(ctx, 2.5);
  },
  shell(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y + s * 0.45, s * 0.75, Math.PI, 0); ctx.closePath(); ctx.fill(); outline(ctx);
    ctx.strokeStyle = "rgba(24,28,48,0.5)"; ctx.lineWidth = 3.5;
    for (const a of [Math.PI * 1.18, Math.PI * 1.38, Math.PI * 1.5, Math.PI * 1.62, Math.PI * 1.82]) {
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.45);
      ctx.lineTo(x + Math.cos(a) * s * 0.72, y + s * 0.45 + Math.sin(a) * s * 0.72);
      ctx.stroke();
    }
    circle(ctx, x, y + s * 0.45, s * 0.16, "#fdf6e3");
    circle(ctx, x + s * 0.42, y - s * 0.52, s * 0.15, "#ffffff");
  },
  anchor(ctx, x, y, s, color) {
    ctx.strokeStyle = color; ctx.lineWidth = s * 0.17; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.55); ctx.lineTo(x, y + s * 0.62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.45, y - s * 0.28); ctx.lineTo(x + s * 0.45, y - s * 0.28); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y + s * 0.1, s * 0.62, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    circle(ctx, x, y - s * 0.72, s * 0.17, "rgba(0,0,0,0)");
    ctx.strokeStyle = color; ctx.lineWidth = s * 0.13;
    ctx.beginPath(); ctx.arc(x, y - s * 0.72, s * 0.17, 0, Math.PI * 2); ctx.stroke();
    triangle(ctx, x - s * 0.78, y + s * 0.42, x - s * 0.42, y + s * 0.3, x - s * 0.6, y + s * 0.72, color);
    triangle(ctx, x + s * 0.78, y + s * 0.42, x + s * 0.42, y + s * 0.3, x + s * 0.6, y + s * 0.72, color);
  },
  ferris(ctx, x, y, s, color) {
    ctx.strokeStyle = "#6b4a2a"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.25); ctx.lineTo(x - s * 0.55, y + s * 0.9);
    ctx.moveTo(x, y - s * 0.25); ctx.lineTo(x + s * 0.55, y + s * 0.9);
    ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x, y - s * 0.25, s * 0.78, 0, Math.PI * 2); ctx.stroke();
    const cabColors = ["#e5484d", "#ffd23f", "#3fd68f", "#2ea8c9", "#ef7aa5", "#f2a65a", "#7a5fd0", "#fdf6e3"];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.4;
      const cx = x + Math.cos(a) * s * 0.78;
      const cy = y - s * 0.25 + Math.sin(a) * s * 0.78;
      ctx.strokeStyle = "rgba(24,28,48,0.6)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, y - s * 0.25); ctx.lineTo(cx, cy); ctx.stroke();
      circle(ctx, cx, cy, s * 0.15, cabColors[i]);
    }
    circle(ctx, x, y - s * 0.25, s * 0.14, "#ffd23f");
  },
  balloon(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.42, s * 0.58, s * 0.66, 0, 0, Math.PI * 2); ctx.fill(); outline(ctx);
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath(); ctx.ellipse(x - s * 0.2, y - s * 0.66, s * 0.16, s * 0.3, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.14, y + s * 0.22); ctx.lineTo(x - s * 0.2, y + s * 0.52);
    ctx.moveTo(x + s * 0.14, y + s * 0.22); ctx.lineTo(x + s * 0.2, y + s * 0.52);
    ctx.stroke();
    rect(ctx, x - s * 0.26, y + s * 0.52, s * 0.52, s * 0.36, "#a9743f");
  },
  pumpkin(ctx, x, y, s, color) {
    const body = color === "#f4f1de" ? "#f28c3f" : color;
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.12, s * 0.72, s * 0.6, 0, 0, Math.PI * 2); ctx.fill(); outline(ctx);
    ctx.strokeStyle = "rgba(24,28,48,0.45)"; ctx.lineWidth = 3.5;
    for (const dx of [-0.42, 0, 0.42]) {
      ctx.beginPath(); ctx.ellipse(x + dx * s, y + s * 0.12, s * 0.3, s * 0.58, 0, 0, Math.PI * 2); ctx.stroke();
    }
    rect(ctx, x - s * 0.1, y - s * 0.72, s * 0.2, s * 0.3, "#3e8e4f");
    triangle(ctx, x - s * 0.38, y - s * 0.08, x - s * 0.14, y - s * 0.08, x - s * 0.26, y + s * 0.16, "#2c1a08");
    triangle(ctx, x + s * 0.14, y - s * 0.08, x + s * 0.38, y - s * 0.08, x + s * 0.26, y + s * 0.16, "#2c1a08");
    ctx.strokeStyle = "#2c1a08"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(x, y + s * 0.22, s * 0.34, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  },
  kite(ctx, x, y, s, color) {
    triangle(ctx, x, y - s * 0.85, x + s * 0.55, y - s * 0.1, x, y + s * 0.55, color);
    triangle(ctx, x, y - s * 0.85, x - s * 0.55, y - s * 0.1, x, y + s * 0.55, "#fdf6e3");
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - s * 0.55, y - s * 0.1); ctx.lineTo(x + s * 0.55, y - s * 0.1); ctx.stroke();
    ctx.strokeStyle = "rgba(24,28,48,0.75)"; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.55);
    ctx.quadraticCurveTo(x - s * 0.4, y + s * 0.85, x - s * 0.1, y + s * 1.05);
    ctx.stroke();
    triangle(ctx, x - s * 0.28, y + s * 0.78, x - s * 0.02, y + s * 0.86, x - s * 0.24, y + s * 0.98, "#e5484d");
    circle(ctx, x, y - s * 0.28, s * 0.11, "#ffd23f");
  },
  mushroom(ctx, x, y, s, color) {
    rect(ctx, x - s * 0.2, y + s * 0.05, s * 0.4, s * 0.68, "#fdf0d5");
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y + s * 0.1, s * 0.72, Math.PI, 0); ctx.closePath(); ctx.fill(); outline(ctx);
    circle(ctx, x - s * 0.34, y - s * 0.28, s * 0.13, "#ffffff");
    circle(ctx, x + s * 0.08, y - s * 0.48, s * 0.16, "#ffffff");
    circle(ctx, x + s * 0.42, y - s * 0.2, s * 0.11, "#ffffff");
    circle(ctx, x - s * 0.08, y + s * 0.38, s * 0.06, "#182030");
    circle(ctx, x + s * 0.14, y + s * 0.38, s * 0.06, "#182030");
  },
};
