import { Color, Float32BufferAttribute, LatheGeometry, Vector2 } from 'three';
import { ball, bark, beam, block, brass, cord, faces, honey, part, rope, tau, wood } from '../geometry.mjs';
import { assembly, hewnBlock as plank, profile } from '../joinery.mjs';
import { branchCrown } from '../broadleaf.mjs';

const spruce = '#39746e', enamel = '#eee4c3', iron = '#49636c', rust = '#ba6447';

function louvres(group, width, depth) {
  for (let row = 0; row < 5; row++) {
    plank(group, [0, .60 + row * .069, depth], [width, .047, .076], enamel, .005, [-.39, 0, 0]);
  }
}

function weatherScreen(g) {
  for (const x of [-.31, .31]) {
    for (const z of [-.226, .226]) {
      plank(g, [x, .038, z], [.145, .076, .134], '#969985', .016);
      plank(g, [x, .294, z], [.069, .454, .069], wood, .009);
      plank(g, [x, .489, z], [.081, .071, .081], spruce, .004);
    }
    for (const side of [-1, 1]) {
      beam(g, [x, .136, side * .21], [x, .47, -side * .21], .018, honey, .017, 5);
    }
  }
  for (const y of [.526, .946]) plank(g, [0, y, 0], [.827, .059, .614], spruce, .009);
  for (const x of [-.376, .376]) for (const z of [-.265, .265]) {
    plank(g, [x, .738, z], [.056, .382, .055], enamel, .007);
  }
  for (const side of [-1, 1]) louvres(assembly(g, side * .373, 0, side * Math.PI / 2), .506, 0);
  louvres(assembly(g, 0, -.26, Math.PI), .707, 0);

  // Opening one shutter reveals the instrument board and the recording drum.
  plank(g, [0, .738, -.129], [.648, .351, .027], '#739790', .008);
  for (const x of [-.02, .105]) {
    plank(g, [x, .748, -.10], [.081, .28, .017], enamel, .005);
    beam(g, [x - .014, .647, -.083], [x - .014, .853, -.083], .008, brass, .008);
    beam(g, [x - .014, .641, -.078], [x - .014, .769, -.078], .005, rust, .005);
    for (let i = 0; i < 6; i++) block(g, [x + .015, .671 + i * .031, -.088], [.017, .004, .006], iron, 0);
  }
  beam(g, [.24, .56, 0], [.24, .719, 0], .063, enamel, .063, 12);
  for (const y of [.564, .714]) beam(g, [.24, y, 0], [.24, y + .015, 0], .071, brass, .071, 12);
  cord(g, [[.158, .575, .02], [.168, .646, .055], [.234, .658, .065]], .006, iron);
  for (const side of [-1, 1]) {
    const door = assembly(g, side * .351, .286, side === 1 ? .97 : 0);
    const centre = -side * .166;
    louvres(assembly(door, centre, 0), .299, 0);
    for (const x of [-.148, .148]) plank(door, [centre + x, .742, .017], [.031, .368, .043], enamel, .005);
    for (const y of [.574, .902]) plank(door, [centre, y, .023], [.323, .044, .043], enamel, .005);
    for (const y of [.626, .849]) plank(door, [-side * .04, y, .05], [.07, .024, .015], iron, .003);
    ball(door, [-side * .274, .74, .059], [.018, .018, .013], brass);
  }
  // A ventilated double roof with rolled eaves and three standing seams.
  for (const x of [-.301, .30]) plank(g, [x, 1.002, 0], [.063, .081, .46], bark, .006);
  plank(g, [0, 1.046, 0], [.935, .058, .719], spruce, .013, [-.055, 0, 0]);
  plank(g, [0, 1.074, 0], [.906, .034, .701], '#ebdba8', .009, [-.055, 0, 0]);
  for (const x of [-.234, 0, .234]) {
    beam(g, [x, 1.073, -.35], [x, 1.111, .35], .009, '#c4ae81', .009, 6);
  }
}

