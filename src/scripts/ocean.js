const root = document.documentElement;
const $ = (s) => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Year gauge
const stops = [...document.querySelectorAll('[data-year]')];
const surface = document.querySelector('.thermocline');
let marks = [];
const measure = () => {
  placeShoals();
  marks = stops.map((el) => {
    const box = el.querySelector('.stop').getBoundingClientRect();
    return { top: box.top + scrollY, bottom: box.bottom + scrollY, year: +el.dataset.year };
  });
};
const readGauge = () => {
  const y = scrollY + innerHeight / 2;
  let { year } = marks[0];
  // The year holds while a stop is on screen and only counts down in the water between stops.
  for (let i = 0; i < marks.length - 1; i++) {
    const a = marks[i].bottom + innerHeight * 0.12;
    const b = marks[i + 1].top - innerHeight * 0.02;
    if (y >= a) year = Math.round(marks[i].year + (marks[i + 1].year - marks[i].year) * Math.min(1, (y - a) / (b - a)));
  }
  $('#year').classList.toggle('off', y < marks[0].top - innerHeight * 0.2 || y > marks.at(-1).bottom + 40);
  $('#year').textContent = year;
  // The label turns light once the dark water reaches the middle of the screen.
  const box = surface?.getBoundingClientRect();
  root.classList.toggle('under', !!box && box.top + box.height / 2 < innerHeight / 2);
};

// Water surface and drifting particles
const canvas = $('#drift');
const ctx = canvas.getContext('2d');
const waves = [...document.querySelectorAll('.wave')];
const cat = $('.cat');
const pointer = { x: innerWidth * 0.6, y: innerHeight * 0.6 };
let specks = [];
let speckColor = '';

const swell = (x, t) => 7 * Math.sin(x * 0.006 + t * 0.7) + 4 * Math.sin(x * 0.014 - t * 0.5);

const resize = () => {
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.round((innerWidth * innerHeight) / 13000);
  specks = Array.from({ length: count }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    z: 0.3 + Math.random() * 0.7,
    p: Math.random() * 7,
  }));
  measure();
  readGauge();
};

// Fish silhouettes live in the water between stops, so they never pass behind the text.
const between = (a, b) => {
  const from = document.querySelector(a).getBoundingClientRect().bottom;
  const to = document.querySelector(b).getBoundingClientRect().top;
  return (from + to) / 2 + scrollY;
};
const school = Array.from({ length: 16 }, (_, i) => ({
  dx: -Math.floor(i / 3) * 46 + ((i * 37) % 23),
  dy: ((i % 3) - 1) * 30 + ((i * 53) % 19) - 9,
  size: 24 + ((i * 29) % 11),
}));
const shoals = [
  { gap: ['.s1 .stop', '.s2 .stop'], start: 0.3, speed: 14, dir: -1, day: '13 62 72', alpha: 0.22, fish: school.slice(0, 5) },
  { gap: ['.s2 .stop', '.d1 .stop'], start: 0.72, speed: 16, dir: 1, day: '13 62 72', alpha: 0.3, fish: school },
  {
    gap: ['.d1 .stop', '.d2 .stop'], start: 0.22, speed: 11, dir: -1, day: '3 26 34', alpha: 0.5, fish: [
      { dx: 0, dy: 0, size: 120 }, { dx: -120, dy: 48, size: 88 }, { dx: -165, dy: -34, size: 74 },
    ]
  },
  { gap: ['.d2 .stop', '.d3 .stop'], start: 0.6, speed: 13, dir: 1, day: '120 185 190', alpha: 0.16, fish: school.slice(0, 9) },
  { gap: ['.d3 .stop', '.outside'], start: 0.25, speed: 9, dir: -1, day: '120 185 190', alpha: 0.13, ray: true, fish: [{ dx: 0, dy: 0, size: 190 }] },
];
// A shoal stays out of sight until both stops around its water are on the page.
const placeShoals = () => shoals.forEach((s) => {
  s.y = s.gap.every((q) => document.querySelector(q)) ? between(...s.gap) : -Infinity;
});

