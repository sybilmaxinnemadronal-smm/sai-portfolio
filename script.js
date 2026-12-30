// Highlight the tab for the section in view
const links = [...document.querySelectorAll('nav a')];
function spy() {
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  let now = links[0];
  links.forEach(a => { if (document.querySelector(a.hash).getBoundingClientRect().top < innerHeight * 0.4) now = a; });
  if (atEnd) now = links[links.length - 1];
  links.forEach(a => a.classList.toggle('on', a === now));
}
addEventListener('scroll', spy, { passive: true });
spy();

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

// Caption carousel: centred card is highlighted; swipe, drag, arrows, keys, click to enlarge
document.querySelectorAll('.flow').forEach(flow => {
  const track = flow.querySelector('.shots');
  const cards = [...track.children];
  const box = flow.querySelector('dialog');
  let mid = 0, startX = null, startLeft = 0, moved = false;
  const centre = c => c.offsetLeft + c.offsetWidth / 2 - track.clientWidth / 2;
  const go = i => track.scrollTo({ left: centre(cards[Math.max(0, Math.min(i, cards.length - 1))]), behavior: 'smooth' });
  const mark = () => {
    const gap = c => Math.abs(centre(c) - track.scrollLeft);
    mid = cards.reduce((best, c, i) => gap(c) < gap(cards[best]) ? i : best, 0);
    cards.forEach((c, i) => c.classList.toggle('mid', i === mid));
  };
  track.addEventListener('scroll', mark, { passive: true });
  new ResizeObserver(mark).observe(track);
  flow.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => go(mid + +b.dataset.dir));
  track.onkeydown = e => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) { e.preventDefault(); go(mid + d); }
  };
  track.onpointerdown = e => {
    moved = false;
    if (e.pointerType === 'mouse') { startX = e.clientX; startLeft = track.scrollLeft; }
  };
  addEventListener('pointermove', e => {
    if (startX === null) return;
    if (Math.abs(e.clientX - startX) > 5) { moved = true; track.classList.add('drag'); }
    if (moved) track.scrollLeft = startLeft - (e.clientX - startX);
  });
  addEventListener('pointerup', () => {
    if (startX === null) return;
    startX = null;
    track.classList.remove('drag');
    if (moved) go(mid);
  });
  cards.forEach((c, i) => c.onclick = () => {
    if (moved) return;
    if (i !== mid) return go(i);
    const img = c.querySelector('img');
    Object.assign(box.querySelector('img'), { src: img.src, alt: img.alt });
    box.showModal();
  });
  box.onclick = e => { if (e.target.tagName !== 'IMG') box.close(); };
});