function anemometer(g) {
  const cup = [[0, -.073], [.044, -.064], [.071, -.043], [.083, -.018], [.084, 0],
    [.080, .006], [.073, .002], [.070, -.014], [.060, -.036], [.038, -.053], [0, -.058]];
  const shell = new LatheGeometry(cup.map(([r, y]) => new Vector2(r, y)), 16);
  // At each pole of the lathe one half of the end quad collapses onto the axis.
  const triangles = [];
  for (let i = 0; i < shell.index.count; i += 3) {
    const face = shell.index.array.slice(i, i + 3);
    if (face.filter(v => cup[v % cup.length][0] === 0).length < 2) triangles.push(...face);
  }
  shell.setIndex(triangles);
  for (let leg = 0; leg < 3; leg++) {
    const frame = assembly(g, 0, 0, leg * tau / 3 + .41);
    plank(frame, [.263, .024, 0], [.115, .048, .111], '#999886', .012);
    beam(frame, [.263, .034, 0], [.045, .643, 0], .032, honey, .024, 8);
    beam(frame, [.215, .17, 0], [0, .283, 0], .014, spruce, .014, 6);
    beam(frame, [.257, .047, 0], [.242, .098, 0], .035, iron, .032, 8);
  }
  beam(g, [0, .255, 0], [0, .744, 0], .039, iron, .052, 10);
  beam(g, [0, .651, 0], [0, .807, 0], .074, spruce, .070, 12);
  beam(g, [0, .801, 0], [0, 1.219, 0], .033, enamel, .025, 12);
  for (const y of [.827, 1.12]) beam(g, [0, y, 0], [0, y + .033, 0], .039, brass, .038, 10);
  beam(g, [0, 1.186, 0], [0, 1.254, 0], .052, spruce, .036, 12);
  for (let i = 0; i < 3; i++) {
    const arm = assembly(g, 0, 0, i * tau / 3 + .25);
    beam(arm, [.022, 1.218, 0], [.241, 1.234, 0], .013, brass, .011, 8);
    const bowl = part(arm, shell, i === 0 ? rust : spruce, [.302, 1.236, .02], [Math.PI / 2, 0, 0]);
    bowl.userData.surface = 'metal';
  }
  ball(g, [0, 1.256, 0], [.029, .031, .029], brass);
  // Enamel dial, index strokes and the vermilion needle face the path.
  const dialY = .707;
  beam(g, [0, dialY, .026], [0, dialY, .095], .11, spruce, .105, 20);
  beam(g, [0, dialY, .095], [0, dialY, .106], .100, brass, .097, 20);
  beam(g, [0, dialY, .106], [0, dialY, .109], .085, enamel, .085, 20);
  for (let mark = 0; mark < 9; mark++) {
    const a = (mark - 4) * .52, dx = Math.sin(a), dy = Math.cos(a);
    beam(g, [.057 * dx, dialY + .057 * dy, .111], [.074 * dx, dialY + .074 * dy, .111], .003, iron, .003, 4);
  }
  faces(g, [[-.008, dialY, .114], [.008, dialY - .008, .114], [.05, dialY + .044, .114]], [0, 1, 2], rust);
  ball(g, [0, dialY, .115], [.010, .01, .004], brass);
}

function trailSteps(g) {
  // The top tread meets the existing landing deck at Y=.260. One rail leaves the other side open.
  for (const x of [-.267, .267]) {
    plank(g, [x, .031, .271], [.167, .062, .209], '#a4a38e', .015);
    plank(g, [x, .078, -.265], [.175, .156, .212], '#8f998b', .021);
    const stringer = assembly(g, x, 0, Math.PI / 2);
    profile(stringer, [[-.368, .012], [-.368, .044], [-.125, .044], [-.125, .131],
      [.125, .131], [.125, .217], [.368, .217], [.368, .145], [-.216, .012]], -.031, .062, bark, .001);
  }
  for (let step = 0; step < 3; step++) {
    const top = .26 * (step + 1) / 3, z = .25 - step * .25;
    for (const [j, offset] of [-.061, .061].entries()) {
      plank(g, [0, top - .021, z + offset], [.737, .042, .118], j ? honey : wood, .007);
      for (const x of [-.266, .266]) {
        beam(g, [x, top - .001, z + offset], [x, top + .003, z + offset], .008, iron, .008, 6);
      }
    }
    plank(g, [0, top - .048, z + .105], [.707, .054, .033], wood, .006);
  }
  for (const [z, foot, cap] of [[.296, .053, .526], [-.297, .196, .688]]) {
    plank(g, [-.339, (foot + cap) / 2, z], [.047, cap - foot, .05], wood, .005);
    plank(g, [-.339, cap - .043, z], [.059, .039, .061], spruce, .003);
    ball(g, [-.32, foot + .063, z], [.011, .012, .012], brass);
  }
  plank(g, [-.339, .611, 0], [.074, .051, .739], honey, .009, [.267, 0, 0]);
  cord(g, [[-.339, .395, .296], [-.339, .418, .005], [-.339, .558, -.297]], .012, rope);
}

