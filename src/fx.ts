/** code-driven juice: floating numbers, shakes, flashes — per the GDD, no frame animation */

const layer = () => document.getElementById('fx-layer')!;

export function floatText(target: Element | null, text: string, cls = '') {
  if (!target) return;
  const r = target.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = `float-text ${cls}`;
  el.textContent = text;
  el.style.left = `${r.left + r.width / 2 + (Math.random() * 40 - 20)}px`;
  el.style.top = `${r.top + r.height * 0.3}px`;
  layer().appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

export function shake(target: Element | null, hard = false) {
  if (!target) return;
  const cls = hard ? 'shake-hard' : 'shake';
  target.classList.remove('shake', 'shake-hard');
  void (target as HTMLElement).offsetWidth; // restart animation
  target.classList.add(cls);
  setTimeout(() => target.classList.remove(cls), 450);
}

export function flash(target: Element | null) {
  if (!target) return;
  target.classList.remove('hit-flash');
  void (target as HTMLElement).offsetWidth;
  target.classList.add('hit-flash');
  setTimeout(() => target.classList.remove('hit-flash'), 350);
}

/**
 * Combat juice on combatant elements (shake/flash/lunge/flinch) must run AFTER the
 * screen's full-innerHTML rerender, or the new DOM wipes it before it can paint.
 * Call sites queue a closure; the combat screen flushes the queue once it has
 * rebuilt, so the reaction lands on the fresh, persistent element.
 */
const fxQueue: Array<() => void> = [];
export function queueFx(fn: () => void) { fxQueue.push(fn); }
export function flushFx() {
  const q = fxQueue.splice(0);
  for (const fn of q) fn();
}
export function clearFx() { fxQueue.length = 0; }

/**
 * HP bars snap because the screen rebuilds (innerHTML) every render, destroying the
 * fill element so its CSS width-transition never fires. We remember each keyed bar's
 * last width and, post-render, set the fresh fill from old→new so it slides.
 */
const barWidths = new Map<string, number>();
export function slideBars() {
  document.querySelectorAll<HTMLElement>('.hp-fill[data-bar]').forEach((fill) => {
    const key = fill.dataset.bar!;
    const target = parseFloat(fill.style.width) || 0;
    const prev = barWidths.get(key);
    if (prev != null && prev !== target) {
      fill.style.width = `${prev}%`;   // start where it was
      void fill.offsetWidth;            // reflow so the next change transitions
      fill.style.width = `${target}%`;  // …and slide to the new value
    }
    barWidths.set(key, target);
  });
}
export function resetBars() { barWidths.clear(); }

/** restart-safe class toggle for one-shot animations (class drives an .art-xl keyframe) */
function oneShot(target: Element | null, cls: string, ms: number) {
  if (!target) return;
  target.classList.remove(cls);
  void (target as HTMLElement).offsetWidth; // force reflow so the animation replays
  target.classList.add(cls);
  setTimeout(() => target.classList.remove(cls), ms);
}

/** a combatant winds up and strikes toward its foe: 'down' for the party, 'up' for enemies */
export function lunge(target: Element | null, dir: 'down' | 'up' = 'down') {
  oneShot(target, dir === 'up' ? 'lunge-up' : 'lunge-down', 360);
}

/** recoil from a blow that landed */
export function flinch(target: Element | null) {
  oneShot(target, 'flinch', 320);
}

export function screenShake() {
  shake(document.getElementById('app'), true);
}
