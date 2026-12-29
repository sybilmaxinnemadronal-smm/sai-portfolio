document.documentElement.classList.add('js');
const pages = [...document.querySelectorAll('.page')];
const links = [...document.querySelectorAll('nav a')];
let current = 'overview';

function route() {
  const id = location.hash.slice(1) || 'overview';
  const isPage = pages.some(p => p.id === id);
  if (isPage) current = id;
  pages.forEach(p => p.classList.toggle('show', p.id === current));
  links.forEach(a => a.classList.toggle('on', a.hash === '#' + id));
  if (isPage) scrollTo({ top: 0, behavior: 'instant' });
  else document.getElementById(id)?.scrollIntoView();
}
addEventListener('hashchange', route);
route();

// Carousels: touch swipes natively; add mouse drag and arrow buttons
document.querySelectorAll('.carousel').forEach(box => {
  const track = box.querySelector('.track');
  const arrows = document.createElement('div');
  arrows.className = 'arrows';
  [[-1, '‹', 'Previous'], [1, '›', 'Next']].forEach(([dir, text, label]) => {
    const b = document.createElement('button');
    b.textContent = text;
    b.ariaLabel = label;
    b.onclick = () => track.scrollBy({ left: dir * 334, behavior: 'smooth' });
    arrows.append(b);
  });
  box.append(arrows);

  let start = null;
  track.onpointerdown = e => {
    if (e.pointerType !== 'mouse') return;
    start = e.clientX + track.scrollLeft;
    track.setPointerCapture(e.pointerId);
    track.classList.add('drag');
  };
  track.onpointermove = e => { if (start !== null) track.scrollLeft = start - e.clientX; };
  track.onpointerup = track.onpointercancel = () => { start = null; track.classList.remove('drag'); };
});

// Soft light that follows the cursor across cards
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--x', e.clientX - r.left + 'px');
    card.style.setProperty('--y', e.clientY - r.top + 'px');
  });
});
