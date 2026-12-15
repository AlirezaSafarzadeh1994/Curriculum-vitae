const root = document.documentElement;
const theme = document.querySelector('#theme');
const menu = document.querySelector('#menu');
document.querySelector('#year').textContent = new Date().getFullYear();

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => {
  if (event.target !== menu) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

// These thumbnails illustrate the project subjects, not measured results.
const charts = document.querySelectorAll('.featured .preview');
const line = 'M0 101 L12 95 21 96 36 84 42 89 54 82 62 84 80 71 90 74 107 63 118 69 130 56 138 58 153 44 169 45 177 40 192 47 201 45 218 59 226 55 244 65 258 63 271 71 282 68 295 72 308 63 317 65 328 52 338 56 356 38 365 41 379 33 394 36 412 21 423 24 431 17 444 20 460 6';
const area = '<path d="'+line+' V120 H0 Z" fill="url(#area)"/><path d="'+line+'" stroke="var(--accent)" stroke-width="2.5" fill="none"/>';
const bars = Array.from({length:30}, (_, i) => {
  const height = 105*Math.exp(-i/10)+4;
  return '<rect x="'+(i*15.4)+'" y="'+(120-height)+'" width="11" height="'+height+'" rx="2" fill="url(#bars)"/>';
}).join('');
charts.forEach((element, index) => {
  const id = index ? 'bars' : 'area';
  element.innerHTML = '<svg viewBox="0 0 460 120"><defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="var(--accent)" stop-opacity="'+(index ? 1 : .45)+'"/><stop offset="1" stop-color="var(--violet)" stop-opacity="'+(index ? .85 : 0)+'"/></linearGradient></defs>'+(index ? bars : area)+'</svg><span>Illustrative chart</span>';
});

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let x = 0, y = 0, targetX = 0, targetY = 0, frame;
let inView = false, lastTime = null, phase = 0;
// Project a rippling surface into a field of luminous points.
function draw() {
  const w = canvas.width, h = canvas.height;
  const dark = root.dataset.theme === 'dark';
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
  const cols = Math.min(146, Math.round(canvas.clientWidth / 4.4));
  const rows = cols < 100 ? 44 : 62;
  const radius = w/cols * .29;
  for (let i=0; i<=cols; i++) {
    const u = i / cols;
    const hue = 172 + 117*u;
    ctx.fillStyle = 'hsl('+hue+', 98%, '+(dark ? 65 : 40)+'%)';
    const fade = Math.min(1, u * 5);
    const t = u*9.4 + .55*Math.sin(phase);
    ctx.beginPath();
    for (let j=0; j<rows; j++) {
      const v = j/(rows-1) - .5;
      const px = (u*1.18 - .09 + v*.14 + x*.035*v)*w;
      const wave = Math.sin(t + 3.8*v + phase)*.155 +
                   Math.cos(4*u + 6*v - phase)*.078;
      const py = (.6 - .26*u + wave + v*(.21 + .23*u) + .08*y*v)*h;
      const r = radius * (.75 + v*.85 + .22*Math.cos(t+v*6));
      ctx.moveTo(px+r,py);
      ctx.arc(px,py,r,0,Math.PI*2);
    }
    ctx.globalAlpha = fade * (dark ? .92 : .78);
    ctx.fill();
  }
  if (dark) {
    ctx.globalAlpha = .8;
    ctx.filter = 'blur('+Math.round(radius*3)+'px)';
    ctx.drawImage(canvas,0,0);
    ctx.filter = 'none';
  }
  ctx.globalAlpha = 1;
}

function resize() {
  const ratio = Math.min(2, devicePixelRatio);
  canvas.width = Math.round(canvas.clientWidth * ratio);
  canvas.height = Math.round(canvas.clientHeight * ratio);
  draw();
}
function animate(now) {
  frame = requestAnimationFrame(animate);
  const elapsed = lastTime === null ? 0 : now - lastTime;
  const following = Math.abs(targetX-x) + Math.abs(targetY-y) > .005;
  if (!following && lastTime !== null && elapsed < 32) return;
  lastTime = now;
  // One wave cycle every 20 seconds, independent of pointer movement.
  phase = (phase + elapsed * Math.PI / 10000) % (2 * Math.PI);
  const ease = 1 - Math.exp(-elapsed / 130);
  x += (targetX - x) * ease;
  y += (targetY - y) * ease;
  draw();
}
function syncAnimation() {
  cancelAnimationFrame(frame);
  lastTime = null;
  if (motion.matches) {
    phase = x = y = targetX = targetY = 0;
    draw();
  } else if (inView && !document.hidden) {
    frame = requestAnimationFrame(animate);
  }
}
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  syncAnimation();
}).observe(canvas);
document.addEventListener('visibilitychange', syncAnimation);
motion.addEventListener('change', syncAnimation);
function aim(horizontal, vertical) {
  if (motion.matches) return;
  targetX = horizontal;
  targetY = vertical;
}
canvas.onpointermove = event => {
  if (event.pointerType === 'mouse') aim(event.offsetX / canvas.clientWidth * 2 - 1, event.offsetY / canvas.clientHeight * 2 - 1);
};
canvas.onpointerleave = () => aim(0, 0);
function applyTheme(value) {
  root.dataset.theme = value;
  theme.setAttribute('aria-label', value === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  const styles = getComputedStyle(root);

  document.querySelector('meta[name="theme-color"]').content = styles.getPropertyValue('--paper').trim();
  resize();
}
let initial = 'dark';
try { initial = localStorage.getItem('wave-theme') || initial; } catch {}
applyTheme(initial);
theme.onclick = () => {
  applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  try { localStorage.setItem('wave-theme', root.dataset.theme); } catch {}
};
new ResizeObserver(resize).observe(canvas);
