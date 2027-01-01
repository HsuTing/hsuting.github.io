const root = document.documentElement;
const $ = (s) => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
addEventListener('scroll', () => { if (still) frame(0); }, { passive: true });
addEventListener('themechange', () => { if (still) frame(0); });
addEventListener('resize', resize);
resize();
frame(0);
