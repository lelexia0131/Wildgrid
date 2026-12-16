import { countSolutions } from '../../src/engine';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getLevelById, levels, solutions } from '../../src/engine';
import { evaluate, occupied, offsets, placementBlock, rotateAround } from '../../src/engine';
import { validatePlacements } from '../../src/engine';
import type { Level, Placement } from '../../src/engine';
import { readSave, writeSave } from '../../src/save-system/adventureStorage';
import { progressForPlay } from '../../src/game-modes/adventure/adventureProgress';
import { facilityLayer, solveLevel, analyzeAdventureHint, createSession, dispatch } from '../../src/engine';
import { levelUnlocked } from '../../src/game-modes/adventure/adventureProgress';
import { parseAdventureSave } from '../../src/save-system/adventureSaveCodec';

test('sky rules distinguish tethering, deliveries and updrafts, and count layers independently', () => {
  const pieces: Level['pieces'] = [
    {id:'c',kind:'camp',shape:'domino'}, {id:'f',kind:'fire',shape:'single'},
    {id:'b',kind:'balloon',shape:'single'}, {id:'a',kind:'airship',shape:'domino'}, {id:'k',kind:'kite',shape:'long'},
  ];
  const at = (id: string,r: number,c: number,rotation=0) => ({id,r,c,rotation});
  const answer = [at('c',2,2),at('f',3,2),at('b',2,3),at('a',1,2,1),at('k',5,3)];
  const level: Level = {id:0,name:'',chapter:'',tip:'',size:8,pieces,terrain:[{kind:'water',r:2,c:1},{kind:'rock',r:5,c:4}],rows:[0,0,2,1,0,0,0,0],cols:[0,0,2,1,0,0,0,0],sky:{anchors:[{r:3,c:3}],clouds:[{r:0,c:6}],rows:[0,1,2,0,0,3,0,0],cols:[0,0,2,2,1,1,0,0]}};
  const result = evaluate(level, answer);
  assert.equal(result.won,true,JSON.stringify(result.issues));
  assert.deepEqual(result.rows,level.rows); assert.deepEqual(result.skyRows,level.sky!.rows);
  assert.equal(placementBlock(level,answer,answer[2]),null,'balloon overlaps camp across layers');
  assert.equal(placementBlock(level,answer,at('a',2,1)),null,'ground water does not block sky');
  assert.equal(placementBlock(level,answer,at('b',2,2)),'设施不能重叠','sky overlap still blocks');
  assert.equal(placementBlock(level,[],at('b',0,6)),'固定地形上不能放置设施');
  assert.equal(placementBlock(level,[],at('c',3,3)),'固定地形上不能放置设施');
  assert.equal(placementBlock(level,[],at('a',3,3)),null,'anchors only occupy ground');
  assert.equal(evaluate(level,[answer[3]]).issues.a.status,'INCOMPLETE','airship can precede its camp');
  const swapped = answer.map(p => p.id==='f'?at('f',1,2):p);
  assert.ok(evaluate(level,swapped).issues.a.reasons.includes('空中设施正下方不能有篝火或电塔'));
  assert.ok(evaluate(level,swapped).issues.f.reasons.includes('空中设施正下方不能有篝火或电塔'));
  assert.ok(evaluate({...level,sky:{...level.sky!,clouds:[{r:4,c:2}]}},answer).issues.k.reasons.includes('气象风筝不能邻近低云，包括斜角'));
  assert.ok(evaluate({...level,terrain:level.terrain.filter(t=>t.kind!=='rock')},answer).issues.k.reasons.includes('气象风筝至少一格正下方需要岩石'));
  assert.ok(evaluate({...level,sky:{...level.sky!,anchors:[{r:3,c:4}]}},answer).issues.b.reasons.includes('系留气球的地面投影需要上下左右挨着系留桩'));
  assert.equal(evaluate(level,answer.filter(p=>p.id!=='b')).won,false);
  const session = createSession({mode:'adventure',present:{level,placements:answer}});
  const removed = dispatch(session,{type:'remove',id:'b'}).session;
  assert.ok(removed.present.placements.some(p=>p.id==='c'));
  assert.deepEqual(dispatch(removed,{type:'undo'}).session.present.placements,answer);
  const restored=parseAdventureSave(JSON.stringify({version:1,current:60,completed:[45],layers:{60:'sky'},progress:{60:solutions[60].slice(0,-1)}}));
  assert.equal(restored.layers?.[60],'sky'); assert.equal(restored.progress[60].length,solutions[60].length-1);
  assert.equal(levelUnlocked(46,[15]),false); assert.equal(levelUnlocked(46,[15,45]),true); assert.equal(levelUnlocked(47,[45]),false);
});