// Shingled fans form the needle mass. The raised midribs keep the tips legible on both sides.
function pineShoot(g, base, angle, length, width, lift, phase) {
  const vertices = [], indices = [], colors = [], uv = [];
  const tones = ['#2b6556', '#568d70', '#9cbb7f'].map(tone => new Color(tone));
  const dx = Math.cos(angle), dz = Math.sin(angle);
  function vertex(t, side, height, tone) {
    vertices.push([base[0] + dx * length * t - dz * side, base[1] + t * lift + height,
      base[2] + dz * length * t + dx * side]);
    colors.push(...tones[tone].toArray());
    uv.push(t, .5 + .40 * side / width);
  }
  for (let row = 0; row < 4; row++) {
    const t = row * .166, spread = width * (1.19 - .10 * row);
    for (const side of [-1, 0, 1]) {
      const k = vertices.length, offset = (phase % .2) * .1 * side;
      const reach = side === 0 ? .46 : .39;
      const z = side * spread * .59, h = side === 0 ? .049 : .023 + offset;
      vertex(t, 0, 0, 0);
      vertex(t + .18, z - spread * .30, h, 1);
      vertex(t + .19, z, h + .016, 1);
      vertex(t + .18, z + spread * .30, h, 1);
      vertex(t + .17, z, h - .014, 0);
      vertex(t + reach, side * spread, h + .013, 2);
      for (const n of [0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 1, 4, 1, 2, 5, 2, 3, 5, 3, 4, 5, 4, 1, 5]) indices.push(k + n);
    }
  }
  const sprig = faces(g, vertices, indices, '#ffffff');
  sprig.geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  sprig.geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  sprig.userData.surface = 'leaf';
}

function dwarfPine(g) {
  // The leader bends downslope, then turns upwards. Forks have a bare side and a sunlit fan.
  const leader = [[-.205, .0, -.025, .075], [-.145, .17, .021, .062], [.008, .27, -.015, .050],
    [.084, .458, -.047, .037], [.05, .635, -.038, .023], [.094, .756, -.018, .01]];
  const needles = ['#245749', '#46836a', '#94ad72'];
  function limb(path) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i];
      beam(g, a.slice(0, 3), b.slice(0, 3), a[3], bark, b[3], 8);
      if (i < path.length - 1) ball(g, b.slice(0, 3), [b[3], b[3], b[3]], bark);
    }
  }
  limb(leader);
  for (const [x, z] of [[-.404, -.079], [-.226, .168], [-.044, -.147]]) {
    limb([[-.174, .095, -.013, .045], [(x - .17) / 2, .031, z / 2, .030], [x, .016, z, .008]]);
  }
  const fans = [
    [1, -.419, .321, .074, .236, 2.5], [2, -.055, .315, .36, .25, 1.2],
    [2, .471, .39, .168, .283, .22], [3, .337, .497, -.302, .239, 4.6],
    [3, -.154, .533, -.248, .228, 3.2], [4, .249, .655, .120, .234, .9],
    [4, -.107, .654, .101, .187, 2.2], [5, .099, .779, -.021, .185, 4.2],
  ];
  for (const [joint, x, y, z, span, angle] of fans) {
    const base = leader[joint], elbow = [base[0] * .4 + x * .6, y - .111, base[2] * .4 + z * .6, .024];
    limb([[...base.slice(0, 3), .031], elbow, [x, y + .018, z, .011]]);
    branchCrown(g, x, y + .057, z, span * .74, span * .36, span * .60, needles, angle);
    for (let spray = 0; spray < 5; spray++) {
      const turn = angle + (spray - 2) * .81;
      const reach = span * (1.10 - .075 * Math.abs(spray - 2));
      const base = [x + .045 * Math.cos(turn), y + .051 + (spray % 2) * .011, z + .045 * Math.sin(turn)];
      pineShoot(g, base, turn, reach, span * .234, .072 + (spray % 3) * .016, angle);
    }
    const dx = Math.cos(angle), dz = Math.sin(angle);
    const tip = [x + span * dx * .68, y + .079, z + span * dz * .68];
    // Young, upright candle shoots break the flattened outline of each needle pad.
    for (const sign of [-1, 1]) {
      const foot = [tip[0] - sign * dz * .018, tip[1], tip[2] + sign * dx * .018];
      beam(g, foot, [foot[0] + sign * .013, foot[1] + .041, foot[2]], .011, '#a0ae6b', .003, 5);
    }
  }
}

export const models = [
  { id: 'env_weather_screen', name: '百叶测候箱', group: 'structures', use: '安放在驻营点开阔处，百叶门及记录鼓朝向步道。', make: weatherScreen },
  { id: 'env_cup_anemometer', name: '三杯风速仪', group: 'instruments', use: '布置在气象风筝收放区或观测坪，表盘朝向玩家。', make: anemometer },
  { id: 'env_trail_steps', name: '单扶手栈阶', group: 'infrastructure', use: '从 +Z 端沿 −Z 上行，最高踏面与既有卸货栈台接平。', make: trailSteps },
  { id: 'env_dwarf_pine', name: '风剪矮山松', group: 'habitat', use: '按统一风向沿高山步道或崖缘错落种植。', make: dwarfPine },
];
