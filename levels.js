/* =========================================================================
   PORTAL SHIFT — 100 Verified Solvable Test Chambers across 6 Sectors
   Sector 1 (01-15): Awakening (Classic Core Onboarding, incl. fixed 4 & 7)
   Sector 2 (16-30): Kinetic Lab (Momentum Flings & Bounce Pad Chains)
   Sector 3 (31-45): Optics Bay (Laser Redirection & Prism Cube Puzzles)
   Sector 4 (46-60): Emancipation (Fizzler Bypass & Multi-Room Relays)
   Sector 5 (61-80): Elevation (Cycling Elevators, Towers & Sky Islands)
   Sector 6 (81-100): Master Aperture (Grand Multi-Mechanic Finales)
   ========================================================================= */

function B(x0, y0, z0, x1, y1, z1, p=false, mat=null, extra=null) {
  if (mat === null) mat = p ? 'white' : 'dark';
  const o = {
    x0: Math.min(x0, x1), y0: Math.min(y0, y1), z0: Math.min(z0, z1),
    x1: Math.max(x0, x1), y1: Math.max(y0, y1), z1: Math.max(z0, z1),
    p: !!p, mat
  };
  if (extra) Object.assign(o, extra);
  return o;
}
function P(x0, y0, z0, x1, y1, z1) { return B(x0,y0,z0,x1,y1,z1, true, 'white'); }
function D(x0, y0, z0, x1, y1, z1) { return B(x0,y0,z0,x1,y1,z1, false, 'dark'); }
function G(x0, y0, z0, x1, y1, z1) { return B(x0,y0,z0,x1,y1,z1, false, 'glass'); }
function Gr(x0, y0, z0, x1, y1, z1) { return B(x0,y0,z0,x1,y1,z1, false, 'grate'); } // Lets portals & lasers pass, blocks player/cubes!
function A(x0, y0, z0, x1, y1, z1) { return B(x0,y0,z0,x1,y1,z1, false, 'accent'); }

function shell(x0, y0, z0, x1, y1, z1, opts={}) {
  const t = 1.0;
  const wp = opts.floorP ?? false, cp = opts.ceilP ?? false;
  const np = opts.northP ?? false, sp = opts.southP ?? false;
  const ep = opts.eastP ?? false, wlp = opts.westP ?? false;
  const floorMat = opts.floorMat ?? (wp ? 'white' : 'floorDark');
  const out = [];
  if (!opts.noFloor) out.push(B(x0-t, y0-t, z0-t, x1+t, y0, z1+t, wp, floorMat));
  out.push(B(x0-t, y1, z0-t, x1+t, y1+t, z1+t, cp, cp ? 'white' : 'dark'));
  out.push(B(x0-t, y0, z0-t, x1+t, y1, z0, np, np ? 'white' : 'dark'));
  out.push(B(x0-t, y0, z1, x1+t, y1, z1+t, sp, sp ? 'white' : 'dark'));
  out.push(B(x0-t, y0, z0, x0, y1, z1, wlp, wlp ? 'white' : 'dark'));
  out.push(B(x1, y0, z0, x1+t, y1, z1, ep, ep ? 'white' : 'dark'));
  return out;
}

function wallPanel(wall, pos, a0, b0, a1, b1) {
  const th = 0.08;
  if (wall === '-Z') return P(a0, b0, pos, a1, b1, pos+th);
  if (wall === '+Z') return P(a0, b0, pos-th, a1, b1, pos);
  if (wall === '-X') return P(pos, b0, a0, pos+th, b1, a1);
  if (wall === '+X') return P(pos-th, b0, a0, pos, b1, a1);
  if (wall === '+Y') return P(a0, pos, b0, a1, pos+th, b1);
  if (wall === '-Y') return P(a0, pos-th, b0, a1, pos, b1);
  return P(a0, b0, pos, a1, b1, pos+th);
}

function makeExit(x, y, z, face, req=[]) {
  return { x, y, z, face, req, open: req.length === 0, progress: req.length === 0 ? 1 : 0 };
}

function seedRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function buildLevels() {
  const L = [];
  const push = (cfg) => {
    cfg.id = L.length + 1;
    cfg.exit.open = cfg.exit.req.length === 0;
    cfg.exit.progress = cfg.exit.open ? 1 : 0;
    cfg.boxes = cfg.boxes || [];
    cfg.cubes = cfg.cubes || [];
    cfg.buttons = cfg.buttons || [];
    cfg.wires = cfg.wires || [];
    cfg.hazards = cfg.hazards || [];
    cfg.fizzlers = cfg.fizzlers || [];
    cfg.pads = cfg.pads || [];
    cfg.lifts = cfg.lifts || [];
    cfg.lasers = cfg.lasers || [];
    cfg.receivers = cfg.receivers || [];
    // Auto ceiling light strips if none provided
    if (!cfg.lights) {
      let minX=999, maxX=-999, minZ=999, maxZ=-999, maxY=0;
      for (const b of cfg.boxes) {
        if (b.mat === 'dark' || b.mat === 'white') {
          minX = Math.min(minX, b.x0); maxX = Math.max(maxX, b.x1);
          minZ = Math.min(minZ, b.z0); maxZ = Math.max(maxZ, b.z1);
          maxY = Math.max(maxY, b.y0);
        }
      }
      const cx = (minX+maxX)/2, cz = (minZ+maxZ)/2;
      const ly = Math.max(5.0, maxY - 0.08);
      const spanZ = Math.max(4, (maxZ - minZ - 5) * 0.45);
      cfg.lights = [
        { x: cx - Math.min(3.5, (maxX-minX)*0.22), y: ly, z: cz - spanZ*0.5, w: 2.8, d: 1.0 },
        { x: cx + Math.min(3.5, (maxX-minX)*0.22), y: ly, z: cz - spanZ*0.5, w: 2.8, d: 1.0 },
        { x: cx, y: ly, z: cz + spanZ*0.5, w: 3.4, d: 1.1 }
      ];
    }
    L.push(cfg);
  };

  // =========================================================================
  // SECTOR 1: AWAKENING (Chambers 01–15) — Classic Core Progression
  // =========================================================================

  // 01 — Awakening (Fixed pre-linked Blue/Orange portals bypass glass)
  push({
    name: "Awakening", zone: "Core", sector: "Awakening", gun: "none",
    hint: "Walk through the Blue portal to cross the glass divider. Pick up the cube (Use/F) and place it on the orange button to open the Exit!",
    spawn: { x: -3.2, y: 0, z: 4.5, yaw: 0 },
    exit: makeExit(4.0, 0, -5.96, '+Z', ['b1']),
    boxes: [
      ...shell(-7, 0, -6, 7, 5.6, 6),
      G(-0.15, 0, -6, 0.15, 5.6, 6),
      wallPanel('-Z', -6, -5.5, 0, -1.5, 3.8),
      wallPanel('-Z', -6, 1.5, 0, 5.5, 3.8),
      wallPanel('+Z', 6, 1.5, 0, 5.5, 3.8),
    ],
    fixedPortals: {
      blue:   { pos: [-3.5, 1.6, -5.9],  normal: [0,0,1],  right: [1,0,0],  up: [0,1,0] },
      orange: { pos: [3.5,  1.6,  5.9],  normal: [0,0,-1], right: [-1,0,0], up: [0,1,0] }
    },
    cubes: [{ x: -3.2, y: 0.45, z: 0.4, type: 'weighted' }],
    buttons: [{ id: 'b1', x: 3.8, y: 0, z: 0.4, radius: 1.15 }],
    wires: [{ id: 'b1', pts: [[3.8,0.03,0.4],[3.8,0.03,-5.8],[4.0,0.03,-5.85]] }]
  });

  // 02 — First Aperture (Blue fixed inside right room, Orange gun unlocked!)
  push({
    name: "First Aperture", zone: "Core", sector: "Awakening", gun: "orange",
    hint: "You have the Orange Portal Gun! Shoot a white wall panel on your side to link with the fixed Blue portal, then bring the cube onto the button.",
    spawn: { x: -4.0, y: 0, z: 5.0, yaw: 0 },
    exit: makeExit(4.5, 0, -6.96, '+Z', ['b1']),
    boxes: [
      ...shell(-8, 0, -7, 8, 5.8, 7),
      G(-0.15, 0, -7, 0.15, 5.8, 7),
      wallPanel('-X', -8, -3.5, 0, 1.5, 4.0),
      wallPanel('+Z', 7, -6.5, 0, -2.0, 4.0),
      wallPanel('-Z', -7, -6.5, 0, -2.0, 4.0),
      wallPanel('+X', 8, -3.5, 0, 2.5, 4.0),
    ],
    fixedPortals: {
      blue: { pos: [7.9, 1.65, -0.5], normal: [-1,0,0], right: [0,0,-1], up: [0,1,0] }
    },
    cubes: [{ x: -4.2, y: 0.45, z: -2.0, type: 'weighted' }],
    buttons: [{ id: 'b1', x: 4.5, y: 0, z: 1.5, radius: 1.15 }],
    wires: [{ id: 'b1', pts: [[4.5,0.03,1.5],[4.5,0.03,-6.8]] }]
  });

  // 03 — Dual Link (Full Dual Portal Gun unlocked!)
  push({
    name: "Dual Link", zone: "Core", sector: "Awakening", gun: "both",
    hint: "Dual Portal Gun unlocked! Fire Blue on your near white wall and Orange on the white wall across the acid pit, then walk straight through.",
    spawn: { x: 0, y: 0, z: 7.5, yaw: 0 },
    exit: makeExit(0, 0, -8.96, '+Z', []),
    boxes: [
      ...shell(-6, -3.5, -9, 6, 6.0, 9, { noFloor: true }),
      D(-6, -1.0, 3.0, 6, 0, 9),
      D(-6, -1.0, -9, 6, 0, -3.0),
      D(-6, -4.5, -3.0, 6, -3.5, 3.0),
      wallPanel('-X', -6, 3.6, 0, 8.2, 4.0),
      wallPanel('+X', 6, 3.6, 0, 8.2, 4.0),
      wallPanel('-X', -6, -8.2, 0, -3.6, 4.0),
      wallPanel('+X', 6, -8.2, 0, -3.6, 4.0),
      wallPanel('-Z', -9, -4.8, 0, -1.8, 4.0),
    ],
    hazards: [{ x0: -6, z0: -3.0, x1: 6, z1: 3.0, y: -3.1 }],
  });

  // 04 — Weight & Balance (COMPLETELY FIXED! Open Security Grate lets you shoot portals straight into the cube vault!)
  push({
    name: "Weight & Balance", zone: "Core", sector: "Awakening", gun: "both",
    hint: "Portals shoot cleanly through the Security Grate! Place Orange on the white wall inside the cube vault, Blue on your wall, grab the cube, and set it on the button.",
    spawn: { x: 2.8, y: 0, z: 7.0, yaw: 0.25 },
    exit: makeExit(2.8, 0, -8.96, '+Z', ['b1']),
    boxes: [
      ...shell(-7, 0, -9, 7, 5.8, 9),
      // Cube vault on West side: Security Grate allows portal shots & sightlines while keeping cube/player sealed!
      D(-7, 0, -3.4, -1.2, 0.9, -3.1),
      Gr(-7, 0.9, -3.4, -1.2, 5.8, -3.1),
      D(-1.5, 0, -3.4, -1.2, 0.9, 2.6),
      Gr(-1.5, 0.9, -3.4, -1.2, 5.8, 2.6), // Shoot right through this grate!
      D(-7, 0, 2.3, -1.2, 0.9, 2.6),
      Gr(-7, 0.9, 2.3, -1.2, 5.8, 2.6),
      // Huge unmistakable portalable panels inside & outside
      wallPanel('-X', -7, -2.8, 0, 2.0, 4.2),   // inside vault (clearly visible through grate!)
      wallPanel('-Z', -9, -6.2, 0, -2.2, 4.2),  // backup north inside-sight wall
      wallPanel('+X', 7, 1.5, 0, 7.2, 4.2),     // main room east
      wallPanel('+X', 7, -6.8, 0, -1.5, 4.2),   // main room north-east
      wallPanel('+Z', 9, -4.5, 0, 4.5, 4.2),    // main room south
    ],
    cubes: [{ x: -4.2, y: 0.45, z: -0.4, type: 'weighted' }],
    buttons: [{ id: 'b1', x: 3.0, y: 0, z: -3.2, radius: 1.15 }],
    wires: [{ id: 'b1', pts: [[3.0,0.03,-3.2],[2.8,0.03,-8.8]] }]
  });

  // 05 — High Shelf
  push({
    name: "High Shelf", zone: "Core", sector: "Awakening", gun: "both",
    hint: "Portal up to the upper balcony to grab the cube, drop it onto the ground floor button, then portal back up to enter the Exit!",
    spawn: { x: 0, y: 0, z: 7.5, yaw: 0 },
    exit: makeExit(0, 4.0, -8.96, '+Z', ['b1']),
    boxes: [
      ...shell(-7, 0, -9, 7, 9.2, 9),
      D(-7, 3.2, -9, 7, 4.0, -4.0),
      A(-7, 3.85, -4.05, 7, 4.02, -3.85),
      wallPanel('-Z', -9, -6.0, 4.0, -2.0, 8.2),
      wallPanel('-Z', -9, 2.0, 4.0, 6.0, 8.2),
      wallPanel('-X', -7, 1.2, 0, 6.8, 4.2),
      wallPanel('+X', 7, 1.2, 0, 6.8, 4.2),
    ],
    cubes: [{ x: -4.5, y: 4.45, z: -6.2, type: 'weighted' }],
    buttons: [{ id: 'b1', x: 0, y: 0, z: 0.5, radius: 1.15 }],
    wires: [{ id: 'b1', pts: [[0,0.03,0.5],[0,0.03,-3.8],[0,4.03,-3.8],[0,4.03,-8.8]] }]
  });

  // 06 — Acid Crossing
  push({
    name: "Acid Crossing", zone: "Core", sector: "Awakening", gun: "both",
    hint: "Portal across the acid pool to grab the cube from the north island, then carry it back through a portal to the starting button.",
    spawn: { x: -5.5, y: 0, z: 6.2, yaw: -0.35 },
    exit: makeExit(5.5, 0, 8.96, '-Z', ['b1']),
    boxes: [
      ...shell(-9, -3.2, -9, 9, 6.6, 9, { noFloor: true }),
      D(-9, -3.6, -9, 9, -3.2, 9),
      D(-9, -1.0, 2.8, -1.8, 0, 9),
      D(1.8, -1.0, 2.8, 9, 0, 9),
      D(-3.8, -1.0, -9, 3.8, 0, -2.4),
      wallPanel('-X', -9, 3.6, 0, 8.2, 4.2),
      wallPanel('+X', 9, 3.6, 0, 8.2, 4.2),
      wallPanel('-Z', -9, -2.5, 0, 2.5, 4.2),
      wallPanel('-Z', -9, -8.2, 0, -4.2, 4.2),
      wallPanel('-Z', -9, 4.2, 0, 8.2, 4.2),
    ],
    hazards: [{ x0: -9, z0: -9, x1: 9, z1: 9, y: -2.9 }],
    cubes: [{ x: 0, y: 0.45, z: -5.5, type: 'weighted' }],
    buttons: [{ id: 'b1', x: -5.5, y: 0, z: 4.5, radius: 1.15 }],
    wires: [{ id: 'b1', pts: [[-5.5,0.03,4.5],[-2.0,0.03,4.5],[-2.0,0.03,8.8],[5.5,0.03,8.8]] }]
  });

  // 07 — Emancipation (COMPLETELY FIXED! Portal shots fly straight THROUGH Fizzlers just like real Portal!)
  push({
    name: "Emancipation", zone: "Core", sector: "Awakening", gun: "both",
    hint: "Walking through the cyan Fizzler dissolves carried cubes — BUT portal shots pass right through it! Shoot Orange onto the bright white panel visible past the Fizzler, Blue beside you, and carry the cube straight through!",
    spawn: { x: 0, y: 0, z: 7.5, yaw: 0 },
    exit: makeExit(4.6, 0, -9.96, '+Z', ['b1']),
    boxes: [
      ...shell(-7, 0, -10, 7, 6.2, 10),
      // Wide doorway filled with Emancipation Grid so you can clearly see & shoot the white panel behind it!
      D(-7, 0, -0.3, -3.0, 6.2, 0.3),
      D(3.0, 0, -0.3, 7, 6.2, 0.3),
      D(-3.0, 4.2, -0.3, 3.0, 6.2, 0.3),
      // HUGE white panel directly ahead across the fizzler doorway!
      wallPanel('-Z', -10, -3.8, 0, 1.8, 4.6),
      // Side white panels in South & North rooms
      wallPanel('-X', -7, 2.0, 0, 8.2, 4.2),
      wallPanel('+X', 7, 2.0, 0, 8.2, 4.2),
      wallPanel('-X', -7, -8.2, 0, -1.8, 4.2),
      wallPanel('+X', 7, -8.2, 0, -1.8, 4.2),
    ],
    fizzlers: [{ x0: -3.0, y0: 0, z0: -0.14, x1: 3.0, y1: 4.2, z1: 0.14, axis: 'z' }],
    cubes: [{ x: 3.8, y: 0.45, z: 4.5, type: 'weighted' }],
    buttons: [{ id: 'b1', x: -3.6, y: 0, z: -5.2, radius: 1.15 }],
    wires: [{ id: 'b1', pts: [[-3.6,0.03,-5.2],[4.6,0.03,-5.2],[4.6,0.03,-9.8]] }]
  });

  // 08 — Two Keys (Security Grate vault so Cube 1 is cleanly portal-accessible!)
  push({
    name: "Two Keys", zone: "Core", sector: "Awakening", gun: "both",
    hint: "Shoot a portal through the west Security Grate to get Cube 1, and portal up to the east alcove for Cube 2!",
    spawn: { x: 0, y: 0, z: 7.5, yaw: 0 },
    exit: makeExit(0, 0, -9.96, '+Z', ['b1', 'b2']),
    boxes: [
      ...shell(-8, 0, -10, 8, 8.2, 10),
      // West vault with Security Grate
      D(-4.0, 0, -2.0, -3.7, 0.9, 4.5),
      Gr(-4.0, 0.9, -2.0, -3.7, 4.8, 4.5),
      D(-8.0, 0, -2.0, -3.7, 0.9, -1.7),
      Gr(-8.0, 0.9, -2.0, -3.7, 4.8, -1.7),
      D(-8.0, 0, 4.2, -3.7, 0.9, 4.5),
      Gr(-8.0, 0.9, 4.2, -3.7, 4.8, 4.5),
      // East raised alcove
      D(3.5, 3.2, -4.0, 8, 4.0, 4.0),
      A(3.42, 3.85, -4.0, 3.58, 4.02, 4.0),
      wallPanel('-X', -8, -1.5, 0, 3.8, 4.2),
      wallPanel('+X', 8, -2.8, 4.0, 2.8, 7.8),
      wallPanel('-Z', -10, -6.8, 0, -2.6, 4.2),
      wallPanel('-Z', -10, 2.6, 0, 6.8, 4.2),
      wallPanel('+Z', 10, -3.5, 0, 3.5, 4.2),
    ],
    cubes: [
      { x: -6.0, y: 0.45, z: 1.2, type: 'weighted' },
      { x: 5.8, y: 4.45, z: 0.0, type: 'weighted' }
    ],
    buttons: [
      { id: 'b1', x: -3.2, y: 0, z: -6.0, radius: 1.15 },
      { id: 'b2', x: 3.2, y: 0, z: -6.0, radius: 1.15 }
    ],
    wires: [
      { id: 'b1', pts: [[-3.2,0.03,-6.0],[-3.2,0.03,-9.8],[-0.6,0.03,-9.8]] },
      { id: 'b2', pts: [[3.2,0.03,-6.0],[3.2,0.03,-9.8],[0.6,0.03,-9.8]] }
    ]
  });

  // 09 — Terminal Velocity (First Momentum Fling!)
  push({
    name: "Terminal Velocity", zone: "Core", sector: "Awakening", gun: "both",
    hint: "Place Blue on the floor panel below, Orange on the high South wall behind you — jump down into Blue to FLING across the acid canyon!",
    spawn: { x: 0, y: 5.0, z: 8.5, yaw: 0 },
    exit: makeExit(0, 0, -11.96, '+Z', []),
    boxes: [
      ...shell(-6.5, -2.6, -12, 6.5, 11.2, 12, { noFloor: true }),
      D(-6.5, -3.2, -12, 6.5, -2.6, 12),
      D(-6.5, 4.0, 5.8, 6.5, 5.0, 12),
      A(-6.5, 4.85, 5.72, 6.5, 5.02, 5.88),
      D(-4.2, -1.0, 0.2, 4.2, 0, 4.4),
      D(-6.5, -1.0, -12, 6.5, 0, -6.2),
      A(-6.5, -0.1, -6.28, 6.5, 0.02, -6.12),
      wallPanel('+Y', 0, -1.8, 0.6, 1.8, 4.0),
      wallPanel('+Z', 12, -2.5, 5.4, 2.5, 10.0),
      wallPanel('-Z', -12, -5.8, 0, -2.6, 4.0),
      wallPanel('-Z', -12, 2.6, 0, 5.8, 4.0),
    ],
    hazards: [{ x0: -6.5, z0: -12, x1: 6.5, z1: 12, y: -2.2 }],
  });

  // 10 — Bounce Matrix
  push({
    name: "Bounce Matrix", zone: "Core", sector: "Awakening", gun: "both",
    hint: "Ride the glowing cyan Launch Pad onto the upper catwalk, drop the cube onto the button below, then launch up to the Exit!",
    spawn: { x: 0, y: 0, z: 8.0, yaw: 0 },
    exit: makeExit(5.0, 5.0, -9.96, '+Z', ['b1']),
    boxes: [
      ...shell(-8, 0, -10, 8, 10.8, 10),
      D(-8, 4.2, -10, -2.5, 5.0, -3.0),
      D(2.5, 4.2, -10, 8, 5.0, -3.0),
      D(-2.5, 4.2, -10, 2.5, 5.0, -6.0),
      A(-8, 4.85, -3.08, -2.5, 5.02, -2.92),
      A(2.5, 4.85, -3.08, 8, 5.02, -2.92),
      wallPanel('-Z', -10, -7.2, 5.0, -3.5, 9.0),
      wallPanel('-X', -8, 1.5, 0, 6.8, 4.0),
      wallPanel('+X', 8, 1.5, 0, 6.8, 4.0),
      wallPanel('+X', 8, -8.8, 5.0, -4.2, 9.0),
    ],
    pads: [
      { x: -5.2, y: 0.04, z: 4.5, vx: 0, vy: 16.5, vz: -7.5 },
      { x: 5.2, y: 0.04, z: 4.5, vx: 0, vy: 16.5, vz: -7.5 }
    ],
    cubes: [{ x: -5.2, y: 5.45, z: -6.5, type: 'weighted' }],
    buttons: [{ id: 'b1', x: 0, y: 0, z: -1.5, radius: 1.15 }],
    wires: [{ id: 'b1', pts: [[0,0.03,-1.5],[5.0,0.03,-1.5],[5.0,5.03,-3.0],[5.0,5.03,-9.8]] }]
  });

  // 11 — Light Beam (Laser through Portal!)
  push({
    name: "Light Beam", zone: "Core", sector: "Awakening", gun: "both",
    hint: "Shoot Blue where the red laser strikes the East white panel, and Orange across from the Receiver to bend the laser right into it!",
    spawn: { x: 0, y: 0, z: 7.0, yaw: 0 },
    exit: makeExit(0, 0, -8.96, '+Z', ['r1']),
    boxes: [
      ...shell(-8, 0, -9, 8, 5.8, 9),
      G(-4.0, 0, -0.15, 4.0, 5.8, 0.15),
      wallPanel('+X', 8, -6.5, 0, -1.5, 4.2),
      wallPanel('+X', 8, 1.5, 0, 6.5, 4.2),
      wallPanel('-X', -8, -6.5, 0, -1.5, 4.2),
      wallPanel('-Z', -9, -6.5, 0, -3.0, 4.0),
      wallPanel('-Z', -9, 3.0, 0, 6.5, 4.0),
    ],
    lasers: [{ id: 'l1', x: -7.9, y: 1.5, z: -4.0, dir: [1,0,0] }],
    receivers: [{ id: 'r1', x: -7.9, y: 1.5, z: 4.0, face: '+X' }],
    wires: [{ id: 'r1', pts: [[-7.86,0.04,4.0],[-7.86,0.04,-8.8],[0,0.04,-8.8]] }]
  });

  // 12 — Prism Twist (Laser Redirector Prism Cube!)
  push({
    name: "Prism Twist", zone: "Core", sector: "Awakening", gun: "both",
    hint: "Pick up the crystal Prism Cube (Use/F), stand in the laser path, aim toward the South Receiver (use Rotate on mobile or face it), and set it down!",
    spawn: { x: 0, y: 0, z: 7.2, yaw: 0 },
    exit: makeExit(4.5, 0, -8.96, '+Z', ['r1']),
    boxes: [
      ...shell(-8, 0, -9, 8, 5.8, 9),
      D(-2.0, 0, -3.0, 2.0, 5.8, 1.0),
      wallPanel('-X', -8, 1.5, 0, 6.8, 4.0),
      wallPanel('+X', 8, -6.8, 0, -1.5, 4.0),
      wallPanel('-Z', -9, -6.5, 0, -2.5, 4.0),
    ],
    lasers: [{ id: 'l1', x: -7.9, y: 0.65, z: -4.8, dir: [1,0,0] }],
    receivers: [{ id: 'r1', x: -4.5, y: 0.65, z: 8.9, face: '-Z' }],
    cubes: [{ x: 3.5, y: 0.45, z: 3.0, type: 'prism', yaw: Math.PI }],
    wires: [{ id: 'r1', pts: [[-4.5,0.04,8.8],[-4.5,0.04,4.5],[4.5,0.04,4.5],[4.5,0.04,-8.8]] }]
  });

  // 13 — The Elevator
  push({
    name: "The Elevator", zone: "Core", sector: "Awakening", gun: "both",
    hint: "Portal to the west shelf for the cube and place it on the button — the cycling elevator lift will carry you up to the Exit balcony!",
    spawn: { x: 0, y: 0, z: 8.5, yaw: 0 },
    exit: makeExit(0, 5.2, -10.96, '+Z', []),
    boxes: [
      ...shell(-8, 0, -11, 8, 10.6, 11),
      D(-8, 4.4, -11, 8, 5.2, -5.5),
      A(-8, 5.05, -5.58, 8, 5.22, -5.42),
      D(-8, 2.8, 0.5, -4.0, 3.5, 5.5),
      wallPanel('-X', -8, 1.0, 3.5, 5.2, 7.6),
      wallPanel('+X', 8, 1.8, 0, 7.2, 4.0),
      wallPanel('-Z', -11, -6.5, 0, -3.2, 4.0),
    ],
    cubes: [{ x: -6.0, y: 3.95, z: 3.0, type: 'weighted' }],
    buttons: [{ id: 'b1', x: 4.5, y: 0, z: -1.5, radius: 1.15 }],
    lifts: [{ id: 'lift1', req: ['b1'], x0: -2.0, y0: -0.4, z0: -4.8, x1: 2.0, y1: 0.0, z1: -1.2, dy: 5.2, speed: 3.0 }],
    wires: [{ id: 'b1', pts: [[4.5,0.03,-1.5],[2.0,0.03,-1.5],[2.0,0.03,-3.0]] }]
  });

  // 14 — Vertical Shaft
  push({
    name: "Vertical Shaft", zone: "Core", sector: "Awakening", gun: "both",
    hint: "Climb all three tiers using the Launch Pad and wall portals to reach the top sky-deck Exit!",
    spawn: { x: 0, y: 0, z: 4.5, yaw: 0 },
    exit: makeExit(0, 10.0, -7.96, '+Z', []),
    boxes: [
      ...shell(-7, 0, -8, 7, 15.6, 8),
      D(2.0, 3.0, -8, 7, 3.8, 0),
      A(1.92, 3.65, -8, 2.08, 3.82, 0),
      D(-7, 6.4, -2.0, -2.0, 7.2, 6.5),
      A(-2.08, 7.05, -2.0, -1.92, 7.22, 6.5),
      D(-7, 9.2, -8, 7, 10.0, -3.5),
      A(-7, 9.85, -3.58, 7, 10.02, -3.42),
      wallPanel('+X', 7, -6.5, 3.8, -1.2, 7.6),
      wallPanel('-X', -7, -0.5, 7.2, 5.0, 11.0),
      wallPanel('-Z', -8, -6.2, 10.0, -2.6, 14.0),
      wallPanel('+Z', 8, -2.5, 0, 2.5, 4.2),
    ],
    pads: [{ x: -4.2, y: 0.04, z: -4.2, vx: 6.0, vy: 15.2, vz: 0 }],
  });

  // 15 — Core Finale
  push({
    name: "Core Finale", zone: "Core", sector: "Awakening", gun: "both",
    hint: "Portal past the fizzler with the cubes, bounce to the upper deck, activate the button with the Weighted Cube, and redirect the laser into the Receiver!",
    spawn: { x: 0, y: 0, z: 10.5, yaw: 0 },
    exit: makeExit(0, 4.0, -11.96, '+Z', ['b1', 'r1']),
    boxes: [
      ...shell(-10, -2.6, -12, 10, 10.8, 12, { noFloor: true }),
      D(-10, -3.2, -12, 10, -2.6, 12),
      D(-10, -1.0, 4.5, 10, 0, 12),
      D(-4.5, -1.0, -3.5, 4.5, 0, 3.5),
      D(-10, 3.2, -12, 10, 4.0, -5.5),
      A(-10, 3.85, -5.58, 10, 4.02, -5.42),
      D(-10, 0, 4.3, -2.8, 4.4, 4.7),
      D(2.8, 0, 4.3, 10, 4.4, 4.7),
      D(-2.8, 4.0, 4.3, 2.8, 4.4, 4.7),
      wallPanel('-X', -10, 6.0, 0, 10.2, 4.0),
      wallPanel('+X', 10, 6.0, 0, 10.2, 4.0),
      wallPanel('-X', -10, -10.8, 4.0, -6.2, 8.2),
      wallPanel('+X', 10, -10.8, 4.0, -6.2, 8.2),
      wallPanel('-Z', -12, -8.5, 4.0, -4.5, 8.2),
      wallPanel('-Z', -12, 4.5, 4.0, 8.5, 8.2),
    ],
    hazards: [{ x0: -10, z0: -12, x1: 10, z1: 4.5, y: -2.2 }],
    fizzlers: [{ x0: -2.8, y0: 0, z0: 4.38, x1: 2.8, y1: 4.0, z1: 4.62, axis: 'z' }],
    pads: [{ x: 0, y: 0.04, z: 0.0, vx: 0, vy: 16.0, vz: -8.5 }],
    lasers: [{ id: 'l1', x: -9.9, y: 5.5, z: -9.2, dir: [1,0,0] }],
    receivers: [{ id: 'r1', x: 9.9, y: 5.5, z: -6.8, face: '-X' }],
    cubes: [
      { x: 6.5, y: 0.45, z: 8.5, type: 'weighted' },
      { x: -6.5, y: 0.45, z: 8.5, type: 'prism', yaw: 0 }
    ],
    buttons: [{ id: 'b1', x: -6.5, y: 4.0, z: -8.5, radius: 1.15 }],
    wires: [
      { id: 'b1', pts: [[-6.5,4.03,-8.5],[-6.5,4.03,-11.8],[-0.6,4.03,-11.8]] },
      { id: 'r1', pts: [[9.8,4.03,-6.8],[9.8,4.03,-11.8],[0.6,4.03,-11.8]] }
    ]
  });

  // =========================================================================
  // SECTOR 2: KINETIC LAB (Chambers 16–30) — Momentum Flings & Bounce Chains
  // =========================================================================
  const kineticNames = [
    "Double Fling", "Velocity Arc", "Springboard", "Pit Vault", "Pendulum Leap",
    "Thermal Drop", "Slingshot Run", "Overdrive", "Sky Leap", "Recoil Gate",
    "Apex Jump", "Momentum Well", "Vector Shift", "Gravity Swing", "Kinetic Core"
  ];
  for (let i = 0; i < 15; i++) {
    const r = seedRand(200 + i * 37);
    const W = 7.0 + Math.floor(r() * 3.5);
    const hasCube = i % 2 === 1;
    const hasPad = i % 3 !== 0;
    const dropH = 4.5 + (i % 4) * 1.2;
    const exitH = i % 2 === 0 ? dropH : 4.0 + (i % 3);
    const gap1 = 6.0 + (i % 3) * 1.2;
    const Lz = 12 + (i % 4) * 2.0;
    const btnX = (r() > 0.5 ? 1 : -1) * (W - 3.2);
    const exX = i % 3 === 0 ? 0 : (i % 3 === 1 ? W - 4.0 : -(W - 4.0));
    const midY = (i % 3 === 0) ? 0 : 2.0;
    const boxes = [
      ...shell(-W, -3.2, -Lz, W, Math.max(dropH, exitH) + 6.8, Lz, { noFloor: true }),
      D(-W, -3.8, -Lz, W, -3.2, Lz),
      // South start deck
      D(-W, dropH - 1.0, Lz - 5.5, W, dropH, Lz),
      A(-W, dropH - 0.15, Lz - 5.58, W, dropH + 0.02, Lz - 5.42),
      // Low launch island with floor portal panel
      D(-4.0, -1.0, 2.0, 4.0, 0, 6.2),
      wallPanel('+Y', 0, -2.0, 2.4, 2.0, 5.8),
      // Mid crossing deck
      D(-W, midY - 1.0, -gap1 + 1.5, W, midY, -gap1 + 5.8),
      // Far North exit deck
      D(-W, exitH - 1.0, -Lz, W, exitH, -Lz + 5.8),
      A(-W, exitH - 0.15, -Lz + 5.72, W, exitH + 0.02, -Lz + 5.88),
      // High launch wall + flanking white panels
      wallPanel('+Z', Lz, -2.8, dropH + 0.2, 2.8, dropH + 4.8),
      wallPanel('-Z', -Lz, -W + 0.8, exitH, -W + 4.8, exitH + 4.2),
      wallPanel('-Z', -Lz, W - 4.8, exitH, W - 0.8, exitH + 4.2),
      wallPanel('-X', -W, -2.2, midY, 2.4, midY + 4.2),
      wallPanel('+X', W, -2.2, midY, 2.4, midY + 4.2),
    ];
    const req = hasCube ? ['b1'] : [];
    const pads = hasPad ? [{ x: i%2===0 ? -2.2 : 2.2, y: midY + 0.04, z: -gap1 + 3.6, vx: 0, vy: 16.5, vz: -10.5 }] : [];
    const cubes = hasCube ? [{ x: -btnX, y: dropH + 0.45, z: Lz - 2.6, type: 'weighted' }] : [];
    const buttons = hasCube ? [{ id: 'b1', x: btnX, y: exitH, z: -Lz + 3.0, radius: 1.15 }] : [];
    const wires = hasCube ? [{ id: 'b1', pts: [[btnX, exitH+0.03, -Lz+3.0],[btnX, exitH+0.03, -Lz+0.2],[exX, exitH+0.03, -Lz+0.2]] }] : [];
    push({
      name: kineticNames[i], zone: "Bonus", sector: "Kinetic Lab", gun: "both",
      hint: hasCube
        ? "Drop into a floor portal or hit the cyan Launch Pad to soar across the acid canyon — carry the cube onto the upper button to unlock the Exit!"
        : "Place Blue on the floor panel below and Orange on a high wall panel. Jump down into Blue to fling over the acid chasm!",
      spawn: { x: 0, y: dropH, z: Lz - 2.2, yaw: 0 },
      exit: makeExit(exX, exitH, -Lz + 0.04, '+Z', req),
      boxes,
      hazards: [{ x0: -W, z0: -Lz, x1: W, z1: Lz, y: -2.6 }],
      pads, cubes, buttons, wires
    });
  }

  // =========================================================================
  // SECTOR 3: OPTICS BAY (Chambers 31–45) — Lasers & Prism Redirection
  // =========================================================================
  const opticsNames = [
    "Portal Relay", "Refraction", "Twin Beam", "Glass Corridor", "Prism Gate",
    "Split Focus", "Mirror Deck", "Cross Optics", "Spectrum Lock", "Beam Bridge",
    "Laser Vault", "Corner Bounce", "Phase Lens", "Tri-Prism", "Optics Core"
  ];
  for (let i = 0; i < 15; i++) {
    const r = seedRand(500 + i * 41);
    const W = 8.5 + (i % 3);
    const Lz = 10 + (i % 3) * 1.5;
    const useButton = i % 3 === 2;
    const usePrism = i % 2 === 1;
    const zLaser = -5.0 + (i % 3) * 1.2;
    const zRecv = 3.5 + (i % 2) * 1.5;
    const boxes = [
      ...shell(-W, 0, -Lz, W, 6.4, Lz),
      // Security grate vault or central steel baffle (never blocks initial laser onto white panel!)
      D(-1.8, 0, -1.8, 1.8, 6.4, 1.8),
      // Grate divider splitting north laser corridor from south receiver bay
      Gr(-W, 0, -0.2, -1.8, 6.4, 0.2),
      Gr(1.8, 0, -0.2, W, 6.4, 0.2),
      // Clear white panels covering laser hit & opposite receiver!
      wallPanel('+X', W, zLaser - 2.4, 0, zLaser + 2.4, 4.4),
      wallPanel('+X', W, zRecv - 2.4, 0, zRecv + 2.4, 4.4),
      wallPanel('-X', -W, zLaser - 2.4, 0, zLaser + 2.4, 4.4),
      wallPanel('-Z', -Lz, -W + 1.0, 0, -2.5, 4.2),
      wallPanel('-Z', -Lz, 2.5, 0, W - 1.0, 4.2),
    ];
    const req = useButton ? ['r1', 'b1'] : ['r1'];
    const cubes = [];
    if (usePrism) cubes.push({ x: -W + 3.2, y: 0.45, z: 5.5, type: 'prism', yaw: 0 });
    if (useButton) cubes.push({ x: W - 3.2, y: 0.45, z: 5.5, type: 'weighted' });
    const buttons = useButton ? [{ id: 'b1', x: W - 3.5, y: 0, z: -Lz + 3.2, radius: 1.15 }] : [];
    const wires = [
      { id: 'r1', pts: [[-W+0.1, 0.04, zRecv], [-W+0.1, 0.04, -Lz+0.2], [0, 0.04, -Lz+0.2]] }
    ];
    if (useButton) wires.push({ id: 'b1', pts: [[W-3.5, 0.04, -Lz+3.2], [0.6, 0.04, -Lz+3.2], [0.6, 0.04, -Lz+0.2]] });
    push({
      name: opticsNames[i], zone: "Bonus", sector: "Optics Bay", gun: "both",
      hint: usePrism
        ? "Shoot portals cleanly through the Security Grate! Route the red laser using your portals (or Prism Cube) straight into the Receiver!"
        : "Shoot Blue where the red laser strikes the East white wall panel, and Orange across from the Receiver on the West wall!",
      spawn: { x: (r()>0.5?1:-1)*3.6, y: 0, z: Lz - 2.6, yaw: 0 },
      exit: makeExit(0, 0, -Lz + 0.04, '+Z', req),
      boxes,
      lasers: [{ id: 'l1', x: -W + 0.1, y: 1.5, z: zLaser, dir: [1,0,0] }],
      receivers: [{ id: 'r1', x: -W + 0.1, y: 1.5, z: zRecv, face: '+X' }],
      cubes, buttons, wires
    });
  }

  // =========================================================================
  // SECTOR 4: EMANCIPATION (Chambers 46–60) — Fizzler Bypass & Cube Relays
  // =========================================================================
  const fizzNames = [
    "Grid Runner", "Split Vault", "Dual Barrier", "Null Field", "Clean Room",
    "Vapor Lock", "Airlock Relay", "Cross Fizz", "Bypass Loop", "Sterile Bay",
    "Cube Smuggle", "Twin Grids", "Shield Wall", "Reset Gate", "Null Core"
  ];
  for (let i = 0; i < 15; i++) {
    const W = 7.5 + (i % 3);
    const Lz = 11 + (i % 3) * 1.5;
    const twoCubes = i % 3 === 1;
    const exX = i % 2 === 0 ? 4.2 : -4.2;
    const boxes = [
      ...shell(-W, 0, -Lz, W, 6.4, Lz),
      // Wide fizzler wall across z=0 (portals shoot straight THROUGH it!)
      D(-W, 0, -0.25, -3.2, 6.4, 0.25),
      D(3.2, 0, -0.25, W, 6.4, 0.25),
      D(-3.2, 4.2, -0.25, 3.2, 6.4, 0.25),
      // Big unmistakable white panel directly visible through fizzler!
      wallPanel('-Z', -Lz, -3.8, 0, 3.8, 4.6),
      wallPanel('-X', -W, 2.0, 0, Lz - 2.0, 4.2),
      wallPanel('+X', W, 2.0, 0, Lz - 2.0, 4.2),
      wallPanel('-X', -W, -Lz + 2.0, 0, -2.0, 4.2),
      wallPanel('+X', W, -Lz + 2.0, 0, -2.0, 4.2),
    ];
    // Optional second fizzler on upper/offset chamber!
    const fizzlers = [{ x0: -3.2, y0: 0, z0: -0.14, x1: 3.2, y1: 4.2, z1: 0.14, axis: 'z' }];
    if (i % 4 === 2) {
      boxes.push(D(-W, 0, -6.2, -2.8, 6.4, -5.8));
      boxes.push(D(2.8, 0, -6.2, W, 6.4, -5.8));
      boxes.push(D(-2.8, 4.2, -6.2, 2.8, 6.4, -5.8));
      fizzlers.push({ x0: -2.8, y0: 0, z0: -6.12, x1: 2.8, y1: 4.2, z1: -5.88, axis: 'z' });
    }
    const cubes = [{ x: -exX, y: 0.45, z: 5.5, type: 'weighted' }];
    const buttons = [{ id: 'b1', x: -exX, y: 0, z: -Lz + 3.0, radius: 1.15 }];
    const wires = [{ id: 'b1', pts: [[-exX, 0.03, -Lz+3.0], [exX, 0.03, -Lz+3.0], [exX, 0.03, -Lz+0.2]] }];
    const req = ['b1'];
    if (twoCubes) {
      cubes.push({ x: exX, y: 0.45, z: 5.5, type: 'weighted' });
      buttons.push({ id: 'b2', x: 0, y: 0, z: -Lz + 3.0, radius: 1.15 });
      wires.push({ id: 'b2', pts: [[0, 0.03, -Lz+3.0], [0, 0.03, -Lz+0.2], [exX, 0.03, -Lz+0.2]] });
      req.push('b2');
    }
    push({
      name: fizzNames[i], zone: "Bonus", sector: "Emancipation", gun: "both",
      hint: "Remember: Portal shots pass RIGHT THROUGH cyan Fizzlers! Link a portal behind the Fizzler to carry your cube safely onto the button.",
      spawn: { x: 0, y: 0, z: Lz - 2.4, yaw: 0 },
      exit: makeExit(exX, 0, -Lz + 0.04, '+Z', req),
      boxes, fizzlers, cubes, buttons, wires
    });
  }

  // =========================================================================
  // SECTOR 5: ELEVATION (Chambers 61–80) — Lifts, Towers & Sky Islands
  // =========================================================================
  const elevNames = [
    "Sky Drop", "Lift Off", "Twin Towers", "Ascent", "Helix Shaft",
    "High Rise", "Atrium Lift", "Suspended", "Cloud Deck", "Piston Run",
    "Counterweight", "Skybridge", "Verticality", "Crane Bay", "Hoist Core",
    "Spire Jump", "Float Array", "Upper Vault", "Zenith", "Stratos"
  ];
  for (let i = 0; i < 20; i++) {
    const W = 8.5 + (i % 3);
    const Lz = 11.5 + (i % 4);
    const H1 = 4.2 + (i % 3) * 0.8;
    const isIsland = i % 2 === 0;
    const boxes = [
      ...shell(-W, -3.4, -Lz, W, H1 + 7.4, Lz, { noFloor: true }),
      D(-W, -4.0, -Lz, W, -3.4, Lz),
      // South command deck
      D(-W, -1.0, Lz - 5.5, W, 0, Lz),
      // Side cube wing
      D(-W, H1 - 1.8, -2.5, -W + 4.0, H1 - 0.8, 3.5),
      // North high exit deck
      D(-W, H1 - 1.0, -Lz, W, H1, -Lz + 5.8),
      A(-W, H1 - 0.15, -Lz + 5.72, W, H1 + 0.02, -Lz + 5.88),
      wallPanel('-X', -W, -2.0, H1 - 0.8, 3.0, H1 + 3.6),
      wallPanel('+X', W, Lz - 5.0, 0, Lz - 0.8, 4.2),
      wallPanel('-X', -W, Lz - 5.0, 0, Lz - 0.8, 4.2),
      wallPanel('-Z', -Lz, -W + 1.0, H1, -W + 5.0, H1 + 4.2),
      wallPanel('-Z', -Lz, W - 5.0, H1, W - 1.0, H1 + 4.2),
    ];
    const pads = [];
    const lifts = [];
    const buttons = [{ id: 'b1', x: W - 3.6, y: 0, z: Lz - 2.6, radius: 1.15 }];
    const cubes = [{ x: -W + 2.0, y: H1 - 0.35, z: 0.5, type: 'weighted' }];
    const wires = [{ id: 'b1', pts: [[W-3.6, 0.03, Lz-2.6], [0, 0.03, Lz-2.6], [0, 0.03, -Lz+6.0]] }];
    if (isIsland) {
      boxes.push(D(-3.4, -1.0, -2.2, 3.4, 0, 2.8));
      pads.push({ x: 0, y: 0.04, z: 0.3, vx: 0, vy: 17.5, vz: -9.5 });
      boxes.push(D(-W, -1.0, 2.8, W, 0, Lz - 5.5)); // easy step to center island
      lifts.push({ id: 'lf', req: ['b1'], x0: -2.0, y0: -0.4, z0: -Lz + 6.0, x1: 2.0, y1: 0.0, z1: -2.4, dy: H1, speed: 3.2 });
    } else {
      lifts.push({ id: 'lf', req: ['b1'], x0: -2.2, y0: -0.4, z0: -Lz + 6.0, x1: 2.2, y1: 0.0, z1: Lz - 5.6, dy: H1, speed: 3.4 });
    }
    const needUpperBtn = i % 3 === 1;
    const req = needUpperBtn ? ['b2'] : [];
    if (needUpperBtn) {
      buttons.push({ id: 'b2', x: -W + 3.6, y: H1, z: -Lz + 3.0, radius: 1.15 });
      cubes.push({ x: W - 3.6, y: H1 + 0.45, z: -Lz + 3.0, type: 'weighted' });
      wires.push({ id: 'b2', pts: [[-W+3.6, H1+0.03, -Lz+3.0], [0, H1+0.03, -Lz+0.2]] });
    }
    push({
      name: elevNames[i], zone: "Bonus", sector: "Elevation", gun: "both",
      hint: "Portal to the west wing for the cube, drop it on the south button to activate the cycling elevator lift, and ride up to the sky-deck Exit!",
      spawn: { x: 0, y: 0, z: Lz - 2.2, yaw: 0 },
      exit: makeExit(0, H1, -Lz + 0.04, '+Z', req),
      boxes,
      hazards: [{ x0: -W, z0: -Lz, x1: W, z1: Lz, y: -2.8 }],
      pads, lifts, cubes, buttons, wires
    });
  }

  // =========================================================================
  // SECTOR 6: MASTER APERTURE (Chambers 81–100) — Grand Synthesis Finales!
  // =========================================================================
  const masterNames = [
    "Synthesis I", "Fusion Gate", "Tri-Lock", "Iron Helix", "Quantum Pit",
    "Optic Vault", "Zero Point", "Aperture IX", "Flux Matrix", "Prime Core",
    "Prism Forge", "Void Leap", "Null Horizon", "Echo Chamber", "Delta Lift",
    "Aegis Vault", "Cyber Relay", "Singularity", "Final Test", "Omega Core"
  ];
  for (let i = 0; i < 20; i++) {
    const W = 10.0 + (i % 3);
    const Lz = 14.0 + (i % 2) * 1.5;
    const H1 = 5.0 + (i % 3) * 0.6;
    const isOmega = i === 19;
    const zLaser = -10.5;
    const zRecv = -7.8;
    const boxes = [
      ...shell(-W, -3.2, -Lz, W, H1 + 7.2, Lz, { noFloor: true }),
      D(-W, -3.8, -Lz, W, -3.2, Lz),
      // South command deck
      D(-W, -1.0, 6.2, W, 0, Lz),
      // Center bounce island
      D(-3.6, -1.0, -2.8, 3.6, 0, 3.0),
      // West & East high wings
      D(-W, H1 - 2.4, -3.2, -5.2, H1 - 1.4, 3.2),
      D(5.2, H1 - 2.4, -3.2, W, H1 - 1.4, 3.2),
      // Master North Balcony
      D(-W, H1 - 1.0, -Lz, W, H1, -Lz + 6.8),
      A(-W, H1 - 0.15, -Lz + 6.72, W, H1 + 0.02, -Lz + 6.88),
      // Fizzler archway along south deck edge (portal shots pass right through!)
      D(-W, 0, 6.0, -3.0, 4.4, 6.4),
      D(3.0, 0, 6.0, W, 4.4, 6.4),
      D(-3.0, 4.0, 6.0, 3.0, 4.4, 6.4),
      // Generous portalable panels across every deck
      wallPanel('-X', -W, 7.6, 0, Lz - 1.8, 4.2),
      wallPanel('+X', W, 7.6, 0, Lz - 1.8, 4.2),
      wallPanel('-X', -W, -Lz + 1.0, H1, -Lz + 6.0, H1 + 4.4),
      wallPanel('+X', W, -Lz + 1.0, H1, -Lz + 6.0, H1 + 4.4),
      wallPanel('-Z', -Lz, -W + 1.0, H1, -W + 5.2, H1 + 4.4),
      wallPanel('-Z', -Lz, W - 5.2, H1, W - 1.0, H1 + 4.4),
    ];
    const req = isOmega ? ['b1', 'b2', 'r1'] : ['b1', 'r1'];
    const buttons = [{ id: 'b1', x: -W + 3.4, y: H1, z: -Lz + 3.4, radius: 1.15 }];
    const cubes = [
      { x: -6.5, y: 0.45, z: 10.5, type: 'weighted' },
      { x: 0, y: 0.45, z: 10.2, type: 'prism', yaw: 0 }
    ];
    const wires = [
      { id: 'b1', pts: [[-W+3.4, H1+0.03, -Lz+3.4], [-W+3.4, H1+0.03, -Lz+0.2], [-0.8, H1+0.03, -Lz+0.2]] },
      { id: 'r1', pts: [[W-0.15, H1+0.03, zRecv], [W-0.15, H1+0.03, -Lz+0.2], [0.8, H1+0.03, -Lz+0.2]] }
    ];
    if (isOmega) {
      buttons.push({ id: 'b2', x: W - 3.4, y: H1, z: -Lz + 3.4, radius: 1.15 });
      cubes.push({ x: 6.5, y: 0.45, z: 10.5, type: 'weighted' });
      wires.push({ id: 'b2', pts: [[W-3.4, H1+0.03, -Lz+3.4], [W-3.4, H1+0.03, -Lz+0.2], [0.4, H1+0.03, -Lz+0.2]] });
    }
    push({
      name: masterNames[i], zone: "Master", sector: "Master Aperture", gun: "both",
      hint: isOmega
        ? "CHAMBER 100 — THE OMEGA CORE! Route portals past the fizzler, place both Weighted Cubes on the twin sky-deck buttons, and bend the red laser into the Receiver!"
        : "Master Chamber! Shoot portals past the Fizzler to carry cubes to the upper deck, activate the button, and bend the laser into the Receiver!",
      spawn: { x: 0, y: 0, z: Lz - 2.0, yaw: 0 },
      exit: makeExit(0, H1, -Lz + 0.04, '+Z', req),
      boxes,
      hazards: [{ x0: -W, z0: -Lz, x1: W, z1: 6.2, y: -2.6 }],
      fizzlers: [{ x0: -3.0, y0: 0, z0: 6.08, x1: 3.0, y1: 4.0, z1: 6.32, axis: 'z' }],
      pads: [{ x: 0, y: 0.04, z: 0.1, vx: 0, vy: 18.2, vz: -9.8 }],
      lifts: [{ id: 'lfM', req: ['b1'], x0: -2.0, y0: -0.4, z0: -Lz + 7.0, x1: 2.0, y1: 0.0, z1: -3.0, dy: H1, speed: 3.4 }],
      lasers: [{ id: 'l1', x: -W + 0.1, y: H1 + 1.5, z: zLaser, dir: [1,0,0] }],
      receivers: [{ id: 'r1', x: W - 0.1, y: H1 + 1.5, z: zRecv, face: '-X' }],
      cubes, buttons, wires
    });
  }

  return L;
}

const LEVELS = buildLevels();
if (typeof module !== 'undefined' && module.exports) module.exports = { LEVELS };