test('Days 46–60 have unique solutions, staged introductions and meaningful cross-layer constraints', () => {
  const pack=levels.filter(l=>l.id>=46);
  assert.equal(pack.length,15);
  assert.equal(pack.find(l=>l.pieces.some(p=>p.kind==='balloon'))!.id,46);
  assert.equal(pack.find(l=>l.pieces.some(p=>p.kind==='airship'))!.id,49);
  assert.equal(pack.find(l=>l.pieces.some(p=>p.kind==='kite'))!.id,53);
  let coupled=0;
  for(const level of pack) {
    assert.equal(level.size,8); assert.equal(level.name,`第${level.id}关`); assert.equal(level.chapter,'');
    const result=solveLevel(level,2,{maxNodes:350000});
    assert.equal(result.aborted,false,`Day ${level.id}: budget`); assert.equal(result.count,1,`Day ${level.id}: uniqueness`);
    assert.equal(evaluate(level,result.solutions[0]).won,true);
    const skyCells=level.sky!.rows.reduce((a,b)=>a+b,0);
    assert.equal(skyCells,level.sky!.cols.reduce((a,b)=>a+b,0));
    assert.ok(skyCells<=10);
    if(level.id>=56) {
      const benchmark=levels[level.id-16];
      assert.ok(Math.abs(result.occupied-benchmark.rows.reduce((a,b)=>a+b,0))<=4);
      assert.equal(level.pieces.length,benchmark.pieces.length);
      const ground={...level,pieces:level.pieces.filter(p=>facilityLayer(p.kind)==='ground'),sky:{...level.sky!,rows:Array(8).fill(0),cols:Array(8).fill(0)}};
      const independent=solveLevel(ground,2,{maxNodes:350000});
      if(independent.count>1) coupled++;
    }
    const missing=level.pieces.find(p=>facilityLayer(p.kind)==='sky')!;
    const hint=analyzeAdventureHint({level,placements:solutions[level.id].filter(p=>p.id!==missing.id)},3000);
    assert.equal(hint.status,'ready',`Day ${level.id}: sky hint`);
    if(hint.status==='ready') {assert.equal(hint.layer,'sky');assert.equal(hint.forced,true);assert.ok(hint.cells.every(p=>p.r<8 && p.c<8));}
  }
  assert.ok(coupled>=3,`${coupled} finales use sky to disambiguate ground`);
});

