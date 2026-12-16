import type { BoardLayer, Cell, FacilityKind, Level, Piece, Placement, Shape } from './types';

export const facilityLayer = (kind: FacilityKind): BoardLayer => ['balloon', 'airship', 'kite'].includes(kind) ? 'sky' : 'ground';
export const layerClues = (level: Level, layer: BoardLayer) => layer === 'sky' && level.sky ? level.sky : level;
export const fixedCells = (level: Level, layer: BoardLayer): readonly Cell[] => layer === 'sky' ? level.sky?.clouds ?? [] : [...level.terrain, ...level.sky?.anchors ?? []];
// Disjoint quadrants give each layer its own solver masks and line totals.
// Saved placements and displayed coordinates remain on the original 8×8 grid.
export const solverBoard = (level: Level) => level.sky
  ? { size: level.size * 2, rows: [...level.rows, ...level.sky.rows], cols: [...level.cols, ...level.sky.cols] } : level;
export const solverCell = (cell: Cell, kind: FacilityKind, size: number, layered: boolean): Cell => layered && facilityLayer(kind) === 'sky' ? { r: cell.r + size, c: cell.c + size } : cell;

function shapeRotations(cells: Cell[]) {
  const rotations = [];
  for (let turn = 0; turn < 4; turn++) {
    rotations.push({ cells, anchorC: Math.min(...cells.filter(p => p.r === 0).map(p => p.c)) });
    const lastRow = Math.max(...cells.map(p => p.r));
    cells = cells.map(({ r, c }) => ({ r: c, c: lastRow - r }));
  }
  return rotations;
}
const SHAPE_ROTATIONS = {
  single: shapeRotations([{ r: 0, c: 0 }]),
  domino: shapeRotations([{ r: 0, c: 0 }, { r: 0, c: 1 }]),
  long: shapeRotations([{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }]),
  el: shapeRotations([{ r: 0, c: 0 }, { r: 1, c: 0 }, { r: 1, c: 1 }]),
};
const rotatedShape = (shape: Shape, rotation: number) => SHAPE_ROTATIONS[shape][Math.ceil(rotation) & 3];
export const key = (cell: Cell) => `${cell.r},${cell.c}`;
export const adjacent = (a: Cell, b: Cell, diagonal = false) => diagonal
  ? Math.max(Math.abs(a.r - b.r), Math.abs(a.c - b.c)) === 1
  : Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
export function offsets(shape: Shape, rotation: number): Cell[] {
  return rotatedShape(shape, rotation).cells.map(cell => ({ ...cell }));
}
export const occupied = (piece: Piece, at: Placement) => rotatedShape(piece.shape, at.rotation).cells.map(p => ({ r: p.r + at.r, c: p.c + at.c }));
// Convert the pointer's occupied top-row cell to the stored bounding-box origin.
export function placementOrigin(shape: Shape, rotation: number, cell: Cell): Cell {
  return { r: cell.r, c: cell.c - rotatedShape(shape, rotation).anchorC };
}
export function rotateAround(piece: Piece, at: Placement, pivot: Cell): Placement {
  const cells = occupied(piece, at).map(p => ({ r: pivot.r + p.c - pivot.c, c: pivot.c - p.r + pivot.r }));
  return { id: at.id, rotation: (at.rotation + 1) % 4, r: Math.min(...cells.map(p => p.r)), c: Math.min(...cells.map(p => p.c)) };
}
