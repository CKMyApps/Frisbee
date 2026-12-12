/* FRISBEE — original arcade disc golf, simulation + canvas + local controller. */
(() => {
  'use strict';
  const W = 640, H = 420, STEP = 1 / 90, TAU = Math.PI * 2, STROKE_LIMIT = 12;
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  const pt = (x, y) => ({x, y});
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  const norm = a => ((a % TAU) + TAU) % TAU;
  const copy = obj => JSON.parse(JSON.stringify(obj));
  const COURSES = [
    {
      name: 'Tianzi Mountain', par: 3, tee: pt(87, 350), pin: pt(546, 91), wind: {x: 10, y: -7, label: 'NE'},
      centerline: [[0, 406], [90, 345], [240, 266], [365, 184], [495, 103], [635, 66]], width: 122,
      palette: ['#213b35', '#34574a', '#638255', '#779956', '#86a55d', '#b1c784'],
      ponds: [[473, 318, 66, 31], [510, 295, 40, 25]],
      trees: [[237, 195, 14], [343, 324, 14], [427, 144, 15], [542, 242, 14], [171, 357, 12]]
    },
    {
      name: 'Yuanjiajie', par: 4, tee: pt(91, 340), pin: pt(548, 103), wind: {x: -17, y: 10, label: 'SW'},
      centerline: [[0, 375], [106, 334], [233, 315], [392, 269], [481, 194], [549, 107], [625, 72]], width: 104,
      palette: ['#203936', '#315949', '#527f60', '#64976c', '#77a573', '#a8c690'],
      ponds: [[265, 179, 67, 45], [337, 166, 58, 59], [386, 200, 46, 30], [551, 307, 54, 39]],
      trees: [[144, 213, 15], [355, 304, 13], [418, 135, 15], [480, 263, 14], [584, 192, 13]]
    },
    {
      name: 'Huangshi Village', par: 4, tee: pt(94, 342), pin: pt(527, 72), wind: {x: 22, y: 0, label: 'E'},
      centerline: [[0, 380], [94, 343], [205, 272], [277, 161], [385, 108], [533, 73], [640, 57]], width: 102,
      palette: ['#303a31', '#4c5d45', '#687950', '#7d8f55', '#8fa15e', '#bac481'],
      ponds: [[440, 302, 70, 32], [499, 282, 36, 28]],
      trees: [[190, 311, 15], [248, 220, 17], [335, 179, 15], [414, 110, 17], [476, 170, 15], [113, 229, 13], [351, 283, 15]]
    }, {
      name: 'Plaka', venue: 'street', par: 4, tee: pt(73, 304), pin: pt(557, 111),
      wind: {x: 12, y: 9, label: 'SE'},
      centerline: [[-25,303],[181,303],[273,207],[409,207],[498,112],[665,112]],
      ponds: [], trees: [], blockers: [
        {x:152,y:260,r:18,kind:'car',paint:0}, {x:266,y:260,r:18,kind:'car',paint:1},
        {x:338,y:170,r:18,kind:'car',paint:2}, {x:439,y:215,r:18,kind:'car',paint:0},
        {x:516,y:73,r:18,kind:'car',paint:1}, {x:339,y:242,r:13,kind:'barrier'}
      ]
    }, {
      name: 'Russian Hill', venue: 'rooftop', par: 5, tee: pt(88, 326), pin: pt(542, 130),
      wind: {x: -33, y: 23, label: 'SW'},
      roofs: [[37,256,164,117],[227,169,170,139],[426,77,174,143]],
      ponds: [], trees: [], blockers: [
        {x:139,y:326,r:15,kind:'vent'}, {x:266,y:187,r:14,kind:'vent'},
        {x:343,y:258,r:16,kind:'vent'}, {x:475,y:174,r:15,kind:'vent'},
        {x:561,y:185,r:14,kind:'vent'}
      ]
    }, {
      name: 'Monastiraki', venue: 'street', par: 4, tee: pt(69, 94), pin: pt(561, 329),
      wind: {x: 14, y: -11, label: 'NE'},
      centerline: [[-25,94],[168,94],[245,183],[341,183],[462,329],[665,329]],
      crossings: [[124,94],[517,329]],
      blocks: [[0,205,103,190,0],[117,272,99,120,1],[226,299,94,118,2],[328,382,62,43,0],
        [283,0,110,77,0],[405,-20,111,137,1],[532,13,104,198,2],[554,225,84,8,0]],
      ponds: [], trees: [], blockers: [
        {x:151,y:52,r:17,kind:'car',paint:1}, {x:187,y:158,r:16,kind:'car',paint:2},
        {x:273,y:146,r:17,kind:'car',paint:0}, {x:312,y:223,r:15,kind:'barrier'},
        {x:414,y:301,r:16,kind:'car',paint:2}, {x:506,y:286,r:17,kind:'car',paint:0},
        {x:554,y:370,r:17,kind:'car',paint:1}
      ]
    }, {
      name: 'Thissio', venue: 'street', par: 5, tee: pt(558, 92), pin: pt(82, 335),
      wind: {x: -21, y: 4, label: 'W'},
      centerline: [[-25,335],[150,335],[223,258],[374,239],[479,92],[665,92]],
      crossings: [[117,335],[516,92]],
      blocks: [[0,-3,105,228,0],[117,3,104,150,1],[233,2,86,143,2],[327,0,65,50,0],
        [527,198,112,209,1],[455,294,59,111,2],[301,348,129,68,0]],
      ponds: [], trees: [], blockers: [
        {x:516,y:57,r:17,kind:'car',paint:0}, {x:478,y:145,r:18,kind:'car',paint:2},
        {x:347,y:205,r:15,kind:'barrier'}, {x:290,y:278,r:17,kind:'car',paint:1},
        {x:212,y:310,r:17,kind:'car',paint:0}, {x:142,y:299,r:16,kind:'car',paint:2}
      ]
    }, {
      name: 'Telegraph Hill', venue: 'rooftop', par: 5, tee: pt(74, 105), pin: pt(544, 296),
      wind: {x: 28, y: -19, label: 'NE'},
      roofs: [[34,54,168,124],[226,121,172,154],[424,227,177,126]],
      ponds: [], trees: [], blockers: [
        {x:133,y:139,r:14,kind:'vent'}, {x:174,y:82,r:13,kind:'vent'},
        {x:258,y:154,r:15,kind:'vent'}, {x:317,y:207,r:14,kind:'vent'},
        {x:371,y:160,r:13,kind:'vent'}, {x:463,y:307,r:14,kind:'vent'}, {x:567,y:260,r:14,kind:'vent'}
      ]
    }, {
      name: 'North Beach', venue: 'rooftop', par: 5, tee: pt(557, 93), pin: pt(92, 315),
      wind: {x: -23, y: -30, label: 'NW'},
      roofs: [[38,242,151,128],[211,157,150,138],[380,103,102,140],[504,48,100,137]],
      ponds: [], trees: [], blockers: [
        {x:534,y:132,r:14,kind:'vent'}, {x:574,y:152,r:13,kind:'vent'},
        {x:425,y:130,r:14,kind:'vent'}, {x:436,y:210,r:13,kind:'vent'},
        {x:319,y:177,r:15,kind:'vent'}, {x:251,y:255,r:14,kind:'vent'},
        {x:141,y:274,r:16,kind:'vent'}, {x:57,y:295,r:12,kind:'vent'}
      ]
    }
  ];
  const TRACKS = Object.freeze({original: [0,1,2], street: [3,5,6], rooftop: [4,7,8]});
  const TRACK_LABELS = {original: 'Zhangjiajie', street: 'Historic Athens', rooftop: 'San Francisco'};
  const CHAMPIONSHIP = [...TRACKS.original, ...TRACKS.street, ...TRACKS.rooftop];
  const PREVIOUS_CHAMPIONSHIP = [0,1,2,3,4];
  const PREVIOUS_TRACKS = {original: TRACKS.original, street: [3], rooftop: [4]};
  const LARGE = Math.SQRT2; // Equal aspect ratio; 2× playable area, with unchanged disc range.
  const isTrack = key => Object.prototype.hasOwnProperty.call(TRACKS, key);
  const isSingle = s => !!s && s.version >= 3 && s.format === 'single';
  function holesFor(s) {
    if (isSingle(s)) return (s.version === 3 ? PREVIOUS_TRACKS : TRACKS)[s.track];
    if (s?.version === 1) return TRACKS.original;
    if (s?.version === 2 || s?.version === 3) return PREVIOUS_CHAMPIONSHIP;
    return CHAMPIONSHIP;
  }
  const holeCount = s => holesFor(s).length;
  const venueFor = c => TRACK_LABELS[c.venue || 'original'];
  const enlarged = COURSES.map(course => {
    const magnify = a => a.map(v => v * LARGE);
    return {...course, scale: LARGE, par: course.par + 1,
      tee: pt(course.tee.x * LARGE, course.tee.y * LARGE),
      pin: pt(course.pin.x * LARGE, course.pin.y * LARGE),
      centerline: course.centerline?.map(magnify), width: course.width ? course.width * LARGE : undefined,
      ponds: course.ponds.map(magnify), trees: course.trees.map(magnify),
      roofs: course.roofs?.map(magnify),
      blockers: course.blockers?.map(b => ({...b,x:b.x*LARGE,y:b.y*LARGE,r:b.r*LARGE}))
    };
  });
  const baseIndexFor = (state, hole = state?.hole ?? 1) => holesFor(state)[hole - 1];
  function courseFor(state, hole) {
    return (isSingle(state) ? enlarged : COURSES)[baseIndexFor(state, hole)];
  }
  function withinBounds(course, x, y) {
    const scale = course.scale || 1;
    return x >= 15 * scale && x <= (W - 15) * scale && y >= 16 * scale && y <= (H - 18) * scale;
  }
  function pondAt(course, x, y, margin = 0) {
    return course.ponds.some(([cx, cy, rx, ry]) => ((x - cx) / (rx + margin)) ** 2 + ((y - cy) / (ry + margin)) ** 2 <= 1);
  }
  const insideRoof = (course, x, y) => course.roofs.some(([rx,ry,w,h]) => x>=rx && x<=rx+w && y>=ry && y<=ry+h);
  function safeSurface(course,x,y) {
    if (course.venue === 'street') return fairDistance(course,x,y) <= 84 * (course.scale || 1);
    if (course.venue === 'rooftop') return insideRoof(course,x,y);
    return !pondAt(course,x,y);
  }
  function newFlight(lie, aim, power) {
    const p = clamp(power, 0, 1), speed = 55 + 275 * p;
    return {x: lie.x, y: lie.y, origin: {...lie}, vx: Math.cos(aim) * speed, vy: Math.sin(aim) * speed, time: 0, ttl: .39 + 1.12 * p, height: 0, power: p};
  }
  function throwStep(course, f, dt = STEP) {
    const wind = course.wind;
    f.time += dt;
    const progress = clamp(f.time / f.ttl, 0, 1), decay = 1 - .30 * dt;
    f.vx = f.vx * decay + wind.x * 2.0 * dt;
    f.vy = f.vy * decay + wind.y * 2.0 * dt;
    f.x += f.vx * dt; f.y += f.vy * dt;
    f.height = Math.sin(Math.PI * progress) * (6 + f.power * 50);
    if (!withinBounds(course, f.x, f.y)) return {kind: 'bounds', lie: f.origin, penalty: 1};
    if (dist(f, course.pin) <= 13 && (f.height <= 26 || progress > .74)) {
      return {kind: 'basket', lie: {...course.pin}, penalty: 0};
    }
    for (const [x, y, r] of course.trees) {
      if (f.time > .050 && Math.hypot(f.x - x, f.y - y) <= r && f.height <= 36 + r) {
        const gap = Math.hypot(f.x - x, f.y - y) || 1;
        const lie = pt(x + (f.x - x) * (r + 4) / gap, y + (f.y - y) * (r + 4) / gap);
        return {kind: 'tree', lie: withinBounds(course, lie.x, lie.y) && !pondAt(course, lie.x, lie.y) ? lie : f.origin, penalty: 0};
      }
    }
    for (const b of course.blockers || []) {
      const d=Math.hypot(f.x-b.x,f.y-b.y);
      if(f.time<=.050 || d>b.r || f.height>(b.kind==='vent'?28:23)) continue;
      const perimeter=b.r+4, offset=Math.atan2(f.y-b.y,f.x-b.x);
      const lie=pt(b.x+Math.cos(offset)*perimeter,b.y+Math.sin(offset)*perimeter);
      const viable=withinBounds(course,lie.x,lie.y) && safeSurface(course,lie.x,lie.y) &&
        !course.blockers.some(o=>Math.hypot(lie.x-o.x,lie.y-o.y)<=o.r);
      return {kind:b.kind,lie:viable?lie:f.origin,penalty:0};
    }
    if (progress >= 1) {
      if (course.venue && !safeSurface(course,f.x,f.y))
        return {kind:course.venue === 'rooftop'?'edge':'bounds',lie:f.origin,penalty:1};
      if (pondAt(course, f.x, f.y)) return {kind: 'water', lie: f.origin, penalty: 1};
      return {kind: 'fairway', lie: pt(f.x, f.y), penalty: 0};
    }
    return null;
  }
  function simulate(course, lie, aim, power) {
    const f = newFlight(lie, aim, power);
    for (let i = 0; i < 200; i++) {
      const end = throwStep(course, f);
      if (end) return end;
    }
    return {kind: 'fairway', lie: pt(f.x, f.y), penalty: 0};
  }
  function chooseCPU(course, p) {
    const direct = angle(p.lie, course.pin), d = dist(p.lie, course.pin);
    let best = {aim: direct, power: .8, cost: Infinity};
    for (const off of [0, -.035, .035, -.07, .07, -.12, .12, -.20, .20, -.32, .32, -.49, .49, -.67, .67, -.92, .92, -1.15, 1.15]) {
      for (let n = 0; n <= 25; n++) {
        const power = n / 25;
        const aim = direct + off;
        const r = simulate(course, p.lie, aim, power);
        if (r.kind === 'basket' && (d < 200 || (p.strokes > 0 && d < 390))) {
          const cost = -50 + Math.abs(off) * 3 + power * 3;
          if (cost < best.cost) best = {aim, power, cost};
        } else {
          const left = dist(r.lie, course.pin);
          const cost = Math.abs(left - (d >= 200 && p.strokes === 0 ? 70 : 0)) + r.penalty * 240 + (['tree','car','vent','barrier'].includes(r.kind) ? 40 : 0) + (r.kind === 'basket' ? 180 : 0);
          if (cost < best.cost) best = {aim, power, cost};
        }
      }
    }
    return best;
  }
  function chooseOpponent(course, p) {
    // CPU has steady, safe club selection, but not tournament-perfect aim/power.
    const best=chooseCPU(course,p), distance=dist(p.lie,course.pin), edge=course.wind.x<0?-.045:.045;
    const attempt={aim:best.aim + (distance>35?edge:0),power:best.power*(distance>45?.88:.98)};
    const end=simulate(course,p.lie,attempt.aim,attempt.power);
    return ['fairway','basket'].includes(end.kind) ? attempt : best;
  }
  const played = p => p.holeScores.reduce((sum, score) => sum + score, 0);
  function newGame({mode = 'solo', names = [], format = 'championship', track = 'original'} = {}) {
    const round = format === 'single'
      ? {version: 4, format: 'single', track: isTrack(track) ? track : 'original'}
      : {version: 4, format: 'championship'};
    const first = courseFor(round);
    if (!Array.isArray(names)) names = [];
    const safeMode = ['solo', 'cpu', 'local'].includes(mode) ? mode : 'solo';
    const count = safeMode === 'local' ? clamp(names.length || 2, 2, 4) : safeMode === 'cpu' ? 2 : 1;
    const players = Array.from({length: count}, (_, i) => {
      const supplied = typeof names[i] === 'string' ? names[i].trim().slice(0, 22) : '';
      return {name: safeMode === 'cpu' && i === 1 ? 'CPU' : supplied || (count === 1 ? 'Player' : 'Player ' + (i + 1)), cpu: safeMode === 'cpu' && i === 1,
        strokes: 0, holeScores: [], lie: {...first.tee}};
    });
    return {...round, mode: safeMode, hole: 1, phase: 'aim', activePlayer: 0, players, aim: angle(first.tee, first.pin), flight: null, message: players[0].name + ' on the tee.'};
  }
  function prepareTurn(state, index, handoff = false) {
    state.activePlayer = index;
    const p = state.players[index];
    state.aim = angle(p.lie, courseFor(state).pin);
    state.phase = p.cpu ? 'cpuTurn' : handoff && state.mode === 'local' ? 'handoff' : 'aim';
  }
  function launch(state, power, aim = state.aim) {
    if (!['aim', 'cpuTurn'].includes(state.phase) || !Number.isFinite(aim) || !Number.isFinite(power)) return false;
    const player = state.players[state.activePlayer];
    if (player.holeScores.length >= state.hole) return false;
    state.aim = norm(aim);
    state.flight = newFlight(player.lie, state.aim, power);
    player.strokes += 1;
    state.phase = 'flight';
    state.message = player.name + ' sends it.';
    return true;
  }
  function settle(state, result) {
    const course = courseFor(state), p = state.players[state.activePlayer];
    p.strokes = Math.min(STROKE_LIMIT, p.strokes + result.penalty);
    p.lie = {...result.lie};
    state.flight = null;
    if (result.kind === 'basket') {
      const rel = p.strokes - course.par;
      const grade = p.strokes === 1 ? 'Hole in one!' : rel <= -2 ? 'Eagle!' : rel === -1 ? 'Birdie!' : rel === 0 ? 'Par!' : rel === 1 ? 'Bogey.' : (rel > 0 ? '+' + rel + '.' : 'In the chains!');
      state.message = p.name + ' · ' + grade;
    } else if (result.kind === 'water') state.message = 'Water hazard. +1 stroke; throw again from the previous lie.';
    else if (result.kind === 'bounds') state.message = 'Out of bounds. +1 stroke; throw again from the previous lie.';
    else if (result.kind === 'edge') state.message = 'Off the roof. +1 stroke; throw again from the previous lie.';
    else if (['car','vent','barrier'].includes(result.kind)) state.message = (result.kind==='car' ? 'Parked car' : result.kind==='vent' ? 'Roof vent' : 'Street barrier') + ' hit. Play from where the disc stopped.';
    else if (result.kind === 'tree') state.message = 'Tree hit. Play from where the disc stopped.';
    else state.message = course.venue==='street' ? 'On the street.' : course.venue==='rooftop' ? 'On the roof.' : 'On the fairway.';
    if (result.kind === 'basket' || p.strokes >= STROKE_LIMIT) {
      p.holeScores.push(p.strokes);
      if (result.kind !== 'basket') state.message = p.name + ' · 12-stroke limit.';
    }
    if (state.players.every(x => x.holeScores.length === state.hole)) {
      state.phase = state.hole === holeCount(state) ? 'finished' : 'holeComplete';
      return;
    }
    const n = state.players.length;
    for (let k = 1; k <= n; k++) {
      const index = (state.activePlayer + k) % n;
      if (state.players[index].holeScores.length < state.hole) {
        prepareTurn(state, index, index !== state.activePlayer);
        return;
      }
    }
  }
  function advance(state) {
    if (state.phase === 'handoff') {
      state.phase = 'aim';
      state.message = state.players[state.activePlayer].name + ' ready to throw.';
      return true;
    }
    if (state.phase !== 'holeComplete' || state.hole >= holeCount(state)) return false;
    state.hole++;
    for (const p of state.players) {p.strokes = 0; p.lie = {...courseFor(state).tee};}
    prepareTurn(state, (state.hole - 1) % state.players.length);
    state.message = courseFor(state).name + ' · ' + state.players[state.activePlayer].name + ' on the tee.';
    return true;
  }
  function tickFlight(state, dt = STEP) {
    if (state.phase !== 'flight' || !state.flight) return null;
    const hit = throwStep(courseFor(state), state.flight, dt);
    if (hit) settle(state, hit);
    return hit;
  }
  function validSave(s) {
    if (!s || ![1,2,3,4].includes(s.version)) return false;
    if (s.version >= 3 && (s.format !== 'championship' && !(isSingle(s) && isTrack(s.track)))) return false;
    if (!Number.isInteger(s.hole) || s.hole < 1 || s.hole > holeCount(s)) return false;
    const course = courseFor(s);
    const xy = p => p && Number.isFinite(p.x) && Number.isFinite(p.y);
    const pvalid = p => p && typeof p.name === 'string' && p.name.length <= 22 && typeof p.cpu === 'boolean' &&
      Number.isInteger(p.strokes) && p.strokes >= 0 && p.strokes <= STROKE_LIMIT && xy(p.lie) && withinBounds(course, p.lie.x, p.lie.y) &&
      Array.isArray(p.holeScores) && p.holeScores.length >= s.hole - 1 && p.holeScores.length <= s.hole &&
      p.holeScores.every(k => Number.isInteger(k) && k >= 1 && k <= STROKE_LIMIT);
    const phases = ['aim', 'cpuTurn', 'flight', 'handoff', 'holeComplete'];
    if (!phases.includes(s.phase) || !['solo','cpu','local'].includes(s.mode) || !Array.isArray(s.players) ||
        !Number.isInteger(s.activePlayer) || !s.players[s.activePlayer] || s.players.length < 1 || s.players.length > 4 ||
        !s.players.every(pvalid) || !Number.isFinite(s.aim) ||
        typeof s.message !== 'string' || s.message.length > 150) return false;
    const cpus = s.players.filter(p => p.cpu).length;
    if ((s.mode === 'solo' && (s.players.length !== 1 || cpus)) ||
        (s.mode === 'cpu' && (s.players.length !== 2 || s.players[0].cpu || !s.players[1].cpu)) ||
        (s.mode === 'local' && (s.players.length < 2 || cpus))) return false;
    const allFinished = s.players.every(p => p.holeScores.length === s.hole);
    if ((s.phase === 'holeComplete') !== allFinished || (allFinished && s.hole === holeCount(s)) ||
        (!allFinished && s.players[s.activePlayer].holeScores.length === s.hole)) return false;
    if (s.phase === 'cpuTurn' && !s.players[s.activePlayer].cpu) return false;
    if (s.phase === 'flight') {
      const f = s.flight;
      return !!(xy(f) && xy(f.origin) && ['vx','vy','height','time','ttl','power'].every(k => Number.isFinite(f[k])) &&
        f.ttl >= .38 && f.ttl <= 1.52 && f.time >= 0 && f.time < f.ttl && withinBounds(course, f.x, f.y) && withinBounds(course, f.origin.x, f.origin.y));
    }
    return s.flight === null;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {COURSES, STEP, newGame, launch, advance, tickFlight, simulate, validSave, chooseCPU, chooseOpponent, played, courseFor, holesFor, withinBounds, W, H, LARGE};
  }
  if (typeof document === 'undefined') return;

  const SAVE_KEY = 'ckmyapps.frisbee.color.save.v1', LEGACY_SAVE_KEY = 'ckmyapps.frisbee.save.v1',
        MIGRATION_KEY = 'ckmyapps.frisbee.color.migrated.v1', SOUND_KEY = 'ckmyapps.frisbee.sound';
  const canvas = document.getElementById('course');
  const context = canvas?.getContext('2d');
  const back = document.createElement('canvas');
  back.width = W; back.height = H;
  const paint = back.getContext('2d');
  let drawnCourse = 0, state = null, suspended = false, charge = null, lastTime = 0, accumulator = 0;
  let cpuAt = 0, statusAt = 0, clock = 0, messageOverride = '', touchAim = null;
  let enabled = true;
  try { enabled = localStorage.getItem(SOUND_KEY) !== 'off'; } catch {}
  let audio = null, menuMusic = false, nextNote = 0, noteIndex = 0;
  const held = new Map(), listeners = new Set();
  const slotKey = track => isTrack(track) ? SAVE_KEY + '.single.' + track : SAVE_KEY;
  const stateSlot = s => slotKey(isSingle(s) ? s.track : null);
  const memorySaves = new Map();
  const readSave = track => {
    const key = slotKey(track);
    if (memorySaves.has(key)) return memorySaves.get(key);
    try {
      const saved = localStorage.getItem(key);
      if (saved !== null) {
        const s = JSON.parse(saved);
        return validSave(s) && stateSlot(s) === key ? s : null;
      }
      if (key !== SAVE_KEY || localStorage.getItem(MIGRATION_KEY) === '1') return null;
      const legacy = JSON.parse(localStorage.getItem(LEGACY_SAVE_KEY));
      if (!validSave(legacy) || legacy.version !== 1) return null;
      localStorage.setItem(SAVE_KEY, JSON.stringify(legacy));
      localStorage.setItem(MIGRATION_KEY, '1');
      return legacy;
    } catch {return null;}
  };
  function save() {
    if (!state) return;
    const key = stateSlot(state);
    const saved = state.phase === 'finished' ? null : copy(state);
    try {
      // A tombstone prevents a finished round from falling back to an old save.
      localStorage.setItem(key, JSON.stringify(saved ?? {completed:true}));
      memorySaves.delete(key);
      if (key === SAVE_KEY) localStorage.setItem(MIGRATION_KEY, '1');
    } catch {memorySaves.set(key, saved);}
  }
  function tone(freq, at, duration, vol = .06, style = 'triangle') {
    if (!enabled || !audio || audio.state !== 'running') return;
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = style; o.frequency.value = freq;
    g.gain.setValueAtTime(.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + .015);
    g.gain.exponentialRampToValueAtTime(.0001, at + duration);
    o.connect(g); g.connect(audio.destination); o.start(at); o.stop(at + duration + .015);
  }
  function unlockAudio() {
    if (!enabled) return;
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    try { if (!audio || audio.state === 'closed') audio = new C(); if (audio.state === 'suspended') audio.resume().catch(() => {}); } catch {}
  }
  function cue(name) {
    if (!enabled || !audio) return;
    const a = audio.currentTime;
    if (name === 'throw') {tone(330,a,.09,.04,'square');tone(490,a+.045,.09,.035,'triangle');}
    else if (name === 'basket') [523,659,784,1047].forEach((n,i)=>tone(n,a+i*.055,.16,.042));
    else if (['water','bounds','edge'].includes(name)) [280,160,105].forEach((n,i)=>tone(n,a+i*.055,.12,.032));
    else if (['tree','car','vent','barrier'].includes(name)) tone(123,a,.13,.07,'triangle');
    else if (name === 'fairway') tone(220,a,.08,.036,'triangle');
    else if (name === 'finish') [392,494,587,784,988].forEach((n,i)=>tone(n,a+i*.10,.20,.042));
  }
  // Original four-bar menu loop; user gesture unlocks browser audio.
  const melody = [392,0,494,587,523,0,494,440,349,0,440,523,494,0,440,392,330,0,392,494,440,0,392,349,294,0,349,440,392,0,330,349];
  const bass = [130.81,146.83,110,98];
  function playMusic() {
    if (!menuMusic || !enabled || !audio || audio.state !== 'running' || document.hidden) return;
    const now = audio.currentTime;
    if (nextNote < now - .3 || nextNote > now + .75) {nextNote = now + .04; noteIndex = 0;}
    while (nextNote < now + .18) {
      const n = melody[noteIndex % melody.length];
      if (n) tone(n, nextNote, .18, .017);
      if (noteIndex % 4 === 0) tone(bass[Math.floor(noteIndex / 8) % bass.length], nextNote, .40, .018);
      nextNote += .23; noteIndex++;
    }
  }
  function powerNow() {
    if (charge === null) return 0;
    return clamp((clock - charge) / 1150, 0, 1);
  }
  function snapshot() {
    const s = state, h = courseFor(s);
    const route = holesFor(s).map((_, i) => courseFor(s, i + 1));
    const next = route[s?.hole ?? 0];
    const wind = {x: h.wind.x, y: h.wind.y, direction: h.wind.label, label: h.wind.label, strength: Math.round(Math.hypot(h.wind.x, h.wind.y))};
    const players = s ? s.players.map(p => ({name: p.name, cpu: p.cpu, strokes: p.strokes, holeScores: p.holeScores.slice(), total: played(p), lie: {...p.lie}})) : [];
    const low = players.length ? Math.min(...players.map(p => p.total)) : 0;
    return {phase: !s ? 'menu' : suspended ? 'paused' : s.phase, mode: s?.mode || 'solo', hole: s?.hole || 1, totalHoles: holeCount(s),
      format: isSingle(s) ? 'single' : s?.version === 1 ? 'classic' : 'championship',
      legacyRound: !!s && s.version < 4, track: isSingle(s) ? s.track : null, courseScale: h.scale || 1, fieldWidth: W * (h.scale || 1), fieldHeight: H * (h.scale || 1),
      course: h.name, courseName: h.name, venue: venueFor(h), nextVenue: s && next ? venueFor(next) : null,
      route: route.map(c => ({name:c.name, venue:venueFor(c), par:c.par})), par: h.par,
      totalPar: route.reduce((sum, c) => sum + c.par, 0), wind: wind.label, windInfo: wind,
      windLabel: wind.label, power: Math.round(powerNow() * 100), charging: charge !== null, players, activePlayer: s?.activePlayer || 0,
      aim: s?.aim ?? angle(h.tee, h.pin), message: messageOverride || s?.message || 'Three venues. Lowest score wins.',
      winners: s?.phase === 'finished' ? players.filter(p => p.total === low).map(p => p.name) : [], sound: enabled};
  }
  function emit() {
    const info = snapshot();
    for (const cb of listeners) cb(info);
    window.dispatchEvent(new CustomEvent('frisbee:state', {detail: info}));
  }
  function cancelControls() {held.clear(); charge = null; touchAim = null;}
  function resetTiming() {accumulator = 0; cpuAt = 0; lastTime = 0;}
  function start(options) {
    unlockAudio(); menuMusic = false; state = newGame(options); suspended = false; messageOverride = ''; cancelControls(); resetTiming(); save(); emit(); return snapshot();
  }
  function resume(track) {
    const saved = readSave(track);
    if (!saved) return false;
    unlockAudio(); state = copy(saved);
    menuMusic = false; suspended = false; messageOverride = ''; cancelControls(); resetTiming(); emit(); return true;
  }
  function pause() {
    if (!state || suspended) return false;
    cancelControls(); suspended = true; save(); emit(); return true;
  }
  function setSound(value) {
    enabled = !!value;
    try {localStorage.setItem(SOUND_KEY, enabled ? 'on' : 'off');} catch {}
    if (enabled) unlockAudio();
    if (!enabled && audio && audio.state === 'running') audio.suspend().catch(() => {});
    if (!enabled) nextNote = 0;
    emit();
  }
  function setMenuMusic(value) {
    menuMusic = !!value;
    if (value) unlockAudio();
    else nextNote = 0;
  }
  function next() {
    if (!suspended && state && advance(state)) { cpuAt = 0; save(); emit(); return true;}
    return false;
  }
  const aiming = () => !!state && !suspended && state.phase === 'aim';
  function down(action, token) {
    if (!aiming() || held.has(token)) return false;
    unlockAudio();
    held.set(token, action);
    if (action === 'throw' && charge === null) {clock = performance.now(); charge = clock; emit();}
    if (action === 'left' || action === 'right') {state.aim = norm(state.aim + (action === 'left' ? -.033 : .033));}
    return true;
  }
  function up(token, cancel = false) {
    const action = held.get(token);
    held.delete(token);
    if (action === 'throw' && charge !== null && ![...held.values()].includes('throw')) {
      clock = performance.now();
      const power = Math.max(.025, powerNow()); charge = null;
      if (!cancel && aiming() && launch(state, power)) {accumulator = 0; cue('throw'); save();}
      emit();
    }
  }
  function aimAt(event) {
    if (!aiming() || !canvas) return;
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const scale = courseFor(state).scale || 1;
    const pos = pt((event.clientX - r.left) * W * scale / r.width, (event.clientY - r.top) * H * scale / r.height);
    const player = state.players[state.activePlayer];
    if (dist(pos, player.lie) > 4) {state.aim = norm(angle(player.lie, pos)); save(); emit();}
  }

  const pixel = (g, color, x, y, w, h) => {
    g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  function polygon(g, color, vertices) {
    g.fillStyle = color; g.beginPath();
    vertices.forEach(([x,y], i) => i ? g.lineTo(Math.round(x), Math.round(y)) : g.moveTo(Math.round(x), Math.round(y)));
    g.closePath(); g.fill();
  }
  function seeded(n) {
    let i = n >>> 0;
    return () => {i = (Math.imul(1664525, i) + 1013904223) >>> 0; return i / 4294967296;};
  }
  function fairDistance(course, x, y) {
    let gap = Infinity;
    for (let i = 1; i < course.centerline.length; i++) {
      const [ax,ay] = course.centerline[i-1], [bx,by] = course.centerline[i], dx=bx-ax, dy=by-ay;
      const t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1);
      gap=Math.min(gap,Math.hypot(x-ax-t*dx,y-ay-t*dy));
    }
    return gap;
  }
  function pine(g, x, y, s, toneId = 0) {
    const R = (c,a,b,w,h) => pixel(g,c,x+a*s,y+b*s,w*s,h*s);
    const c = [
      ['#102d23','#1d4c2c','#32713b','#5b9846','#8aaf51'],
      ['#152d23','#255535','#3e7842','#689a46','#a1b659'],
      ['#202b22','#364a2d','#566437','#7b8644','#b1a758']
    ][toneId % 3];
    R('#172e22',-15,-2,31,4); R('#162d21',-11,1,22,3);
    R('#432c1f',-3,-20,7,21); R('#9b6d3c',-1,-18,3,18); R('#d39953',0,-15,2,11);
    for (const y0 of [-17,-23,-29,-35,-41]) {
      const spread = 4 + (y0+43)*.42;
      const shape = (color,w,v) => polygon(g,color,[[x-w*s,y+(y0+5)*s],[x-w*s,y+(y0+2)*s],[x-(w-4)*s,y+(y0+2)*s],[x-(w-4)*s,y+(y0-2)*s],[x-3*s,y+(y0-6)*s],[x-2*s,y+(y0-10-v)*s],[x+3*s,y+(y0-10-v)*s],[x+6*s,y+(y0-5)*s],[x+(w-4)*s,y+(y0-2)*s],[x+(w-4)*s,y+(y0+2)*s],[x+w*s,y+(y0+2)*s],[x+w*s,y+(y0+5)*s]]);
      shape(c[0],spread+3,1); shape(c[1],spread,0);
      R(c[2],-spread+1,y0,spread+1,3); R(c[3],-spread+4,y0-4,spread-1,3);
      if (toneId !== 2 || y0 < -23) R(c[4],-3,y0-6,3,2);
    }
  }
  const urbanNoise = seed => () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const ROOF_COLORS = {void:'#172329',voidBlock:'#263c46',voidEdge:'#354d53',shadow:'#0e1c22',building:['#544b53','#3d5363','#5b4640'],tile:'#ac9c92',glass:'#8eacac',wall:'#354852',deck:'#677982',deckLine:'#53666e',edge:'#ced8cb',asphaltEdge:'#231f26',asphalt:'#3a3b46',asphaltMark:'#484b57',lane:'#f4c562',lamp:'#e2dab9',ink:'#202832',cars:['#c65044','#409e9e','#ce974c'],tee:'#e7a84f',target:'#c58d41'};
  const STREET_COLORS = {void:'#63574b',voidBlock:'#57483b',voidEdge:'#74584a',shadow:'#403739',building:['#935b45','#a4694d','#825042'],tile:'#ce9d6e',glass:'#aab7a3',wall:'#625448',deck:'#beac8c',deckLine:'#9b896c',edge:'#dfccb0',asphaltEdge:'#61574b',asphalt:'#7c6e5d',asphaltMark:'#877868',lane:'#e7ca8c',lamp:'#ffedc0',ink:'#332a24',cars:['#b04738','#407579','#d0b16b'],tee:'#f3c267',target:'#cf9a48'};
  // Original scenery for the Zhangjiajie Forest Park holes. The rock silhouettes
  // are cartographic backdrop, not collision geometry: keep them away from the
  // flight corridor, ponds, tee, and basket, and below true obstacles in contrast.
  function paintZhangjiajie(g, course, hole, mono) {
    const variant = (hole - 1) % 3;
    const palettes = [
      // forest shadow, forest wash, rock far shadow, rock far light, fog, warm face,
      // cliff shade, rock edge, deep green, leafy highlight, pavilion roof, wood
      ['#17352f','#31584a','#42645a','#678374','#93aea1','#a39b83','#636b5d','#c4b99d','#2e5340','#60805a','#304e40','#987957'],
      ['#193833','#2f6255','#436f61','#6d9988','#a1bdab','#aeab90','#697568','#ccd0b0','#2e5742','#668c61','#334f43','#a5865a'],
      ['#263630','#47574a','#626e5e','#879280','#abb09b','#b6a080','#706b58','#d6bf9c','#3b5742','#788458','#644838','#ae8865']
    ];
    const neutral = ['#303030','#535353','#636363','#808080','#a8a8a8','#a5a5a5','#666666','#c9c9c9','#484848','#747474','#414141','#828282'];
    const p = mono ? neutral : palettes[variant];
    let seed = 84171 + 5917 * hole;
    const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const rect = (c,x,y,w,h) => { if(w>0&&h>0) pixel(g,c,x,y,w,h); };
    const poly = (c, vertices) => {
      g.fillStyle = c;
      g.beginPath();
      vertices.forEach(([x,y],i) => i ? g.lineTo(Math.round(x), Math.round(y)) : g.moveTo(Math.round(x), Math.round(y)));
      g.closePath(); g.fill();
    };
    const dist = (x,y,a) => Math.hypot(x-a.x,y-a.y);
    g.save();
    // Group margin runs into one path so no scenery washes over real hazards.
    g.beginPath();
    const outside = (x,y) => fairDistance(course,x,y)>course.width*.51+7
      && !pondAt(course,x,y,7) && dist(x,y,course.tee)>34 && dist(x,y,course.pin)>42;
    for(let y=0;y<H;y+=4){
      let start=-1;
      for(let x=0;x<=W;x+=4){
        if(x<W && outside(x+2,y+2)){
          if(start===-1)start=x;
        }else if(start>=0){g.rect(start,y,x-start,4);start=-1;}
      }
    }
    g.clip();

    // Diagonal washes give the two scenic margins the depth of a folded map.
    rect(p[0],0,0,W,H);
    for(let k=0;k<4;k++){
      const y=k*103-68+variant*13;
      g.globalAlpha=.17;
      poly(p[1], [[0,y+120],[138,y+53],[262,y+95],[435,y+11],[556,y+44],[640,y+17],[640,y+117],[524,y+156],[382,y+138],[231,y+200],[94,y+164],[0,y+213]]);
    }
    g.globalAlpha=.30;
    for(let i=0;i<380;i++){
      const x=rand()*W,y=rand()*H;
      rect(i%6?p[1]:p[2],x,y,2+rand()*6,i%9?1:2);
    }

    function column(x, foot, width, height, near){
      const top=foot-height, s=width/32, left=x-width*.51, right=x+width*.55;
      const rock=near?p[5]:p[3], shadow=near?p[6]:p[2], light=near?p[7]:p[3];
      // Ruptured cap, near face and right face picked out separately.
      poly(shadow,[[left-4,foot],[left+s,top+11*s],[x-10*s,top+4*s],[x+10*s,top],[right,top+12*s],
        [right-2*s,top+height*.28],[right+3*s,top+height*.52],[right-6*s,foot-5],[x+5*s,foot+5]]);
      poly(rock,[[left+1,foot-4],[left+2*s,top+11*s],[x-9*s,top+5*s],[x+1*s,top+5*s],[x+8*s,top+11*s],
        [x+6*s,top+height*.33],[x+10*s,top+height*.52],[x+2*s,top+height*.71],[x+7*s,foot]]);
      poly(light,[[left+3*s,top+15*s],[left+5*s,top+12*s],[left+7*s,top+16*s],
        [left+5*s,top+height*.56],[left+7*s,foot-8],[left+3*s,foot-11],[left+1*s,top+height*.63]]);
      for(let i=0;i<7;i++){
        const hy=top+height*(.18+i*.11)+rand()*3;
        const st=left+3*s+(i%3)*2*s;
        rect(i%2?shadow:light,st,hy,(5+rand()*10)*s,Math.max(1,1.3*s));
        rect(shadow,x+8*s+(i%2)*3*s,hy+5*s,5*s,1.4*s);
      }
      for(let k=0;k<3;k++){
        const tx=x+(k-1)*7*s, ty=top+Math.abs(k-1)*3*s;
        rect(p[8],tx-4*s,ty-5*s,8*s,8*s);
        rect(p[9],tx-3*s,ty-7*s,6*s,3*s);
        rect(p[9],tx-6*s,ty-4*s,6*s,2*s);
      }
      rect(shadow,left-2*s,foot-1,27*s,2);
    }
    const far = [
      [[37,102,19,71],[68,93,31,83],[108,109,25,65],[156,114,21,86],[188,97,25,76],[219,128,20,70],[287,132,18,66],[374,356,16,62],[417,346,25,64],[553,337,25,74],[598,333,29,87],[629,350,19,65]],
      [[25,95,22,64],[64,124,19,83],[109,121,29,92],[159,103,24,71],[181,116,23,85],[405,102,21,61],[449,102,30,71],[492,112,21,73],[573,399,32,88],[613,414,22,81]],
      [[22,136,21,77],[54,128,25,86],[91,151,30,88],[124,141,22,68],[166,132,25,80],[205,107,25,62],[347,369,29,62],[391,398,23,79],[560,334,22,71],[603,326,32,88],[625,349,23,83]]
    ][variant];
    const near = [
      [[46,167,36,119],[97,153,44,105],[147,171,25,113],[182,147,36,101],[268,152,32,93],[315,164,24,72],[367,373,30,91],[424,253,28,57],[593,377,37,113],[630,412,38,101]],
      [[51,171,29,94],[85,185,38,130],[127,159,26,101],[209,170,26,103],[329,89,34,70],[391,117,32,94],[470,121,37,93],[389,401,26,78],[500,421,35,77],[602,389,27,106]],
      [[36,217,36,147],[83,192,39,123],[133,171,37,119],[185,154,22,76],[312,400,34,104],[366,354,25,103],[504,232,28,59],[568,369,38,116],[619,398,40,113]]
    ][variant];

    g.globalAlpha=.60;
    far.forEach(a=>column(...a,false));
    // A translucent band between the distant and nearest rocks.
    g.globalAlpha=.19;
    for(let i=0;i<30;i++){
      const x=rand()*W,y=46+rand()*365,w=21+rand()*62;
      rect(p[4],x,y,w,2);
      if(i%3===0)rect(p[4],x+8,y+2,w*.58,2);
    }
    g.globalAlpha=.74;
    near.forEach(a=>column(...a,true));

    // A narrow, stepped swash of haze below the bases reads as atmosphere, not water.
    g.globalAlpha=.21;
    for(const [x,y,w,h] of near){
      rect(p[4],x-w*.58,y-4,w*1.25,2);
      rect(p[4],x-w*.9,y+2,w*1.55,2);
      if(h>90)rect(p[4],x-w*.59,y+4,w*1.3,2);
      rect(p[4],x-w*.93,y+13,w*.82,1);
    }
    function pavilion(x,y,s){
      const R=(c,dx,dy,w,h)=>rect(c,x+dx*s,y+dy*s,w*s,h*s);
      const Q=(c,a)=>poly(c,a.map(([u,v])=>[x+u*s,y+v*s]));
      R(p[6],-18,17,36,3);R(p[7],-15,16,30,2);
      R(p[11],-12,3,24,13);
      R(p[0],-9,6,7,10);R(p[0],2,6,7,10);
      R(p[7],-11,4,2,12);R(p[7],-1,4,2,12);R(p[7],9,4,2,12);
      Q(p[10],[[-21,5],[-16,2],[-9,-6],[-3,-6],[0,-10],[3,-6],[9,-6],[16,2],[21,5],[9,7],[-9,7]]);
      Q(p[7],[[-16,3],[-8,-3],[-2,-4],[4,-4],[12,0],[16,3],[7,3],[-7,3]]);
      R(p[10],-1,-13,2,5);R(p[10],-18,6,36,2);
    }
    // Simple original lookout silhouettes echo the illustrated map.
    g.globalAlpha=.83;
    if(variant===0)pavilion(275,104,.66);
    if(variant===2){pavilion(162,111,.74);pavilion(337,299,.66);}
    g.restore();
  }
// Historic Athens: original pixel-art landmarks and building fabric. Scenery only.
  function paintAthens(g,course,hole,mono) {
    const palettes={
      floor:['#594b44','#454545'], joints:['#46413d','#373737'], steps:['#9b8165','#747474'],
      paving:['#796856','#626262'], palePave:['#917c63','#777777'], shade:['#2f2a29','#292929'],
      wall:['#ba956b','#919191'], stucco:['#c3ae88','#aaa'], blue:['#446369','#5b5b5b'],
      darkRoof:['#593332','#404040'], roof:['#9c503e','#686868'], ochreRoof:['#ac704a','#777777'],
      roofHi:['#c2865d','#878787'], roofSeam:['#794639','#5a5a5a'], green:['#566849','#606060'],
      darkGreen:['#354b38','#404040'], leaf:['#768557','#767676'], cliff:['#9b7c5c','#777777'],
      cliffShade:['#6f5645','#595959'], cliffTop:['#ad936e','#919191'], ivory:['#e2cc9e','#cbcbcb'],
      marble:['#c2a882','#ababab'], pillar:['#b99c73','#9b9b9b'], room:['#6b513a','#555'],
      dome:['#6c6c58','#686868'], domeHi:['#949477','#878787'], flag:['#678f93','#818181'],
      awning:['#9e6552','#707070'], awningHi:['#d7bb87','#ababab']
    };
    // Keep all decoration strictly outside the playable road and sidewalk.
    g.save();
    g.beginPath();
    for(let y=0;y<H;y+=4) {
      let from=-1;
      for(let x=0;x<=W;x+=4) {
        const outside=x<W && fairDistance(course,x+2,y+2)>90;
        if(outside && from<0)from=x;
        else if(!outside && from>=0){g.rect(from,y,x-from,4);from=-1;}
      }
    }
    g.clip();

    const color=k=>palettes[k][mono?1:0];
    const P=(k,x,y,w,h)=>pixel(g,color(k),x,y,w,h);
    const shape=(k,points)=>{
      g.fillStyle=color(k);g.beginPath();
      for(let i=0;i<points.length;i++) {
        const [x,y]=points[i];if(i)g.lineTo(x,y);else g.moveTo(x,y);
      }
      g.closePath();g.fill();
    };
    const rng=(()=>{let v=4999+hole*583;return()=>((v=(Math.imul(v,1664525)+1013904223)>>>0)/4294967296);})();
    P('floor',0,0,W,H);
    for(let y=0;y<H;y+=8)for(let x=(y%16?0:-7);x<W;x+=14){
      if(rng()<.48)P(rng()<.78?'joints':'paving',x,y,7+Math.round(rng()*5),1);
      if(rng()<.15)P('joints',x+11,y+1,1,4);
    }
    function olive(x,y,s=1) {
      const R=(k,dx,dy,w,h)=>P(k,x+dx*s,y+dy*s,w*s,h*s);
      R('shade',-7,1,16,3);R('cliffShade',-1,-5,2,9);
      R('darkGreen',-6,-7,14,6);R('darkGreen',-4,-11,10,10);
      R('green',-7,-8,12,5);R('green',-4,-12,9,8);
      R('leaf',-3,-12,6,3);R('leaf',-6,-9,4,2);
    }
    function cypress(x,y,s=1) {
      const R=(k,dx,dy,w,h)=>P(k,x+dx*s,y+dy*s,w*s,h*s);
      R('shade',-2,-1,12,3);R('cliffShade',-1,-6,2,9);
      R('darkGreen',-5,-15,10,13);R('darkGreen',-3,-24,6,21);
      R('green',-4,-16,7,10);R('green',-2,-24,4,13);R('leaf',-1,-23,2,13);
    }
    function tileRoof(x,y,w,h,k,face) {
      const d=Math.max(7,Math.round(h*.25)), k2=k==='roof'?'ochreRoof':'roof';
      P('shade',x+3,y+4,w+7,h+7);
      P('wall',x+2,y+6,w,h-5);P(face,x+2,y+7,w-3,h-7);
      shape('darkRoof',[[x+2,y+d],[x+8,y],[x+w-3,y],[x+w+2,y+d],[x+w+1,y+h-d+2],[x,y+h-d+2]]);
      P(k,x+2,y+d,w-1,h-2*d+1);
      shape(k2,[[x+4,y+d],[x+9,y+2],[x+w-5,y+2],[x+w-1,y+d]]);
      P('roofHi',x+8,y+d,w-12,2);
      for(let row=y+d+4;row<y+h-d;row+=4){
        P('roofSeam',x+3,row,w-3,1);
        for(let c=x+4+((row-y)%8?0:3);c<x+w-1;c+=6)P('roofHi',c,row-2,1,2);
      }
      for(let win=x+6;win<x+w-4;win+=11){
        P('room',win,y+h-d+4,5,4);
        P('blue',win+1,y+h-d+4,2,3);
        P('marble',win,y+h-d+8,5,1);
      }
      if(w>25){
        const cx=x+Math.floor(w*.77);
        P('shade',cx+1,y+5,5,6);P('marble',cx,y+2,5,6);P('darkRoof',cx-1,y+1,7,2);
      }
    }
    function quarter(x,y,n,dx,dy,seed) {
      for(let i=0;i<n;i++){
        const xx=x+i*dx, yy=y+i*dy+((i+seed)%3===0?3:0);
        const w=dx-7+(i%2===0?0:1), h=30+((i+seed)%3)*7;
        tileRoof(xx,yy,w,h,(i+seed)%3?'roof':'ochreRoof',(i+seed)%4?'stucco':'marble');
      }
    }
    function garden(x,y,w,h,n) {
      P('shade',x+3,y+4,w,h);P('joints',x,y,w,h);P('darkGreen',x+2,y+2,w-4,h-4);
      for(let i=0;i<n;i++){
        const xx=x+5+rng()*(w-10), yy=y+7+rng()*(h-13);
        P('green',xx-3,yy,7,4);
        olive(xx,yy,.7+rng()*.4);
      }
    }
    function temple(x,y,s,columns=8) {
      const R=(k,dx,dy,w,h)=>P(k,x+dx*s,y+dy*s,w*s,h*s);
      R('shade',2,31,112,12);
      R('cliffShade',0,32,112,7);R('marble',0,30,112,4);R('ivory',5,28,103,3);
      R('pillar',8,26,97,3);R('ivory',10,24,94,3);
      R('room',12,7,89,18);
      for(let j=0;j<columns;j++){
        const cx=13+j*84/(columns-1);
        R('pillar',cx,7,6,18);R('ivory',cx,8,2,16);
        R('marble',cx-1,7,8,2);R('marble',cx-1,23,8,2);
      }
      R('marble',8,3,98,5);R('ivory',8,2,98,2);
      shape('cliffShade',[[x+7*s,y+2*s],[x+56*s,y-15*s],[x+106*s,y+2*s]]);
      shape('ivory',[[x+12*s,y+1*s],[x+56*s,y-12*s],[x+101*s,y+1*s]]);
      shape('marble',[[x+29*s,y-.2*s],[x+56*s,y-8*s],[x+85*s,y-.2*s]]);
      for(let j=0;j<14;j++)R('pillar',14+j*6,4,2,2);
    }
    function steppedCliff(x,y,w,h) {
      P('shade',x+7,y+9,w,h);
      shape('cliffShade',[[x+9,y],[x+w-22,y],[x+w-22,y+7],[x+w,y+7],[x+w,y+h-8],[x+w-16,y+h-8],[x+w-16,y+h],[x+14,y+h],[x+14,y+h-9],[x,y+h-9],[x,y+13],[x+9,y+13]]);
      shape('cliff',[[x+13,y],[x+w-25,y],[x+w-25,y+8],[x+w-4,y+8],[x+w-7,y+h-15],[x+w-20,y+h-10],[x+18,y+h-10],[x+13,y+h-18],[x+4,y+h-19],[x+4,y+15],[x+13,y+15]]);
      P('cliffTop',x+17,y+5,w-38,h-25);
      for(let i=0;i<12;i++){
        const xx=x+12+rng()*(w-23), yy=y+h-23+rng()*12;
        P(i%2?'cliffShade':'cliffTop',xx,yy,5+rng()*14,2);
      }
    }
    function openSquare(x,y,w,h) {
      P('shade',x+5,y+5,w+2,h+2);
      P('paving',x,y,w,h);
      for(let j=4;j<h-1;j+=7)for(let k=2;k<w-7;k+=11){
        const xx=x+k+(j%14===4?3:0), yy=y+j;
        P(j%14===4?'palePave':'steps',xx,yy,8,2);
      }
      P('steps',x,y,w,2);P('steps',x,y,2,h);
    }
    function stall(x,y,w,stripe) {
      P('shade',x+3,y+3,w+2,20);P('room',x+2,y+7,w-3,12);
      P(stripe,x,y,w,10);
      for(let xx=x;xx<x+w-3;xx+=6)P('awningHi',xx,y+1,3,9);
      P('marble',x+1,y+13,w-2,2);P('shade',x+3,y+16,2,3);P('shade',x+w-4,y+16,2,3);
    }
    function mosque(x,y) {
      P('shade',x+4,y+9,97,56);
      P('marble',x,y+14,91,50);P('wall',x+3,y+19,85,42);
      P('ivory',x,y+14,91,3);P('ivory',x+4,y+31,82,3);
      P('room',x+10,y+41,71,14);
      for(let j=0;j<5;j++){
        const xx=x+12+j*14;
        P('pillar',xx,y+37,10,17);P('shade',xx+2,y+42,6,12);P('shade',xx+4,y+39,3,5);
      }
      P('marble',x-4,y+56,99,5);P('ivory',x-1,y+55,94,2);
      const domeA=(dx,dy,scale)=>{
        const Q=(k,a,b,w,h)=>P(k,x+dx+a*scale,y+dy+b*scale,w*scale,h*scale);
        Q('dome',-18,8,36,8);Q('dome',-16,4,32,8);Q('dome',-12,0,24,8);
        Q('dome',-8,-3,16,6);Q('domeHi',-9,0,15,3);Q('domeHi',-13,4,12,2);
        Q('cliffShade',-18,13,36,2);Q('ivory',-1,-5,2,3);
      };
      domeA(17,9,.55);domeA(73,9,.55);domeA(45,2,1.07);
    }
    if(hole===4){
      steppedCliff(43,59,185,112);
      garden(45,169,137,39,14);
      temple(68,87,1.07);
      for(const [x,y] of [[53,146],[218,122],[197,152],[54,183],[86,180],[123,163],[174,183],[206,163]])cypress(x,y,.82);
      quarter(9,41,1,30,0,2);
      quarter(243,14,4,34,-2,1);
      quarter(243,62,3,28,-9,3);
      quarter(320,341,6,36,-7,2);
      quarter(412,397,6,34,-5,0);
      quarter(471,281,4,38,-8,3);
      quarter(563,233,2,33,3,2);
      for(let s=0;s<8;s++)P(s%2?'steps':'palePave',442+s*3,355+s*3,3,19);
      garden(361,377,45,35,5);
      olive(592,338,1.15);olive(516,351,1.10);
    } else if(hole===6){
      openSquare(13,234,167,126);
      openSquare(41,345,193,62);
      mosque(40,252);
      stall(20,338,34,'awning');stall(65,335,31,'green');
      stall(104,334,31,'awning');stall(144,336,29,'green');
      stall(73,370,31,'green');stall(113,368,34,'awning');stall(157,367,34,'green');
      olive(17,315,1.1);olive(158,309,1.1);olive(201,362,1.08);olive(227,394,.95);
      quarter(281,12,7,42,0,4);
      quarter(380,72,6,39,-3,2);
      quarter(456,129,4,40,2,0);
      quarter(513,182,4,36,5,1);
      quarter(245,385,4,34,1,1);
      garden(505,103,57,19,5);
      // Station plaza's small glazed entrance canopy.
      P('shade',244,325,59,28);P('steps',242,322,58,24);
      P('blue',245,323,52,15);P('ivory',245,324,52,2);
      for(let x=251;x<297;x+=8)P('flag',x,326,1,10);
      P('palePave',244,340,53,3);
    } else {
      steppedCliff(25,54,177,91);
      temple(50,75,1.07,6);
      garden(13,140,171,78,25);
      for(const [x,y] of [[26,126],[190,112],[38,186],[151,157],[92,207],[161,209]])cypress(x,y,1);
      quarter(222,8,5,37,2,0);
      quarter(224,67,4,38,-7,1);
      quarter(194,129,3,30,-8,2);
      openSquare(507,237,106,111);
      garden(514,245,92,82,16);
      olive(523,334,1.17);olive(592,340,1.15);
      quarter(466,361,5,36,-2,3);
      quarter(313,379,3,36,-6,0);
      for(let x=210;x<277;x+=11){
        P('cliffShade',x,189-(x-210)*.18,9,6);
        P('marble',x,186-(x-210)*.18,9,3);
      }
      P('marble',552,214,75,4);P('steps',556,216,70,3);
      for(let x=559;x<621;x+=12){P('pillar',x,211,5,5);P('ivory',x,211,3,2);}
    }
    g.restore();
  }
  // Original miniature city map. The skyline, streets and piers are scenery only;
  // the bright roof rectangles painted on top are the collision surfaces.
  function paintSanFrancisco(g, course, hole, mono) {
    const mode = hole === 5 ? 0 : hole === 8 ? 1 : 2;
    const palette = mono ?
      [
        ['#1d1d1d','#262626','#383838','#323232','#4b4b4b','#222222',['#444444','#454545','#404040','#4a4a4a'],'#383838','#717171','#545454','#626262','#555555'],
        ['#242424','#303030','#454545','#323232','#515151','#272727',['#4b4b4b','#4d4d4d','#454545','#535353'],'#3d3d3d','#767676','#5b5b5b','#6b6b6b','#636363'],
        ['#1b1b1b','#242424','#373737','#2d2d2d','#484848','#1d1d1d',['#454545','#484848','#3d3d3d','#505050'],'#373737','#727272','#575757','#646464','#5f5f5f']
      ][mode] :
      [
        ['#243041','#293d4d','#3f5260','#353945','#555454','#28323d',['#52464f','#514c55','#464953','#5a4a50'],'#393845','#777287','#655a66','#9a6b5e','#415753'],
        ['#1c343e','#23454d','#40636a','#303c3e','#506060','#25343a',['#425757','#525c54','#495456','#4c5e5c'],'#353e43','#758984','#586d69','#9b7660','#456552'],
        ['#272f42','#343e52','#465774','#35343f','#505151','#282530',['#51444b','#5a5054','#454652','#524b54'],'#38333f','#81798b','#635867','#a08762','#4e5853']
      ][mode];
    const [water,tide,foam,ground,street,shadow,roofTiles,wall,light,trim,accent,green] = palette;
    const coast = [
      [[0,105],[88,94],[111,84],[219,76],[287,61],[322,44],[406,34],[440,17],[471,-12],[660,-12],[660,440],[-12,440],[-12,105]],
      [[0,6],[88,5],[150,22],[240,27],[297,53],[341,61],[392,88],[438,113],[465,149],[515,163],[568,194],[614,219],[660,220],[660,440],[-12,440],[-12,6]],
      [[0,24],[127,24],[179,44],[280,45],[322,63],[385,57],[431,45],[476,35],[520,21],[560,27],[612,31],[617,70],[615,124],[621,157],[625,196],[640,231],[660,258],[660,440],[-12,440],[-12,24]]
    ][mode];
    const R = (c,x,y,w,h) => pixel(g,c,x,y,w,h);
    const path = v => {
      g.beginPath();
      v.forEach(([x,y],i)=>i ? g.lineTo(Math.round(x),Math.round(y)) : g.moveTo(Math.round(x),Math.round(y)));
    };
    const polygon = (c,v) => { path(v); g.closePath(); g.fillStyle=c; g.fill(); };
    const line = (c,width,v) => { path(v); g.strokeStyle=c; g.lineWidth=width; g.stroke(); };
    let seed = (0x5f109 + hole*7901) >>> 0;
    const rand = () => { seed=(Math.imul(seed,1664525)+1013904223) >>> 0; return seed/4294967296; };
    g.save();
    g.lineJoin='miter'; g.lineCap='butt';
    R(water,0,0,W,H);
    for(let i=0;i<490;i++) {
      const x=rand()*W, y=rand()*H;
      R(i%7===0?foam:tide,x,y,3+(i%6)*2,1);
    }
    // Inside the bay, short finger piers break up the shoreline.
    const piers = [
      [[125,87,126,67],[156,84,153,59],[198,80,197,49],[239,71,234,48],[276,64,265,41]],
      [[449,125,489,103],[488,157,516,134],[530,169,573,135],[570,196,611,166]],
      [[270,45,270,21],[293,49,312,22],[339,61,349,32],[406,53,405,29],[469,37,465,13],[614,40,637,32],[623,183,648,173]]
    ][mode];
    for(const [x,y,ex,ey] of piers) {
      line(shadow,10,[[x+3,y+3],[ex+3,ey+3]]);
      line(trim,8,[[x,y],[ex,ey]]);
      line(street,4,[[x,y],[ex,ey]]);
      R(foam,ex-2,ey-1,4,2);
    }
    polygon(ground,coast);
    line(trim,5,coast.slice(0,-3));
    line(street,2,coast.slice(0,-3));

    g.save();
    path(coast); g.closePath(); g.clip();
    // Hilly grid with staggered contour heights. The bold linear roofs stay
    // legible against this darker, tighter street fabric.
    const skew = mode===0 ? .19 : mode===1 ? -.13 : -.22;
    const warp = (x,y) => [x+skew*y, y + Math.round(8*Math.sin(x*.012+y*.008+mode))];
    const blockW = mode===1 ? 69 : 63, blockH = mode===2 ? 55 : 58;
    for(let y=-60;y<H+70;y+=blockH) {
      const points=[];
      for(let x=-120;x<=W+120;x+=24) points.push(warp(x,y));
      line(shadow,11,points); line(street,7,points);
      if(y%(blockH*2)!==-60) line(trim,1,points.map(([a,b])=>[a,b-4]));
    }
    for(let x=-108;x<W+125;x+=blockW) {
      const points=[];
      for(let y=-70;y<=H+80;y+=24) points.push(warp(x,y));
      line(shadow,12,points); line(street,8,points);
    }
    for(let y=-59;y<H+35;y+=blockH) for(let x=-107;x<W+95;x+=blockW) {
      const k=(x+107)/blockW+(y+59)/blockH;
      if((k+mode)%7===0) {
        const [px,py]=warp(x+10,y+12);
        R(shadow,px+1,py+3,blockW-19,blockH-17);
        R(green,px,py,blockW-20,blockH-18);
        for(let t=0;t<9;t++){
          const a=px+rand()*(blockW-25),b=py+rand()*(blockH-22);
          R(shadow,a,b+1,5,4);R(trim,a+1,b,3,3);
        }
        continue;
      }
      for(let dy=12;dy<blockH-8;dy+=25) for(let dx=9;dx<blockW-9;dx+=17) {
        const [px,py]=warp(x+dx,y+dy);
        const w=11+Math.round(rand()*5), h=10+Math.round(rand()*7);
        const rise=dy<20 ? 4+Math.round(rand()*6) : 4;
        const c=roofTiles[Math.floor(rand()*roofTiles.length)];
        R(shadow,px+3,py+rise,w+2,h+4);
        R(wall,px,py+rise,w,h);
        R(c,px,py,w,h);
        R(trim,px,py,w,1); R(trim,px,py,1,h);
        if((dx+mode)%3!==0) {
          polygon(shadow,[[px+w/2,py+1],[px+w-1,py+h-1],[px+1,py+h-1]]);
          polygon(c,[[px+w/2,py+3],[px+w-2,py+h-2],[px+2,py+h-2]]);
          line(trim,1,[[px+w/2,py+3],[px+w/2,py+h-2]]);
        } else R(light,px+2,py+2,3,2);
        for(let a=2;a<w-2;a+=4) R(light,px+a,py+h+1,2,2);
      }
    }
    // One muted cable-car track peeks out from beneath the roofs on every map.
    const rail = [
      [[-30,202],[53,208],[113,217],[175,212],[239,139],[295,127],[360,132],[411,132]],
      [[-12,340],[126,350],[217,353],[287,340],[363,282],[425,181],[508,170]],
      [[-6,196],[89,203],[151,188],[216,173],[267,181],[325,212],[379,235],[493,264]]
    ][mode];
    line(shadow,12,rail);line(street,9,rail);
    line(trim,1,rail.map(([x,y])=>[x,y-2]));
    line(trim,1,rail.map(([x,y])=>[x,y+2]));
    const [tx,ty,dir] = [[103,214,.12],[313,321,-.62],[168,182,-.27]][mode];
    g.save();g.translate(tx,ty);g.rotate(dir);
    R(shadow,-13,-8,27,18); R(accent,-12,-9,24,15); R(wall,-9,-8,18,10);
    R(light,-8,-7,17,3); R(trim,-11,2,22,3);
    for(let i=-8;i<=8;i+=4)R(light,i,-2,2,3);
    g.restore();
    g.restore();

    if(mode===0) {
      // Russian Hill: Lombard's tight switchbacks and a low Ghirardelli-style
      // waterfront clock tower, separated from the usable rooftops.
      const bends=[[64,134],[112,137],[115,144],[111,151],[70,153],[67,158],[71,163],[115,167],[118,173],[113,180],[65,182],[60,190]];
      line(green,23,bends);line(shadow,12,bends);line(trim,8,bends);
      for(const [x,y] of [[59,139],[125,151],[59,162],[125,171],[129,184],[52,181]]) {
        R(shadow,x-4,y,9,7);R(green,x-4,y-2,8,6);R(light,x-1,y-2,2,1);
      }
      R(shadow,267,91,51,29);R(roofTiles[0],263,83,49,30);R(light,263,82,48,2);
      R(wall,275,69,18,27);R(trim,273,68,22,3);R(light,281,76,6,6);
      R(wall,284,77,1,4);R(wall,284,80,2,1);
      polygon(accent,[[273,68],[284,59],[295,68]]);
      R(shadow,284,55,1,5);
      for(let x=268;x<308;x+=9)R(trim,x,100,4,7);
    } else if(mode===1) {
      // Telegraph Hill: the rounded summit and Coit Tower over the piers.
      polygon(shadow,[[442,185],[452,157],[476,143],[508,146],[522,164],[524,184],[508,203],[474,207],[451,199]]);
      polygon(green,[[438,178],[450,150],[477,137],[506,143],[518,157],[521,178],[505,198],[474,201],[449,193]]);
      line(trim,3,[[449,187],[460,178],[470,179],[492,185],[506,175],[508,157]]);
      polygon(shadow,[[474,181],[487,170],[506,178],[502,186],[483,189]]);
      R(wall,476,147,23,31);R(trim,478,136,18,41);R(light,479,131,14,43);
      R(trim,490,132,4,39);R(shadow,478,134,17,3);
      for(let x=480;x<=491;x+=4)R(wall,x,137,2,6);
      R(trim,477,129,18,4);R(light,481,127,11,3);R(wall,483,173,5,7);
      // Suspension bridge silhouette beyond the shoreline.
      const towers=[[481,61],[563,91],[622,111]];
      line(water,9,[[427,41],[640,119]]);line(light,2,[[428,40],[640,118]]);
      for(const [x,y] of towers){
        line(trim,2,[[x-2,y+5],[x-2,y-19],[x+3,y-19],[x+3,y+7]]);
        R(light,x-3,y-15,8,1);R(light,x-3,y-9,8,1);R(light,x-3,y-4,8,1);
      }
      for(let i=0;i<towers.length-1;i++){
        const [x,y]=towers[i], [nx,ny]=towers[i+1];
        const wire=[];
        for(let j=0;j<=10;j++){
          const t=j/10, u=x+(nx-x)*t, v=y+(ny-y)*t, lift=17-12*4*t*(1-t);
          wire.push([u,v-lift]);if(j%2===0)line(trim,1,[[u,v-lift],[u,v]]);
        }
        line(light,1,wire);
      }
    } else {
      // North Beach lookout: the pyramidal skyline and the towers of the
      // square. Their low-key colors do not mimic a safe landing surface.
      const x=475,y=358;
      polygon(shadow,[[x-25,y+7],[x-10,y-3],[x+24,y-2],[x+40,y+9],[x+14,y+18]]);
      polygon(trim,[[x,y-86],[x-18,y+3],[x+3,y+9]]);
      polygon(light,[[x,y-86],[x+15,y+1],[x+3,y+9]]);
      polygon(wall,[[x,y-86],[x+5,y+8],[x+15,y+1]]);
      for(let i=15;i<79;i+=8){
        const a=3+(i-13)/6;
        line(shadow,1,[[x-a,y-86+i],[x+1,y-84+i],[x+a*.7,y-85+i]]);
      }
      line(light,1,[[x,y-86],[x,y-92]]);
      for(const dx of [-14,14]){
        const ax=170+dx;
        R(wall,ax-5,109,10,38);R(trim,ax-4,110,7,34);
        polygon(light,[[ax,92],[ax-5,112],[ax+5,112]]);
        R(shadow,ax-1,116,2,7);
      }
      R(wall,153,134,35,19);
      polygon(trim,[[151,135],[170,122],[191,136]]);
      R(shadow,168,140,5,13);
    }
    g.restore();
  }
  function urbanLandscape(course, hole) {
    const g=paint, roof=course.venue==='rooftop',
      c=roof ? ROOF_COLORS : STREET_COLORS, r=urbanNoise(0x2174+hole*17);
    const P=(shade,x,y,w,h)=>pixel(g,shade,x,y,w,h);
    const speckle=(shade,x,y,w,h)=>{for(let i=0;i<Math.floor(w*h/180);i++)P(shade,x+r()*w,y+r()*h,1+(i%3===0),1);};
    // All colored surfaces correspond to safe landing geometry; buildings below are scenery.
    P(c.void,0,0,W,H);
    const building=(x,y,w,h,i,muted=false)=>{
      P(c.shadow,x+5,y+7,w,h); P(muted ? c.voidBlock : c.building[i%3],x,y,w,h);
      P(muted?c.voidEdge:c.tile,x,y,w,2); P(muted?c.voidEdge:c.tile,x,y,2,h);
      for(let j=12;j<h-12;j+=17)for(let k=11;k<w-11;k+=20)
        P(muted ? c.voidEdge : r()>.31 ? c.glass : c.shadow,x+k,y+j,8,3);
    };
    if(roof){
      paintSanFrancisco(g,course,hole,false);
      for(const [x,y,w,h] of course.roofs){
        P(c.shadow,x+5,y+5,w+5,h+19);
        P(c.wall,x,y+10,w,h+10);
        for(let u=8;u<w-5;u+=15)P(c.glass,x+u,y+h+6,7,7);
        P(c.deck,x,y,w+1,h+1);
        speckle(c.tile,x+3,y+3,w-7,h-7);
        for(let u=15;u<w;u+=18)P(c.deckLine,x+u,y+4,1,h-8);
        for(let v=15;v<h;v+=18)P(c.deckLine,x+4,y+v,w-8,1);
        P(c.edge,x,y,w+1,3); P(c.edge,x,y,3,h+1);
        P(c.edge,x+w-2,y,3,h+1); P(c.edge,x,y+h-2,w+1,3);
        for(let u=7;u<w-5;u+=12) {P(c.tile,x+u,y+1,6,1); P(c.tile,x+u,y+h-1,6,1);}
      }
      g.textAlign='center';g.font='bold 8px monospace';g.fillStyle=c.edge;
      course.roofs.forEach(([x,y,w,h],i)=>g.fillText('ROOF '+String.fromCharCode(65+i),x+w/2,y+h-11));
    }else{
      const line=(shade,width)=>{
        g.strokeStyle=shade;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.beginPath();
        course.centerline.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
      };
      line(c.edge,168);line(c.deck,163);line(c.asphaltEdge,126);line(c.asphalt,121);
      for(let i=0;i<1900;i++){
        const x=r()*W,y=r()*H,d=fairDistance(course,x,y);
        if(d<58)P(c.asphaltMark,x,y,1+(i%4===0),1);
        else if(d<80&&d>65&&i%3===0)P(c.deckLine,x,y,3,1);
      }
      // Offset the paving seams so they read as cobbles, not a highway centerline.
      for(let y=8;y<H;y+=8)for(let x=(y%16?5:0);x<W;x+=12){
        if(fairDistance(course,x+5,y)<57){P(c.asphaltMark,x,y,10,1);P(c.asphaltMark,x,y-3,1,3);}
      }
      for(const [x,y] of course.crossings || [[108,303],[529,112]])for(let j=-42;j<=42;j+=9)P(c.edge,x-6,y+j,13,4);
      for(const [x,y,w,h,i] of course.blocks || [[0,20,108,160,0],[118,-15,99,138,1],[230,0,110,116,2],
        [351,-22,65,132,0],[430,-43,92,73,2],[542,-53,98,81,1],[358,313,97,107,1],
        [472,285,86,135,0],[571,226,71,194,2],[0,400,203,37,2],[215,398,123,40,0]])
        building(x,y,w,h,i);
      paintAthens(g,course,hole,false);
      for(let i=0;i<course.centerline.length;i++){
        const [x,y]=course.centerline[i];
        if(x<0||x>W)continue;
        for(const yy of [y-66,y+66]){
          P(c.shadow,x+8,yy+2,10,3);P(c.lamp,x+4,yy-14,2,18);P(c.lamp,x+4,yy-14,8,2);P(c.lane,x+10,yy-12,3,2);
        }
      }
    }
    for(const b of course.blockers){
      const {x,y,r}=b;
      if(b.kind==='car'){
        P(c.shadow,x-r-2,y-9,2*r+5,20);P(c.ink,x-r+2,y-9,2*r-4,18);
        P(c.cars[b.paint],x-r,y-7,2*r,14);
        P(c.glass,x-7,y-6,15,12);P(c.cars[b.paint],x-3,y-7,7,14);
        P(c.edge,x-r+1,y-6,2,3);P(c.edge,x-r+1,y+3,2,3);
        P(c.lane,x+r-4,y-6,3,3);P(c.lane,x+r-4,y+3,3,3);
      } else if(b.kind==='vent'){
        P(c.shadow,x-r+4,y-r+8,2*r,2*r-1);P(c.ink,x-r+1,y-r+2,2*r-2,2*r-2);
        P(c.glass,x-r+3,y-r+4,2*r-6,2*r-6);P(c.edge,x-r+3,y-r+4,2*r-6,2);
        for(let j=-r+7;j<r-4;j+=4)P(c.ink,x-r+6,y+j,2*r-12,2);
      } else {
        P(c.shadow,x-r,y-6,2*r+3,15);P(c.edge,x-r,y-7,2*r,12);
        for(let j=-r;j<r-2;j+=6)P(c.ink,x+j,y-7,3,10);
      }
    }
    const tee=course.tee, pin=course.pin;
    P(c.ink,tee.x-26,tee.y-15,51,29);P(c.tee,tee.x-23,tee.y-12,45,23);
    for(let i=0;i<4;i++)P(c.edge,tee.x-20+i*10,tee.y+7,5,2);
    g.font='bold 8px monospace';g.fillStyle=c.ink;g.textAlign='center';g.fillText('TEE',tee.x,tee.y+3);
    for(let row=-6;row<=6;row++){
      const width=Math.round(24*Math.sqrt(1-(row/6.2)**2));
      P(row%2?c.target:c.tee,pin.x-width,pin.y+row*3,width*2,3);
    }
    drawnCourse=hole;
  }
  function landscape(course, hole) {
    if(course.venue) {urbanLandscape(course,hole);return;}
    if (!paint) return;
    const p = course.palette, r = seeded(0x2a31 + hole * 81), g = paint;
    pixel(g,p[0],0,0,W,H);
    for (let y = 0; y < H; y += 4) {
      for (let x = 0; x < W; x += 4) {
        const d = fairDistance(course,x+2,y+2), sway = 5*Math.sin(x*.026)+6*Math.cos(y*.041);
        if (d <= course.width*.5+sway) {
          const stripes = Math.floor((x*.39 + y*.65) / 29) % 2;
          const shade = d > course.width*.42+sway ? p[2] : stripes ? p[3] : p[4];
          pixel(g,shade,x,y,4,4);
        } else if (d <= course.width*.5+20+sway) pixel(g,p[1],x,y,4,4);
        else if (r()<.20) pixel(g,p[1],x,y,4,3);
      }
    }
    for (let i=0;i<2000;i++) {
      const x=Math.floor(r()*W), y=Math.floor(r()*H);
      if(fairDistance(course,x,y)>course.width*.6 || pondAt(course,x,y,3)) continue;
      g.globalAlpha=.15+r()*.38;
      pixel(g,r()<.45?p[1]:p[5],x,y,i%5?2:5,1+(i%3===0));
      if(i%21===0){pixel(g,p[5],x,y-3,2,5);pixel(g,p[5],x+3,y-5,1,4);pixel(g,p[1],x-2,y,7,1);}
      g.globalAlpha=1;
    }
    for (let y=0;y<H;y+=3) for(let x=0;x<W;x+=3) {
      if(pondAt(course,x,y,3)) {
        const deep=pondAt(course,x,y,-4), wet=pondAt(course,x,y,-1);
        pixel(g,deep?'#186264':wet?'#327d75':'#9e7b48',x,y,3,3);
      }
    }
    for(let i=0;i<88;i++){
      const x=r()*W,y=r()*H;
      if(pondAt(course,x,y,-8)){pixel(g,i%3?'#458c82':'#8cb8a1',x,y,4+r()*12,1+(i%2));}
    }
    paintZhangjiajie(g,course,hole,false);
    for(const t of [...course.trees].sort((a,b)=>a[1]-b[1])) pine(g,t[0],t[1],t[2]/14,hole===3?2:hole-1);
    const {x,y}=course.tee;
    polygon(g,'#1b3021',[[x-32,y+13],[x-19,y-15],[x+22,y-15],[x+15,y+17],[x-32,y+17]]);
    polygon(g,'#c9bb84',[[x-29,y+13],[x-17,y-12],[x+19,y-12],[x+12,y+14]]);
    for(let i=0;i<60;i++){
      const dx=r()*33-16,dy=r()*19-9;
      pixel(g,i%2?'#a78653':'#e6cc9a',x+dx,y+dy,1+(i%3===0),1);
    }
    pixel(g,'#dbc17e',x-25,y+15,38,2);
    const bx=course.pin.x,by=course.pin.y;
    for(let row=-5;row<=5;row++) {
      const half=Math.round(26*Math.sqrt(1-(row/5.3)**2));
      pixel(g,row%2?'#8da742':'#94ad48',bx-half,by+row*3,half*2,3);
    }
    pixel(g,'#20372b',bx-22,by+4,45,4);
    drawnCourse = hole;
  }
  function basket(g, x, y, hole, t) {
    const f = (c,tx,ty,w,h)=>pixel(g,c,x+tx,y+ty,w,h);
    const dark='#15231e', steel='#849a8d', cream='#e6e2b3', bright='#fff0bb', flag='#e5a231';
    f(dark,-5,-62,9,67);f(steel,-3,-63,3,63);f(bright,-2,-63,2,62);
    f(dark,-13,-49,26,8);f('#a37b36',-11,-48,22,5);f('#facb55',-10,-48,20,2);
    for(const [xx,j] of [[-9,0],[-5,1],[0,2],[5,3],[9,4]]) {
      for(let k=0;k<18;k+=2) f(k%4===0?cream:steel,xx-xx*k*.043,-41+k,1+(j===2),2);
    }
    f(dark,-14,-28,28,5);f(dark,-12,-23,24,8);f(steel,-12,-27,24,4);f(cream,-11,-27,23,2);
    f(cream,-10,-17,20,2);for(let i=-10;i<=10;i+=5)f(steel,i,-24,2,7);
    const sway=Math.floor((t/280)%3);
    polygon(g,dark,[[x,y-68],[x+22+sway,y-60],[x,y-52]]);
    polygon(g,flag,[[x+2,y-66],[x+18+sway,y-60],[x+2,y-55]]);
    f('#ffd373',2,-65,5,3);
    f(dark,-10,-14,20,8);f('#cbb678',-8,-14,16,6);
    g.font='bold 7px monospace';g.fillStyle=dark;g.textAlign='center';g.fillText(String(hole),Math.round(x),Math.round(y-8));
  }
  function golfer(g,x,y,t,scale=1) {
    const R=(c,xo,yo,w,h)=>pixel(g,c,x+xo*scale,y+yo*scale,w*scale,h*scale);
    const ink='#152922', shirt='#e4d791';
    R('#284b26',-12,-1,24,4);R(ink,-6,-14,13,11);R('#cfb765',-5,-8,3,8);R('#eee0ac',3,-8,3,8);
    R(ink,-8,-30,16,17);R(shirt,-6,-28,12,12);R('#b5b777',-5,-18,10,3);
    R(ink,-7,-42,15,12);R('#c18152',-5,-38,10,8);R('#efb879',-3,-38,7,6);
    R(ink,-7,-43,20,5);R('#f1df99',-5,-42,16,3);
    R(ink,5,-26,13,5);R('#edc684',6,-25,11,2);
    if (!t) {R('#261e1c',-7,-2,7,3);R('#261e1c',2,-2,7,3);}
  }
  const disc = (g,x,y,z,inFlight) => {
    const cy=y-z*.64;
    if(z>2){pixel(g,'rgba(15,34,27,.48)',x-6,y,12,2);pixel(g,'rgba(15,34,27,.30)',x-3,y-1,6,4);}
    pixel(g,'#2a2218',x-7,cy-3,14,7);
    pixel(g,'#2a2218',x-5,cy-5,10,10);
    pixel(g,'#e96c27',x-6,cy-2,12,5);
    pixel(g,'#ffb442',x-5,cy-3,10,4);
    pixel(g,'#ffe298',x-3,cy-3,inFlight?5:4,2);
    pixel(g,'#f7db89',x-6,cy,12,1);
  };
  function directionGuide(g, course, p, aim, power) {
    const sim = newFlight(p.lie, aim, power);
    let last=sim.origin;
    for(let i=0; i<128; i++){
      const end=throwStep(course,sim);
      if (i%4===1) {
        g.globalAlpha=.86;
        pixel(g,'#ffd070',sim.x-1.5,sim.y-sim.height*.35-1.5,3,3);
        last=pt(sim.x,sim.y-sim.height*.35);
      }
      if(end || dist(sim,p.lie)>150) break;
    }
    g.globalAlpha=1;
    const d=12, back=-6;
    polygon(g,'#f0be60',[[last.x+Math.cos(aim)*d,last.y+Math.sin(aim)*d],[last.x+Math.cos(aim)*back-Math.sin(aim)*5,last.y+Math.sin(aim)*back+Math.cos(aim)*5],[last.x+Math.cos(aim)*back+Math.sin(aim)*5,last.y+Math.sin(aim)*back-Math.cos(aim)*5]]);
  }
  function render(t) {
    if (!context || !paint || !canvas || !canvas.getClientRects().length) return;
    const h=state?.hole || 1, course=courseFor(state), base=baseIndexFor(state), scale=course.scale || 1;
    if (drawnCourse!==base+1) landscape(COURSES[base],base+1);
    const g=context;
    g.imageSmoothingEnabled=false;g.drawImage(back,0,0,canvas.width,canvas.height);
    g.save();
    g.scale(1/scale,1/scale);
    const p=state?.players[state.activePlayer], lie=p?.lie || course.tee;
    if (aiming() || !state) directionGuide(g,course,{lie},state?.aim ?? angle(lie,course.pin),charge!==null?Math.max(.2,powerNow()):.68);
    if (lie.y <= course.pin.y) {
      if (state?.phase !== 'finished' && state?.phase !== 'holeComplete') golfer(g,lie.x-15,lie.y+5,false,.92);
      basket(g,course.pin.x,course.pin.y,h,t);
    } else {
      basket(g,course.pin.x,course.pin.y,h,t);
      if (state?.phase !== 'finished' && state?.phase !== 'holeComplete') golfer(g,lie.x-15,lie.y+5,false,.92);
    }
    if(state?.flight) disc(g,state.flight.x,state.flight.y,state.flight.height,true);
    else if(state?.phase !== 'finished' && state?.phase !== 'holeComplete') disc(g,lie.x,lie.y-18,0,false);
    g.restore();
    for(let i=0;i<holeCount(state);i++) {
      const color=i===h-1?'#f3c068':'#263b31';
      pixel(g,color,21+i*10,19,7,3);
    }
    g.font='bold 11px monospace';g.textAlign='left';
    const subtitle=course.name.toUpperCase();
    pixel(g,'rgba(10,28,22,.78)',18,26,Math.max(83, subtitle.length*7+10),17);
    g.fillStyle='#f0d599';g.fillText(subtitle,23,38);
  }

  function raf(t) {
    clock=t;
    const delta=lastTime?Math.min(.072,(t-lastTime)/1000):0;
    lastTime=t;
    if(state && !suspended && !document.hidden) {
      if(aiming()) {
        const v=[...held.values()], steer=Number(v.includes('right'))-Number(v.includes('left'));
        if(steer) state.aim=norm(state.aim+steer*1.45*delta);
        if(charge!==null && t-statusAt>55) {statusAt=t;emit();}
      }
      if (state.phase==='cpuTurn') {
        if(!cpuAt)cpuAt=t+550;
        if(t>=cpuAt){
          const pick=chooseOpponent(courseFor(state),state.players[state.activePlayer]);
          cpuAt=0; launch(state,pick.power,pick.aim); accumulator=0; cue('throw'); save(); emit();
        }
      }
      if(state.phase==='flight') {
        accumulator+=delta;
        while(accumulator>=STEP) {
          accumulator-=STEP;
          const hit=tickFlight(state);
          if(hit){
            accumulator=0;cue(hit.kind);
            if(state.phase==='finished')cue('finish');
            save();emit();break;
          }
        }
      }
    }
    render(t);playMusic();requestAnimationFrame(raf);
  }
  const keyActions = {ArrowLeft:'left', KeyA:'left', ArrowRight:'right', KeyD:'right', Space:'throw'};
  function editable(node) {return !!(node && (node.matches?.('input,textarea,select,[contenteditable="true"]') || node.isContentEditable));}
  document.addEventListener('keydown', e=>{
    const action=keyActions[e.code];
    if(!action || editable(e.target) || e.metaKey || e.ctrlKey || e.altKey || !aiming())return;
    e.preventDefault();if(!e.repeat)down(action,'key:'+e.code);
  });
  document.addEventListener('keyup', e=>{
    if(held.has('key:'+e.code)){e.preventDefault();up('key:'+e.code);}
  });
  window.addEventListener('blur',()=>{const cancelled=charge!==null;cancelControls();if(cancelled)emit();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){const cancelled=charge!==null;cancelControls();if(cancelled)emit();}lastTime=0;});
  for(const button of document.querySelectorAll('[data-control]')){
    const action=button.dataset.control;
    if(!['left','right','throw'].includes(action))continue;
    button.addEventListener('pointerdown',e=>{
      if(e.button!==0 || !down(action,'p:'+e.pointerId))return;
      e.preventDefault();try{button.setPointerCapture(e.pointerId);}catch{}
    });
    button.addEventListener('pointerup',e=>up('p:'+e.pointerId));
    button.addEventListener('pointercancel',e=>up('p:'+e.pointerId,true));
    button.addEventListener('lostpointercapture',e=>{if(held.has('p:'+e.pointerId))up('p:'+e.pointerId,true);});
    button.addEventListener('click',e=>{
      if(e.detail!==0 || !aiming())return;
      // Assistive activation/Enter produces a controlled mid-power throw.
      if(action==='throw'){unlockAudio();if(launch(state,.48)){accumulator=0;cue('throw');save();emit();}}
      else {down(action,'accessible');up('accessible');}
    });
  }
  canvas?.addEventListener('pointerdown', e=>{
    if(e.button!==0 || !aiming())return;
    e.preventDefault(); unlockAudio(); touchAim=e.pointerId; aimAt(e);
    try{canvas.setPointerCapture(e.pointerId);}catch{}
  });
  canvas?.addEventListener('pointermove', e=>{if(touchAim===e.pointerId)aimAt(e);});
  for(const type of ['pointerup','pointercancel','lostpointercapture']) canvas?.addEventListener(type,e=>{if(touchAim===e.pointerId)touchAim=null;});

  window.Frisbee = {
    start, resume, pause, next, snapshot, setSound, setMenuMusic, hasSave:track=>!!readSave(track),
    onChange(cb) {listeners.add(cb);cb(snapshot());return ()=>listeners.delete(cb);}
  };
  requestAnimationFrame(raf);
})();