test('finale sky layouts need ground deductions: two options on Days 56–59, three on Day 60', () => {
  for (const level of levels.filter(l => l.id >= 56)) {
    const expected = level.id === 60 ? 3 : 2;
    const kindShape = (piece: Level['pieces'][number]) => `${piece.kind}/${piece.shape}`;
    const pieces = level.pieces.filter(p => facilityLayer(p.kind) === 'sky').sort((a, b) => kindShape(a).localeCompare(kindShape(b)));
    const sky = { ...level, pieces, rows: Array(8).fill(0), cols: Array(8).fill(0) };
    // Keep fixed terrain and sky clues; omit movable ground and its support rules.
    const candidates = pieces.map(piece => {
      const seen = new Set<string>(), positions: Placement[] = [];
      for (let rotation = 0; rotation < 4; rotation++) for (let r = 0; r < level.size; r++) for (let c = 0; c < level.size; c++) {
        const at = { id: piece.id, r, c, rotation };
        const key = occupied(piece, at).map(p => `${p.r},${p.c}`).sort().join(';');
        if (seen.has(key)) continue;
        seen.add(key);
        if (evaluate(sky, [at], { staticOnly: true }).status !== 'INVALID') positions.push(at);
      }
      return positions;
    });
    const layouts: Placement[][] = [];
    function search(placed: Placement[], start: number) {
      if (layouts.length > expected) return;
      const index = placed.length;
      for (let i = start; i < candidates[index].length; i++) {
        const next = [...placed, candidates[index][i]], result = evaluate(sky, next, { staticOnly: true });
        if (result.status === 'INVALID') continue;
        if (next.length === pieces.length) { if (result.won) layouts.push(next); }
        else search(next, kindShape(pieces[index]) === kindShape(pieces[index + 1]) ? i + 1 : 0);
        if (layouts.length > expected) return;
      }
    }
    search([], 0);
    assert.equal(layouts.length, expected, `Day ${level.id}: distinct sky layouts without movable ground`);
    const campCells = new Set<string>();
    for (const piece of level.pieces.filter(p => p.kind === 'camp')) {
      for (let rotation = 0; rotation < 4; rotation++) for (let r = 0; r < level.size; r++) for (let c = 0; c < level.size; c++) {
        const at = { id: piece.id, r, c, rotation };
        if (evaluate(level, [at], { staticOnly: true }).status !== 'INVALID') occupied(piece, at).forEach(p => campCells.add(`${p.r},${p.c}`));
      }
    }
    for (const layout of layouts) for (const at of layout) {
      const piece = pieces.find(p => p.id === at.id)!;
      if (piece.kind === 'airship') assert.ok(occupied(piece, at).some(p => campCells.has(`${p.r},${p.c}`)), `Day ${level.id}: an alternate airship must have a plausible camp below`);
    }
    const ground = { ...level, pieces: level.pieces.filter(p => facilityLayer(p.kind) === 'ground'), sky: { ...level.sky!, rows: Array(8).fill(0), cols: Array(8).fill(0) } };
    const independent = solveLevel(ground, 2, { maxNodes: 350000 });
    assert.equal(independent.aborted, false, `Day ${level.id}: ground search completed`);
    assert.equal(independent.count, 2, `Day ${level.id}: ground also needs the sky`);
  }
});

test('reopening a solved level starts fresh while unfinished play resumes', () => {
  const save = { version: 1 as const, completed: [1, 2], current: 2, progress: { 1: solutions[1], 2: solutions[2].slice(0, 1) }, settings: { music: .35, effects: .65, muted: false, facilityTips: true, continuousPlacement: true, facilityNames: false, ruleDisplay: true } };
  assert.deepEqual(progressForPlay(save, getLevelById(1)!), []);
  assert.deepEqual(progressForPlay(save, getLevelById(2)!), solutions[2].slice(0, 1));
  assert.deepEqual(save.completed, [1, 2]);
  assert.deepEqual(save.progress[1], solutions[1]);
});
test('continuous placement defaults on for new and old saves and preserves disabled state', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  let stored = 'null';
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => stored, setItem: (_key: string, value: string) => { stored = value; } } });
  try {
    assert.equal(readSave(levels).settings.continuousPlacement, true);
    stored = JSON.stringify({ version: 1, completed: [1], current: 1, progress: {}, settings: { music: .35, effects: .65, muted: false, facilityTips: false } });
    const save = readSave(levels);
    assert.equal(save.settings.continuousPlacement, true);
    save.settings.continuousPlacement = false;
    assert.equal(writeSave(save), true);
    const restored = readSave(levels);
    assert.equal(restored.settings.continuousPlacement, false);
    assert.equal(restored.settings.facilityTips, false);
    assert.deepEqual(restored.completed, [1]);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});
