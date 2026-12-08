// ---------- Setup ----------
const svg = document.getElementById('court');
const NS = 'http://www.w3.org/2000/svg';

// Helper: create an SVG element with attributes and add it to a parent
function el(tag, attrs, parent = svg) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  parent.appendChild(e);
  return e;
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---------- Court (NCAA half court, baseline at top, units = feet) ----------
function drawCourt() {
  const g = el('g', {});
  const RIM_Y = 5.25;                       // rim center is 5.25 ft from the baseline

  el('rect', { x: 0, y: 0, width: 50, height: 47, class: 'line' }, g);   // boundary
  el('rect', { x: 19, y: 0, width: 12, height: 19, class: 'line' }, g);  // lane: 12 wide, FT line at 19
  el('circle', { cx: 25, cy: 19, r: 6, class: 'line' }, g);              // free-throw circle
  el('line', { x1: 22, y1: 4, x2: 28, y2: 4, class: 'line' }, g);        // backboard (6 ft wide, 4 ft in)
  el('circle', { cx: 25, cy: RIM_Y, r: 0.75, class: 'line' }, g);        // rim (18" diameter)
  el('path', { d: `M 21 ${RIM_Y} A 4 4 0 0 0 29 ${RIM_Y}`, class: 'line' }, g); // 4 ft restricted arc

  // 3-point line: 22'1.75" arc, corners 21'7.875" from rim center
  const R = 22.146, CORNER = 21.656;
  const yJoin = RIM_Y + Math.sqrt(R * R - CORNER * CORNER);  // where the straight corner meets the arc
  const xL = 25 - CORNER, xR = 25 + CORNER;
  el('path', {
    d: `M ${xL} 0 L ${xL} ${yJoin} A ${R} ${R} 0 0 0 ${xR} ${yJoin} L ${xR} 0`,
    class: 'line'
  }, g);

  el('path', { d: 'M 19 47 A 6 6 0 0 1 31 47', class: 'line' }, g);     // half-court circle
}

// ---------- Players ----------
const players = [
  // Offense in a 5-out look
  { label: '1',  team: 'offense', x: 25, y: 32 },
  { label: '2',  team: 'offense', x: 6,  y: 24 },
  { label: '3',  team: 'offense', x: 44, y: 24 },
  { label: '4',  team: 'offense', x: 4,  y: 4  },
  { label: '5',  team: 'offense', x: 46, y: 4  },
  // Defense, just inside each matchup
  { label: 'X1', team: 'defense', x: 25, y: 28 },
  { label: 'X2', team: 'defense', x: 9,  y: 22 },
  { label: 'X3', team: 'defense', x: 41, y: 22 },
  { label: 'X4', team: 'defense', x: 8,  y: 6  },
  { label: 'X5', team: 'defense', x: 42, y: 6  },
];

function place(p) {
  p.g.setAttribute('transform', `translate(${p.x} ${p.y})`);
}

function drawPlayers() {
  for (const p of players) {
    p.g = el('g', { class: `player ${p.team}` });
    el('circle', { r: 1.2 }, p.g);
    el('text', {}, p.g).textContent = p.label;
    place(p);
    makeDraggable(p);
  }
}

// Convert a mouse/touch position on screen into court feet
function toCourt(evt) {
  const pt = svg.createSVGPoint();
  pt.x = evt.clientX;
  pt.y = evt.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}

function makeDraggable(p) {
  p.g.addEventListener('pointerdown', (e) => {
    svg.appendChild(p.g);                 // bring the dragged player to the front
    p.g.setPointerCapture(e.pointerId);   // keep receiving moves even if the cursor slips off
    const start = toCourt(e);
    const offset = { x: p.x - start.x, y: p.y - start.y };

    const move = (ev) => {
      const c = toCourt(ev);
      p.x = clamp(c.x + offset.x, 0, 50);
      p.y = clamp(c.y + offset.y, 0, 47);
      place(p);
    };
    const up = () => {
      p.g.removeEventListener('pointermove', move);
      p.g.removeEventListener('pointerup', up);
    };
    p.g.addEventListener('pointermove', move);
    p.g.addEventListener('pointerup', up);
  });
}

// ---------- Run ----------
drawCourt();
drawPlayers();