/* global document, devicePixelRatio, innerWidth, innerHeight, Path2D, ResizeObserver, fetch */
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const tip = document.querySelector('#tip');
const rotation = document.querySelector('#rotate');
const zoom = document.querySelector('#zoom');
let data = [];
let angle = -25 * Math.PI / 180;
let scale = 1;
let tilt = 0.54;
let drag = null;
let faces = [];
let w = 0;
let h = 0;
const colors = ['#1b3046', '#176c73', '#159b91', '#3bceb1', '#a0ffe0'];
const levels = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

function project(x, z, y) {
  const a = x * Math.cos(angle) - z * Math.sin(angle);
  const b = x * Math.sin(angle) + z * Math.cos(angle);
  return [w / 2 + a * scale, h * 0.64 + (b * tilt - y) * scale];
}

function ctxPath(points) {
  return points.map(([x, y], i) => (i ? 'L' : 'M') + x + ' ' + y).join(' ') + 'Z';
}

function draw() {
  const box = canvas.getBoundingClientRect();
  w = box.width;
  h = box.height;
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  faces = [];
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.55, 0, w * 0.5, h * 0.55, w * 0.5);
  glow.addColorStop(0, '#103b3b');
  glow.addColorStop(1, '#07121e');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  if (!data.length) return;
  const peak = Math.max(1, ...data.map((d) => d.contributionCount));
  const unit = Math.min(w / 65, 17);
  const blocks = data
    .map((d) => {
      const x = (d.week - 26) * unit;
      const z = (d.weekday - 3) * unit;
      return {
        d,
        x,
        z,
        depth: x * Math.sin(angle) + z * Math.cos(angle),
        height: d.contributionCount ? 6 + Math.sqrt(d.contributionCount / peak) * 100 : 1.5,
      };
    })
    .sort((a, b) => a.depth - b.depth);
  for (const b of blocks) {
    const { x, z, height: y, d } = b;
    const s = unit * 0.79;
    const c = colors[levels[d.contributionLevel] ?? 0];
    const corners = [[x, z], [x + s, z], [x + s, z + s], [x, z + s]];
    const top = corners.map(([a, b2]) => project(a, b2, y));
    const bottom = corners.map(([a, b2]) => project(a, b2, 0));
    const sides = [0, 1, 2, 3]
      .map((i) => ({
        points: [bottom[i], bottom[(i + 1) % 4], top[(i + 1) % 4], top[i]],
        depth:
          (corners[i][0] + corners[(i + 1) % 4][0]) * Math.sin(angle) +
          (corners[i][1] + corners[(i + 1) % 4][1]) * Math.cos(angle),
        alpha: i % 2 ? 0.65 : 0.4,
      }))
      .sort((a, b2) => a.depth - b2.depth);
    for (const f of [...sides, { points: top, alpha: 1 }]) {
      ctx.beginPath();
      f.points.forEach(([a, b2], i) => (i ? ctx.lineTo(a, b2) : ctx.moveTo(a, b2)));
      ctx.closePath();
      ctx.fillStyle = c;
      ctx.globalAlpha = f.alpha;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#071723';
      ctx.lineWidth = 0.7;
      ctx.stroke();
      faces.push({ path: new Path2D(ctxPath(f.points)), day: d });
    }
  }
}

function sync() {
  rotation.value = Math.round((angle * 180) / Math.PI);
  zoom.value = Math.round(scale * 100);
  draw();
}

canvas.addEventListener('pointerdown', (e) => {
  drag = { x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
  tip.style.display = 'none';
});

canvas.addEventListener('pointermove', (e) => {
  if (drag) {
    angle += (e.clientX - drag.x) * 0.007;
    tilt = Math.max(0.25, Math.min(0.85, tilt + (e.clientY - drag.y) * 0.003));
    drag = { x: e.clientX, y: e.clientY };
    angle = Math.atan2(Math.sin(angle), Math.cos(angle));
    sync();
    return;
  }
  const r = canvas.getBoundingClientRect();
  const hit = [...faces]
    .reverse()
    .find((f) =>
      ctx.isPointInPath(
        f.path,
        (e.clientX - r.left) * Math.min(devicePixelRatio, 2),
        (e.clientY - r.top) * Math.min(devicePixelRatio, 2),
      ),
    );
  if (hit) {
    tip.textContent = hit.day.date + ' - ' + hit.day.contributionCount + ' contributions';
    tip.style.display = 'block';
    tip.style.left = Math.max(8, Math.min(innerWidth - 260, e.clientX + 14)) + 'px';
    tip.style.top = Math.min(innerHeight - 52, e.clientY + 14) + 'px';
  } else {
    tip.style.display = 'none';
  }
});

function release() {
  drag = null;
}
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);
canvas.addEventListener('pointerleave', () => {
  tip.style.display = 'none';
});
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    scale = Math.max(0.5, Math.min(1.8, scale - e.deltaY * 0.001));
    sync();
  },
  { passive: false },
);
canvas.addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '-', '='].includes(e.key)) return;
  e.preventDefault();
  if (e.key === 'ArrowLeft') angle -= 0.1;
  if (e.key === 'ArrowRight') angle += 0.1;
  if (e.key === 'ArrowUp') tilt = Math.min(0.85, tilt + 0.04);
  if (e.key === 'ArrowDown') tilt = Math.max(0.25, tilt - 0.04);
  if (['+', '='].includes(e.key)) scale = Math.min(1.8, scale + 0.1);
  if (e.key === '-') scale = Math.max(0.5, scale - 0.1);
  sync();
});
rotation.oninput = () => {
  angle = (Number(rotation.value) * Math.PI) / 180;
  draw();
};
zoom.oninput = () => {
  scale = Number(zoom.value) / 100;
  draw();
};
document.querySelector('#reset').onclick = () => {
  angle = (-25 * Math.PI) / 180;
  tilt = 0.54;
  scale = 1;
  sync();
};
new ResizeObserver(draw).observe(canvas);

fetch('./contributions.json')
  .then((r) => {
    if (!r.ok) throw Error('data unavailable');
    return r.json();
  })
  .then((payload) => {
    if (!payload || !Array.isArray(payload.days) || !payload.days.length) throw Error('invalid payload');
    const first = new Date(payload.days[0].date + 'T00:00:00Z');
    data = payload.days.map((d) => ({
      ...d,
      week: Math.floor(((new Date(d.date + 'T00:00:00Z') - first) / 86400000 + first.getUTCDay()) / 7),
    }));
    document.querySelector('#status').textContent =
      Number(payload.total || 0).toLocaleString() +
      ' contributions - ' +
      payload.days[0].date +
      ' to ' +
      payload.days.at(-1).date;
    const tbody = document.querySelector('#days');
    for (const d of [...data].reverse()) {
      const row = document.createElement('tr');
      for (const v of [d.date, d.contributionCount]) {
        const td = document.createElement('td');
        td.textContent = String(v);
        row.append(td);
      }
      tbody.append(row);
    }
    draw();
  })
  .catch(() => {
    document.querySelector('#status').textContent =
      'Contribution data could not be loaded. Please try again or view the profile on GitHub.';
  });