const drawFish = (size, beat) => {
  const u = size;
  ctx.beginPath();
  ctx.moveTo(u * 0.5, 0);
  ctx.bezierCurveTo(u * 0.32, -u * 0.17, -u * 0.08, -u * 0.2, -u * 0.34, -u * 0.03);
  ctx.lineTo(-u * 0.53, -u * 0.16 + beat * u * 0.05);
  ctx.quadraticCurveTo(-u * 0.44, beat * u * 0.03, -u * 0.53, u * 0.16 + beat * u * 0.05);
  ctx.lineTo(-u * 0.34, u * 0.03);
  ctx.bezierCurveTo(-u * 0.08, u * 0.2, u * 0.32, u * 0.17, u * 0.5, 0);
  ctx.fill();
};
const drawRay = (size, beat) => {
  const u = size;
  const tip = u * (0.5 + beat * 0.05);
  ctx.beginPath();
  ctx.moveTo(u * 0.24, -u * 0.05);
  for (const k of [-1, 1]) {
    const line = k < 0
      ? [[u * 0.2, -u * 0.2, u * 0.02, -tip * 0.8, -u * 0.14, -tip], [-u * 0.08, -u * 0.26, -u * 0.18, -u * 0.12, -u * 0.26, -u * 0.02]]
      : [[-u * 0.18, u * 0.12, -u * 0.08, u * 0.26, -u * 0.14, tip], [u * 0.02, tip * 0.8, u * 0.2, u * 0.2, u * 0.24, u * 0.05]];
    ctx.bezierCurveTo(...line[0]);
    ctx.bezierCurveTo(...line[1]);
    if (k < 0) { ctx.lineTo(-u * 0.62, beat * u * 0.03); ctx.lineTo(-u * 0.26, u * 0.02); }
  }
  ctx.fill();
};
const drawShoals = (t, w, h, dark) => {
  for (const s of shoals) {
    const y0 = s.y - scrollY;
    if (y0 < -200 || y0 > h + 200) continue;
    const span = w + 700;
    // Each shoal starts swimming when first seen, so a slow reader does not find empty water.
    s.since ??= t;
    const along = (s.start * w + 350 + (t - s.since) * s.speed) % span;
    const lead = s.dir > 0 ? along - 350 : w - along + 350;
    // Shrinking along the way makes them look like they are swimming off into the distance.
    const scale = (w < 760 ? 0.7 : 1) * (1.1 - 0.35 * (along / span));
    s.fish.forEach((f, i) => {
      const x = lead + f.dx * s.dir * scale;
      const y = y0 + f.dy * scale + Math.sin(t * 0.4 + i * 1.7) * 5;
      const near = Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / 420);
      ctx.fillStyle = dark ? `rgb(120 205 195 / ${0.07 + near * 0.3})` : `rgb(${s.day} / ${s.alpha})`;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s.dir * scale, scale);
      (s.ray ? drawRay : drawFish)(f.size, Math.sin(t * (s.ray ? 0.9 : 260 / (f.size + 45)) + i * 1.3));
      ctx.restore();
    });
  }
};

function frame(ms) {
  const t = ms / 1000;
  const w = innerWidth;
  const h = innerHeight;
  const waterY = $('.sky').offsetHeight - scrollY;

  if (waterY > -200) {
    waves.forEach((svg, i) => {
      const height = svg.clientHeight;
      svg.setAttribute('viewBox', `0 0 ${w} ${height}`);
      let d = `M0,${height}`;
      for (let x = 0; x <= w + 24; x += 24) d += `L${x},${30 + swell(x + i * 140, t)}`;
      svg.firstElementChild.setAttribute('d', `${d}L${w},${height}Z`);
    });
    const cx = cat.offsetLeft + cat.offsetWidth / 2;
    const tilt = (swell(cx + 60, t) - swell(cx - 60, t)) * 0.35;
    cat.style.transform = `translateY(${swell(cx, t)}px) rotate(${tilt}deg)`;
  }

  const dark = root.dataset.theme === 'dark';
  speckColor = dark ? '150 235 215' : '255 255 255';
  ctx.clearRect(0, 0, w, h);
  drawShoals(t, w, h, dark);
  for (const s of specks) {
    const x = (s.x + Math.sin(t * 0.25 + s.p) * 22 * s.z + w) % w;
    const y = (((s.y + t * 5 * s.z - scrollY * 0.35 * s.z) % h) + h) % h;
    if (y < waterY + 24) continue;
    const near = Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / 300);
    const alpha = dark ? 0.1 + near * 0.8 : 0.4 * s.z + near * 0.25;
    ctx.fillStyle = `rgb(${speckColor} / ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, 0.8 + s.z * 1.5 + (dark ? near : 0), 0, 7);
    ctx.fill();
  }
  if (!still) requestAnimationFrame(frame);
}

addEventListener('pointermove', (e) => {
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  root.style.setProperty('--mx', `${e.clientX}px`);
  root.style.setProperty('--my', `${e.clientY}px`);
});
addEventListener('scroll', () => {
  readGauge();
  if (still) frame(0);
}, { passive: true });
addEventListener('themechange', () => { if (still) frame(0); });
addEventListener('resize', resize);
resize();
frame(0);
document.fonts.ready.then(() => { measure(); readGauge(); });
addEventListener('load', () => { measure(); readGauge(); });
