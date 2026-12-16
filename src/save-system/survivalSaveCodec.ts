import { parseRecentMaps, decodeMap, encodeMap, evaluate, validatePlacements, MAX_HISTORY_STEPS } from '../engine';
import type { Placement, Shape } from '../engine';
import { createSurvivalSave, emptySurvivalProgress } from '../game-modes/survival/survivalChallenge';
import type { SurvivalSave } from '../game-modes/survival/survivalChallenge';

const difficultyValid = (n: number) => Number.isInteger(n) && n >= 1 && n <= 10;
const incomplete = () => new Error('挑战存档不完整或版本不兼容，原数据已保留');

function restoreSurvival(stored: string | null, forWrite: boolean): SurvivalSave {
  let raw;
  try { raw = JSON.parse(stored ?? 'null'); }
  catch { throw new Error('挑战存档无法读取，原数据已保留'); }
  const save = createSurvivalSave();
  if (raw === null) return save;
  if (raw.version !== 1) throw incomplete();

  const completedIds = new Set<string>();
  for (const entry of Array.isArray(raw.completed) ? raw.completed : []) {
    if (!entry || typeof entry.id !== 'string' || completedIds.has(entry.id) || !difficultyValid(entry.difficulty) || !Number.isInteger(entry.seed) || !Number.isFinite(entry.at)) continue;
    completedIds.add(entry.id);
    save.completed.push(entry);
  }
  const recordIds = new Set<string>();
  for (const entry of Array.isArray(raw.records) ? raw.records : []) {
    if (!entry || typeof entry.id !== 'string' || recordIds.has(entry.id) || !difficultyValid(entry.difficulty) || !Number.isInteger(entry.seed)) continue;
    let code: string | undefined, placements: readonly Placement[] = [];
    if (typeof entry.code === 'string') {
      try {
        const draft = decodeMap(entry.code, 'save');
        code = entry.code;
        const recovered = validatePlacements(draft.level, entry.placements ?? [], 'recover');
        if (forWrite && recovered.error) throw incomplete();
        placements = recovered.placements;
      } catch { if (forWrite) throw incomplete(); }
    } else if (forWrite && (entry.code != null || entry.placements != null && (!Array.isArray(entry.placements) || entry.placements.length))) {
      throw incomplete();
    }
    recordIds.add(entry.id);
    save.records.push({ id: entry.id, difficulty: entry.difficulty, seed: entry.seed, startedAt: Number.isFinite(entry.startedAt) ? entry.startedAt : undefined, finishedAt: Number.isFinite(entry.finishedAt) ? entry.finishedAt : undefined, code, placements });
  }
  // Check the source ledger before adding display records for pre-history saves.
  if (forWrite && (!Array.isArray(raw.completed) || raw.completed.length !== save.completed.length ||
      raw.records != null && (!Array.isArray(raw.records) || raw.records.length !== save.records.length))) throw incomplete();
  for (const entry of save.completed) {
    if (!recordIds.has(entry.id)) save.records.push({ id: entry.id, difficulty: entry.difficulty, seed: entry.seed, finishedAt: entry.at, placements: [] });
  }
  save.recent = Array.isArray(raw.recent) ? raw.recent.filter((s: unknown) => typeof s === 'string').slice(-40) : [];
  save.recentMaps = parseRecentMaps(raw.recentMaps);

  const c = raw.challenge, p = raw.progress;
  if (c == null) {
    if (forWrite && p != null) throw incomplete();
    return save;
  }
  try {
    if (typeof c.id !== 'string' || !difficultyValid(c.difficulty) || !Number.isInteger(c.seed) || typeof c.code !== 'string' || p?.id !== c.id || p.status !== 'active') throw incomplete();
    const draft = decodeMap(c.code, 'save');
    // Generation limits change over time; a saved map is validated on its own rules.
    if (draft.level.size !== 8 || !evaluate(draft.level, draft.placements).won) throw incomplete();
    save.challenge = { id: c.id, difficulty: c.difficulty, seed: c.seed, startedAt: Number.isFinite(c.startedAt) ? c.startedAt : undefined, draft, fingerprint: c.fingerprint || c.code };
    const valid = (value: unknown): Placement[] => {
      const { placements, error } = validatePlacements(draft.level, value);
      if (error) throw incomplete();
      return placements;
    };
    const rotations: Partial<Record<Shape, number>> = {};
    if (forWrite && [p.past, p.future].some(history => history != null && !Array.isArray(history))) throw incomplete();
    for (const shape of ['single', 'domino', 'long', 'el'] as const) {
      const rotation = p.rotations?.[shape];
      if (Number.isInteger(rotation) && rotation >= 0 && rotation <= 3) rotations[shape] = rotation;
    }
    save.progress = {
      id: c.id, status: 'active', placements: valid(p.placements),
      past: Array.isArray(p.past) ? p.past.slice(-MAX_HISTORY_STEPS).map(valid) : [],
      future: Array.isArray(p.future) ? p.future.slice(0, MAX_HISTORY_STEPS).map(valid) : [],
      rotations, selectedId: draft.level.pieces.some(piece => piece.id === p.selectedId) ? p.selectedId : null,
    };
  } catch {
    if (forWrite) throw incomplete();
    if (save.challenge) save.progress = emptySurvivalProgress(save.challenge.id);
  }
  return save;
}

export function parseSurvivalForWrite(stored: string | null): SurvivalSave {
  return restoreSurvival(stored, true);
}

export function parseSurvivalSave(stored: string | null): SurvivalSave {
  try { return restoreSurvival(stored, false); } catch { return createSurvivalSave(); }
}

export function serializeSurvivalSave(save: SurvivalSave): string {
  const c = save.challenge;
  const challenge = c ? { id: c.id, difficulty: c.difficulty, seed: c.seed, startedAt: c.startedAt, code: encodeMap(c.draft), fingerprint: c.fingerprint } : null;
  return JSON.stringify({ ...save, challenge });
}

