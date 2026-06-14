import './styles.css';
import { G, load } from './state';
import { setRender } from './router';
import { bindRoot } from './ui';
import { renderVillage } from './screens/village';
import { renderMap } from './screens/map';
import { renderCombat } from './screens/combatScreen';
import { renderSummary } from './screens/summary';

const root = document.getElementById('app')!;

let lastScreen: string | null = null;

function render() {
  if (G.screen !== 'map' && G.screen !== 'combat') document.body.className = '';
  switch (G.screen) {
    case 'village': renderVillage(root); break;
    case 'map': renderMap(root); break;
    case 'combat': renderCombat(root); break;
    case 'summary': renderSummary(root); break;
  }
  // a scene change gets a transition; in-screen rerenders (every action) do not,
  // or the whole UI would flicker on every click
  if (G.screen !== lastScreen) {
    lastScreen = G.screen;
    root.classList.remove('screen-enter');
    void root.offsetWidth; // restart the animation
    root.classList.add('screen-enter');
  }
}

setRender(render);
bindRoot(document.body);
load();
render();