test('facility tip setting preserves disabled state and defaults on for old saves', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  let stored = JSON.stringify({ version: 1, completed: [1], current: 1, progress: {}, settings: { music: .35, effects: .65, muted: false } });
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => stored, setItem: (_key: string, value: string) => { stored = value; } } });
  try {
    const save = readSave(levels);
    assert.equal(save.settings.facilityTips, true);
    save.settings.facilityTips = false;
    assert.equal(writeSave(save), true);
    assert.equal(readSave(levels).settings.facilityTips, false);
    assert.deepEqual(readSave(levels).completed, [1]);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});

test('facility names default off for new and legacy saves and persist independently of rule tips', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  let stored = 'null';
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => stored, setItem: (_key: string, value: string) => { stored = value; } } });
  try {
    assert.equal(readSave(levels).settings.facilityNames, false);
    stored = JSON.stringify({ version: 1, settings: { facilityTips: false } });
    const save = readSave(levels);
    assert.equal(save.settings.facilityNames, false);
    save.settings.facilityNames = true;
    assert.equal(writeSave(save), true);
    assert.equal(readSave(levels).settings.facilityNames, true);
    assert.equal(readSave(levels).settings.facilityTips, false);
    save.settings.facilityNames = false;
    writeSave(save);
    assert.equal(readSave(levels).settings.facilityNames, false);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});
