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
const ring = (value, label) => `<span class="metric">
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="43" stroke="var(--rule)"/>
    <circle cx="50" cy="50" r="43" pathLength="100" stroke="currentColor"
      stroke-dasharray="${value} 100" transform="rotate(-90 50 50)" stroke-linecap="round"/>
  </svg><span>${value}%<small>${label}</small></span></span>`;
charts[0].innerHTML = `<svg viewBox="0 0 460 120" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="var(--accent)" stop-opacity=".45"/><stop offset="1" stop-color="var(--violet)" stop-opacity="0"/></linearGradient></defs>${area}</svg><span>Illustrative trend</span>`;
charts[1].innerHTML = ring(95, 'F1 score');
charts[2].innerHTML = ring(85.2, 'Dice') + ring(74.3, 'IoU');
charts[3].innerHTML = ['Web data', 'SSIS', 'Warehouse', 'Power BI'].map((label,i) =>
  `<span class="stage"><svg aria-hidden="true" viewBox="0 0 32 32">${[
    '<circle cx="16" cy="16" r="13"/><ellipse cx="16" cy="16" rx="6" ry="13"/><path d="M3 16h26"/>',
    '<path d="M3 5h26L19 17v9l-6 2V17Z"/>',
    '<ellipse cx="16" cy="7" rx="12" ry="4"/><path d="M4 7v18a12 4 0 0 0 24 0V7M4 16a12 4 0 0 0 24 0"/>',
    '<path d="M4 28V16h5v12zM14 28V9h5v19zM24 28V3h5v25z"/>'
  ][i]}</svg>${label}</span>`).join('<i aria-hidden="true">→</i>');

const links = [...document.querySelectorAll('#links a')];
const sections = links.map(link => document.querySelector(link.hash));
function updateNavigation() {
  const distance = root.scrollHeight - innerHeight;
  const active = scrollY >= distance - 2 ? sections.length - 1 :
    sections.findLastIndex(section => section.getBoundingClientRect().top < innerHeight * .32);
  links.forEach((link, i) => {
    if (i === active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  document.querySelector('#progress').style.transform = `scaleX(${scrollY / Math.max(1,distance)})`;
}
window.addEventListener('scroll',updateNavigation,{passive:true});
new ResizeObserver(updateNavigation).observe(document.body);

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let x = 0, y = 0, targetX = 0, targetY = 0, frame;
let inView = false, lastTime = null, phase = 0;
// Project a rippling surface into a field of luminous points.
function drawWave() {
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

// Integrate the Lorenz system once, then rotate its trajectory in 3D.
const trajectory = [];
let a = 1, b = 1, c = 1;
for (let i = 0; i < 24000; i++) {
  const dt = .006;
  [a,b,c] = [a + dt*10*(b-a), b + dt*(a*(28-c)-b), c + dt*(a*b-8*c/3)];
  if (i > 1600 && i%2 === 0) trajectory.push([a,b,c-25]);
}
const modes = [...document.querySelectorAll('.controls [aria-pressed]')];
const pause = document.querySelector('#pause');
let mode = 0, paused = false;
modes.forEach((button, index) => {
  button.onclick = () => {
    mode = index;
    modes.forEach(el => el.setAttribute('aria-pressed',String(el === button)));
    draw();
  };
});
pause.onclick = () => {
  paused = !paused;
  pause.textContent = paused ? '▶' : 'Ⅱ';
  pause.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
  syncAnimation();
};

function draw() {
  ctx.save();
  if (mode === 1) drawWave();
  else drawModel();
  ctx.restore();
}
function drawModel() {
  const w = canvas.width, h = canvas.height;
  const scale = Math.min(w/64,h/55);
  const dark = root.dataset.theme === 'dark';
  ctx.clearRect(0,0,w,h);
  ctx.translate(w/2,h/2);
  ctx.rotate(-.19 + .07*Math.sin(phase));
  const gradient = ctx.createLinearGradient(-22*scale,0,22*scale,0);
  gradient.addColorStop(0,dark ? '#29fff4' : '#008686');
  gradient.addColorStop(.5,dark ? '#539aff' : '#1952d3');
  gradient.addColorStop(1,dark ? '#da65ff' : '#7e29bb');
  ctx.strokeStyle = ctx.fillStyle = gradient;
  const angle = .54 + .24*Math.sin(phase) + .22*x;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const tilt = .23*Math.cos(phase) + .25*y;
  ctx.beginPath();
  if (mode === 0) {
    for (const [u,v,z] of trajectory) {
      ctx.lineTo((u*cos+v*sin)*scale, (-z + tilt*(v*cos-u*sin))*scale*.81);
    }
    ctx.globalAlpha = dark ? .66 : .61;
    ctx.lineWidth = Math.max(.65,scale*.076);
    ctx.stroke();
    ctx.globalAlpha = 1;
    for (let i=0; i<16; i++) {
      const [u,v,z] = trajectory[Math.floor((i+phase/Math.PI/2)*trajectory.length/16)];
      ctx.beginPath();
      ctx.arc((u*cos+v*sin)*scale,(-z+tilt*(v*cos-u*sin))*scale*.81,scale*.21,0,Math.PI*2);
      ctx.fill();
    }
  } else {
    for (let i=0;i<3200;i++) {
      const t = i*2.399963 + phase + x*.5;
      const z = i/1600-1;
      const radius = Math.sqrt(1-z*z);
      const depth = radius*Math.sin(t);
      const r = scale*(.13+.085*depth);
      const px = radius*Math.cos(t)*scale*22;
      const py = (z*Math.cos(tilt)+depth*Math.sin(tilt))*scale*22;
      ctx.moveTo(px+r,py);
      ctx.arc(px,py,r,0,Math.PI*2);
    }
    ctx.fill();
  }
  if (dark) {
    ctx.resetTransform();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = .75;
    ctx.filter = 'blur('+Math.max(2,scale*.5)+'px)';
    ctx.drawImage(canvas,0,0);
  }
}
function resize() {
  const ratio = Math.min(2, devicePixelRatio);
  canvas.width = Math.max(1,Math.round(canvas.clientWidth * ratio));
  canvas.height = Math.max(1,Math.round(canvas.clientHeight * ratio));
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
  } else if (inView && !document.hidden && !paused) {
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
  if (motion.matches || paused) return;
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
