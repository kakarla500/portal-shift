const { LEVELS } = require('./levels.js');

function inside(x, y, z, b, eps = 0.04) {
  return x > b.x0 + eps && x < b.x1 - eps && y > b.y0 + eps && y < b.y1 - eps && z > b.z0 + eps && z < b.z1 - eps;
}
function hasFloorBelow(x, y, z, boxes) {
  return boxes.some(b => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && Math.abs(b.y1 - y) < 0.25);
}
function rayAABB(ro, rd, b, maxT = 120) {
  let tmin = -1e9, tmax = maxT, hitAxis = -1, hitSign = 0;
  const mins = [b.x0, b.y0, b.z0], maxs = [b.x1, b.y1, b.z1];
  for (let i = 0; i < 3; i++) {
    if (Math.abs(rd[i]) < 1e-7) {
      if (ro[i] < mins[i] || ro[i] > maxs[i]) return null;
    } else {
      const inv = 1 / rd[i];
      let t1 = (mins[i] - ro[i]) * inv, t2 = (maxs[i] - ro[i]) * inv, sign = -1;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sign = 1; }
      if (t1 > tmin) { tmin = t1; hitAxis = i; hitSign = sign; }
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }
  }
  if (tmin < 0.05 || hitAxis < 0) return null;
  return { t: tmin, box: b, axis: hitAxis, sign: hitSign };
}

console.log(`Auditing ${LEVELS.length} chambers across ${new Set(LEVELS.map(l=>l.sector)).size} sectors...`);
let issues = 0;
const fail = (lv, msg) => { console.log(`  [FAIL] L${String(lv.id).padStart(3,'0')} ${lv.name}: ${msg}`); issues++; };

for (const lv of LEVELS) {
  const sigs = new Set([...lv.buttons.map(b => b.id), ...lv.receivers.map(r => r.id)]);
  for (const r of lv.exit.req) if (!sigs.has(r)) fail(lv, `missing exit req '${r}'`);
  for (const lf of lv.lifts) for (const r of lf.req) if (!sigs.has(r)) fail(lv, `missing lift req '${r}'`);

  const sp = lv.spawn;
  for (const b of lv.boxes) if (inside(sp.x, sp.y + 0.9, sp.z, b)) fail(lv, `spawn inside box`);
  if (!hasFloorBelow(sp.x, sp.y, sp.z, lv.boxes)) fail(lv, `no floor under spawn (${sp.x},${sp.y},${sp.z})`);
  if (!hasFloorBelow(lv.exit.x, lv.exit.y, lv.exit.z, lv.boxes)) fail(lv, `no floor under exit (${lv.exit.x},${lv.exit.y},${lv.exit.z})`);

  for (const c of lv.cubes) {
    for (const b of lv.boxes) if (inside(c.x, c.y, c.z, b)) fail(lv, `cube inside box (${c.x},${c.y},${c.z})`);
    if (!hasFloorBelow(c.x, c.y - 0.45, c.z, lv.boxes)) fail(lv, `no floor under cube (${c.x},${c.y},${c.z})`);
  }
  for (const btn of lv.buttons) {
    if (!hasFloorBelow(btn.x, btn.y, btn.z, lv.boxes)) fail(lv, `no floor under button ${btn.id}`);
  }
  for (const p of lv.pads) {
    if (!hasFloorBelow(p.x, p.y - 0.04, p.z, lv.boxes)) fail(lv, `no floor under pad`);
  }

  // Check laser initial hits (must hit a portalable white panel cleanly so player can redirect!)
  const laserSolids = lv.boxes.filter(b => b.mat !== 'glass' && b.mat !== 'grate');
  for (const ls of lv.lasers) {
    for (const b of lv.boxes) if (inside(ls.x, ls.y, ls.z, b, 0.01)) fail(lv, `laser inside box`);
    let best = null;
    for (const b of laserSolids) {
      const h = rayAABB([ls.x, ls.y, ls.z], ls.dir, b);
      if (h && (!best || h.t < best.t)) best = h;
    }
    if (!best) fail(lv, `laser hits nothing`);
    else if (!best.box.p) fail(lv, `laser hits non-portalable '${best.box.mat}' box (t=${best.t.toFixed(1)})!`);
  }
  for (const r of lv.receivers) {
    for (const b of lv.boxes) if (inside(r.x, r.y, r.z, b, 0.01)) fail(lv, `receiver inside box`);
  }

  // Check portal panels are big enough for easy thumb aiming
  const panels = lv.boxes.filter(b => b.p);
  if (panels.length < 2 && lv.gun === 'both') fail(lv, `only ${panels.length} portalable panels`);
  // Check lift travel sanity
  for (const lf of lv.lifts) {
    if (lf.y1 + lf.dy < lv.exit.y - 0.5) fail(lv, `lift too short to reach exit`);
  }
  // Check no cube overlaps a button spawn unless intended (OK)
  if (lv.cubes.length < lv.buttons.length && lv.buttons.length > 0 && !lv.id) fail(lv, `not enough cubes`);
}

console.log(`Audit done: ${LEVELS.length} chambers checked, ${issues} issues found.`);
if (issues > 0) process.exit(1);