test('all 60 authored levels have valid complete solutions and exact cell clues', () => {
  assert.equal(levels.length, 60);
  for (const level of levels) {
    const answer = solutions[level.id];
    const result = evaluate(level, answer);
    assert.equal(result.won, true, `Level ${level.id}: ${JSON.stringify(result.issues)}`);
    assert.equal(new Set(level.terrain.map(p => `${p.r},${p.c}`)).size, level.terrain.length);
    assert.equal([...level.rows, ...level.sky?.rows ?? []].reduce((a, b) => a + b, 0), level.pieces.reduce((sum, p) => sum + offsets(p.shape, 0).length, 0));
    for (const at of answer) assert.equal(placementBlock(level, answer, at), null);
    assert.equal(evaluate(level, []).status, 'INCOMPLETE');
    for (const at of answer) {
      const partial = evaluate(level, answer.filter(p => p.id !== at.id));
      assert.equal(partial.won, false);
      assert.equal(partial.status, 'INCOMPLETE', `Level ${level.id}, picking up ${at.id}`);
    }
  }
});
test('rotations preserve area, normalize footprints and return after four turns', () => {
  for (const shape of ['single', 'domino', 'long', 'el'] as const) {
    for (let r = 0; r < 4; r++) {
      const points = offsets(shape, r);
      assert.equal(points.length, offsets(shape, 0).length);
      assert.equal(Math.min(...points.map(p => p.r)), 0);
      assert.equal(Math.min(...points.map(p => p.c)), 0);
    }
    assert.deepEqual(offsets(shape, 0), offsets(shape, 4));
    const first = offsets(shape, -1);
    const expected = offsets(shape, 3);
    assert.deepEqual(first, expected);
    Object.assign(first[0], { r: 99 });
    first.pop();
    assert.deepEqual(offsets(shape, 3), expected);
  }
});
test('placed camps rotate clockwise around every occupied mouse cell', () => {
  for (const shape of ['domino', 'long', 'el'] as const) for (let rotation = 0; rotation < 4; rotation++) {
    const piece = { id: 'camp', kind: 'camp' as const, shape };
    const at = { id: piece.id, r: 2, c: 2, rotation };
    for (const pivot of occupied(piece, at)) {
      const rotated = rotateAround(piece, at, pivot);
      const actual = occupied(piece, rotated).map(p => `${p.r},${p.c}`).sort();
      const expected = occupied(piece, at).map(p => `${pivot.r + p.c - pivot.c},${pivot.c - p.r + pivot.r}`).sort();
      assert.deepEqual(actual, expected);
      assert.ok(actual.includes(`${pivot.r},${pivot.c}`));
      let returned = at;
      for (let i = 0; i < 4; i++) returned = rotateAround(piece, returned, pivot);
      assert.deepEqual(returned, at);
    }
  }
});
test('rotation can detect terrain, another facility and board-edge collisions without moving the original', () => {
  const level = getLevelById(10)!, piece = level.pieces[0];
  const at = { id: piece.id, r: 1, c: 1, rotation: 0 };
  const rotated = rotateAround(piece, at, { r: 1, c: 1 });
  assert.ok(placementBlock(level, [at], rotated)?.includes('地形'));
  const other = { id: 'other', kind: 'fire' as const, shape: 'single' as const };
  const crowded = { ...level, terrain: [], pieces: [...level.pieces, other] };
  assert.ok(placementBlock(crowded, [at, { id: 'other', r: 2, c: 1, rotation: 0 }], rotated)?.includes('重叠'));
  const edge = { ...at, r: 5 };
  assert.ok(placementBlock(crowded, [edge], rotateAround(piece, edge, { r: 5, c: 1 }))?.includes('放不下'));
  assert.deepEqual(at, { id: piece.id, r: 1, c: 1, rotation: 0 });
});
test('fire without a camp is pending, forest diagonals immediately invalidate it', () => {
  const level = getLevelById(5)!;
  const fire = solutions[5].filter(p => p.id.startsWith('fire'));
  assert.equal(evaluate(level, fire).issues[fire[0].id].status, 'INCOMPLETE');
  const forestLevel = { ...level, terrain: [...level.terrain, { kind: 'forest' as const, r: 1, c: 4 }] };
  assert.equal(evaluate(forestLevel, fire).issues[fire[0].id].status, 'INVALID');
  const isolated = [{ ...fire[0], r: 5, c: 5 }];
  assert.equal(evaluate(level, isolated).issues[fire[0].id].status, 'INVALID');
});
test('terrain, overlap and board edges block placement; environmental mistakes remain editable data', () => {
  const level = getLevelById(10)!, piece = level.pieces[0];
  assert.ok(placementBlock(level, [], { id: piece.id, r: 2, c: 1, rotation: 0 }));
  assert.ok(placementBlock(level, [], { id: piece.id, r: 5, c: 5, rotation: 0 }));
  const bad = [{ id: piece.id, r: 0, c: 0, rotation: 0 }];
  assert.equal(placementBlock(level, [], bad[0]), null);
  assert.equal(evaluate(level, bad).status, 'INVALID');
  assert.equal(evaluate(level, bad).won, false);
  assert.equal(evaluate(level, solutions[10]).won, true);
  const pair = getLevelById(2)!;
  assert.ok(placementBlock(pair, [solutions[2][0]], { ...solutions[2][0], id: pair.pieces[1].id }));
});
test('multi-cell camp needs only one water neighbor; row/column counts measure cells', () => {
  const level = getLevelById(10)!, at = solutions[10][0];
  assert.equal(occupied(level.pieces[0], at).length, 2);
  const result = evaluate(level, [at]);
  assert.equal(result.rows[2], 2);
  assert.equal(result.cols[2], 1);
  assert.equal(result.cols[3], 1);
  assert.equal(result.won, true);
  assert.equal(evaluate(level, []).rows[2], 0);
});
test('towers may not touch diagonally', () => {
  const level: Level = { id: 99, name: 'test', chapter: '', tip: '', size: 6, terrain: [{ kind: 'rock', r: 2, c: 2 }], pieces: [{ id: 't1', kind: 'tower', shape: 'single' }, { id: 't2', kind: 'tower', shape: 'single' }], rows: [0,1,1,0,0,0], cols: [0,0,1,1,0,0] };
  const result = evaluate(level, [{ id: 't1', r: 1, c: 2, rotation: 0 }, { id: 't2', r: 2, c: 3, rotation: 0 }]);
  assert.equal(result.issues.t1.status, 'INVALID');
  assert.equal(result.issues.t2.status, 'INVALID');
  assert.ok(result.issues.t1.reasons.some(r => r.includes('瞭望塔之间')));
});

