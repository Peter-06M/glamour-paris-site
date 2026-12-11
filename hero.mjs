const hero = document.querySelector('.hero');
const plate = hero.querySelector('.hero-stage img');
const toggle = hero.querySelector('.motion-toggle');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = false;
let visible = false;
let frame = 0;
let phase = 0;
let scrollPhase = 0;
let lastY = 0;
let lastTime = 0;

function draw(now) {
  const dt = lastTime ? Math.min((now - lastTime) / 1000, .1) : 0;
  lastTime = now;
  scrollPhase += (scrollY - lastY) * .00032;
  lastY = scrollY;
  const advance = scrollPhase * (1 - Math.exp(-dt / .16));
  scrollPhase -= advance;
  phase = (phase + dt / 18 + advance) % 1;
  const angle = phase * Math.PI * 2;
  plate.style.transform = `translate(${Math.sin(angle) * .52}%, ${Math.cos(angle) * .34}%) scale(1.015)`;
  frame = requestAnimationFrame(draw);
}

function sync() {
  const still = reduced.matches || document.documentElement.classList.contains('static-preview');
  toggle.hidden = still;
  const play = visible && !still && !paused && !document.hidden && !document.querySelector('dialog[open]');
  if (play && !frame) {
    lastTime = 0;
    lastY = scrollY;
    frame = requestAnimationFrame(draw);
  } else if (!play) {
    cancelAnimationFrame(frame);
    frame = 0;
    if (still) plate.style.removeProperty('transform');
  }
}
toggle.addEventListener('click', () => {
  paused = !paused;
  toggle.setAttribute('aria-pressed', String(paused));
  toggle.setAttribute('aria-label', paused ? 'Продолжить движение' : 'Приостановить движение');
  toggle.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
  sync();
});
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(hero);
for (const modal of document.querySelectorAll('dialog')) {
  new MutationObserver(sync).observe(modal, { attributes:true, attributeFilter:['open'] });
}
document.addEventListener('visibilitychange', sync);
reduced.addEventListener('change', sync);
