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

// Decorative marks, deliberately without data labels or axes.
document.querySelectorAll('.preview').forEach((element, index) => {
  const paths = [
    '<path d="M0 38l10-6 6 3 8-11 5 4 9-6 10 4 6-8 9 4 8-11 7 6 7-4 7 11 5-3 9 6 9-9 7 1 6-9 8 5 6-6 9 2 9-8"/><circle cx="160" cy="3" r="2" fill="currentColor"/>',
    Array.from({length:20}, (_, i) => '<path stroke-width="5" d="M'+(i*8+4)+' 40v-'+(36*Math.exp(-i/8)+2)+'"/>').join(''),
    Array.from({length:8}, (_, i) => '<ellipse cx="80" cy="20" rx="'+(16+i*8)+'" ry="'+(5+i*2)+'"/>').join('')
  ];
  if (paths[index]) element.innerHTML = '<svg viewBox="-3 -2 166 44" fill="none" stroke="var(--accent)" stroke-width="1.4">'+paths[index]+'</svg>';
});

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let x = 0, y = 0, targetX = 0, targetY = 0, frame;
let inView = false, lastTime = null, phase = 0;
let ink, thread, end;

function draw() {
  const scale = canvas.width / 620;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, 620, 400);
  const dark = root.dataset.theme === 'dark';
  const gradient = ctx.createLinearGradient(45, 0, 570, 0);
  gradient.addColorStop(0, dark ? thread : ink);
  gradient.addColorStop(1, end);

  // A family of closed figure-eight curves, twisted along the depth axis.
  const count = canvas.clientWidth < 420 ? 14 : 22;
  const twist = .45 + .3*x + .32*Math.sin(phase);
  const tilt = 45 + 8*Math.sin(phase * 2);
  const roll = .35 + .25*Math.cos(phase);
  for (let line = -count; line <= count + 1; line++) {
    const highlight = line > count;
    const u = highlight ? .12 : line / count;
    ctx.beginPath();
    for (let step = 0; step <= 480; step++) {
      const t = step * Math.PI / 240;
      const a = Math.sin(t);
      const b = Math.sin(2*t);
      const depth = Math.cos(t + twist);
      const px = 310 + 247*a + 43*u*Math.cos(2*t + roll) + 15*x*depth;
      const py = 200 + 101*b - tilt*a + 54*u*depth + 12*y*Math.cos(t);
      if (step === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = highlight ? thread : gradient;
    ctx.lineWidth = highlight ? 1.8 : dark ? 1.5 : .94;
    ctx.globalAlpha = highlight ? 1 : dark ? .85 : .78;
    ctx.setLineDash(dark && !highlight ? [1.3, 2.4] : []);
    ctx.stroke();
  }
}

function resize() {
  canvas.width = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio));
  canvas.height = Math.round(canvas.width / 1.55);
  draw();
}
function animate(now) {
  frame = requestAnimationFrame(animate);
  const elapsed = lastTime === null ? 0 : now - lastTime;
  const following = Math.abs(targetX-x) + Math.abs(targetY-y) > .005;
  if (!following && lastTime !== null && elapsed < 32) return;
  lastTime = now;
  // One gentle twist every 20 seconds, independent of pointer movement.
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
  [ink, thread, end] = ['--ink','--thread','--end'].map(key => styles.getPropertyValue(key).trim());
  document.querySelector('meta[name="theme-color"]').content = styles.getPropertyValue('--paper').trim();
  resize();
}
let initial = 'light';
try { initial = localStorage.getItem('theme') || initial; } catch {}
applyTheme(initial);
theme.onclick = () => {
  applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
};
new ResizeObserver(resize).observe(canvas);