test('placement validation recovers geometry only and retains unfinished rule-invalid save progress', () => {
  const level: Level = { id: 99, name: '', chapter: '', tip: '', size: 6, terrain: [{ kind: 'water', r: 0, c: 0 }], pieces: [{ id: 'camp', kind: 'camp', shape: 'long' }, { id: 'fire', kind: 'fire', shape: 'single' }], rows: Array(6).fill(0), cols: Array(6).fill(0) };
  const camp = { id: 'camp', r: 1, c: 1, rotation: 0 }, fire = { id: 'fire', r: 4, c: 4, rotation: 0, legacyNote: 'keep' };
  const cases: [Placement[], string][] = [
    [[{ ...camp, id: 'unknown' }], 'unknown'], [[camp, camp], 'duplicate'],
    [[{ ...camp, r: 1.5 }], 'coordinates'], [[{ ...camp, rotation: 4 }], 'rotation'],
    [[{ ...camp, c: 5 }], 'bounds'], [[{ ...camp, r: 0, c: 0 }], 'terrain'],
    [[camp, { ...fire, r: 1, c: 2 }], 'overlap'],
  ];
  for (const [placements, code] of cases) assert.equal(validatePlacements(level, placements).error?.code, code);
  assert.equal(validatePlacements(level, null).error?.code, 'array');
  const progress = [{ ...camp, c: 5 }, camp, camp, { ...fire, r: 1, c: 2 }, fire];
  assert.deepEqual(validatePlacements(level, progress, 'recover').placements, [camp, fire]);
  assert.equal(evaluate(level, [camp, fire]).status, 'INVALID');
  assert.equal(validatePlacements(level, [camp, fire]).error, null);
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => JSON.stringify({ version: 1, completed: [99], current: 99, progress: { 99: progress } }) } });
  try {
    assert.deepEqual(readSave([level]).progress[99], [camp, fire]);
    assert.deepEqual(readSave([level]).completed, [99]);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});

test('solver counts layouts, ignoring identical IDs and equivalent rotations', () => {
  const level: Level = { id: 99, name: '', chapter: '', tip: '', size: 4, terrain: [1,2].flatMap(c => [0,3].map(r => ({kind: 'water' as const,r,c}))), pieces: ['a','b'].map(id => ({id,kind:'camp',shape:'single'})), rows:[0,2,0,0], cols:[0,1,1,0] };
  assert.equal(countSolutions(level), 1);
  assert.equal(countSolutions({...level,rows:[0,1,1,0]}), 2);
  assert.equal(countSolutions({...level,terrain:[]}), 0);
  assert.equal(countSolutions({...level,pieces:[{id:'a',kind:'camp',shape:'domino'}]}), 1);
});
test('picnic and cabin enforce their new adjacency rules, including pending camps', () => {
  const level: Level = { id:99,name:'',chapter:'',tip:'',size:5,terrain:[{kind:'water',r:0,c:0},{kind:'forest',r:4,c:3}],pieces:[{id:'c',kind:'camp',shape:'single'},{id:'p',kind:'picnic',shape:'domino'},{id:'h',kind:'cabin',shape:'el'}],rows:[3,0,0,2,1],cols:[0,1,3,2,0] };
  const answer = [{id:'c',r:0,c:1,rotation:0},{id:'p',r:0,c:2,rotation:0},{id:'h',r:3,c:2,rotation:1}];
  assert.equal(evaluate(level,answer).won,true);
  assert.equal(evaluate(level,answer.slice(1)).issues.p.status,'INCOMPLETE');
  const fireLevel:Level={...level,pieces:[...level.pieces,{id:'f',kind:'fire',shape:'single'}]};
  const nearFire=evaluate(fireLevel,[...answer,{id:'f',r:1,c:4,rotation:0}]);
  assert.ok(nearFire.issues.p.reasons.some(r=>r.includes('篝火')));
  assert.equal(evaluate({...level,terrain:[...level.terrain,{kind:'water',r:3,c:1}]},answer).issues.h.status,'INVALID');
  assert.equal(evaluate({...level,terrain:level.terrain.filter(t=>t.kind!=='forest')},answer).issues.h.status,'INVALID');
});
