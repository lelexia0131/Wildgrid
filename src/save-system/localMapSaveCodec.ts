import { decodeMap, encodeMap } from '../engine';
import type { LocalMap } from '../game-modes/sandbox/localMapCollection';
import { validateLocalMapProgress } from '../game-modes/sandbox/localMapCollection';
import type { SurvivalSave } from '../game-modes/survival/survivalChallenge';
import { isMapIcon } from '../game-modes/sandbox/mapIcons';

const object = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

function restoreLocalMaps(raw: string | null, survivalSave: SurvivalSave, forWrite: boolean): LocalMap[] {
  let value: unknown;
  try { value = JSON.parse(raw ?? 'null'); }
  catch { if (forWrite) throw new Error('本地地图无法读取，原数据已保留'); return []; }
  if (value === null) return [];
  const incomplete = () => new Error('本地地图不完整或版本不兼容，原数据已保留');
  if (!object(value) || value.version !== 1 || !Array.isArray(value.maps)) {
    if (forWrite) throw incomplete();
    return [];
  }
  const maps: LocalMap[] = [];
  const ids = new Set<number>();
  const completed = new Set(survivalSave.completed.map(c => c.id));
  for (const entry of value.maps) {
    if (!object(entry) || typeof entry.id !== 'number' || !Number.isSafeInteger(entry.id) || entry.id < 1 || ids.has(entry.id) || typeof entry.code !== 'string') continue;
    try {
      const draft = decodeMap(entry.code, 'save');
      const icon = entry.icon === 'mountain' ? 'rock' : entry.icon;
      const customName = typeof entry.customName === 'string' ? entry.customName.trim() : '';
      const info = entry.survival;
      if (entry.source === 'survival' && (!object(info) || typeof info.challengeId !== 'string' || typeof info.difficulty !== 'number' || !Number.isInteger(info.difficulty) || info.difficulty < 1 || info.difficulty > 10 || typeof info.seed !== 'number' || !Number.isInteger(info.seed))) continue;
      const survival = entry.source === 'survival' && object(info) ? { challengeId: info.challengeId as string, difficulty: info.difficulty as number, seed: info.seed as number, completed: completed.has(info.challengeId as string) || info.completed === true, blueprintUnlocked: completed.has(info.challengeId as string) || info.blueprintUnlocked === true || survivalSave.challenge?.id !== info.challengeId } : undefined;
      maps.push({ id: entry.id, name: '', ...(customName ? { customName } : {}), ...(isMapIcon(icon) ? { icon } : {}), draft, progress: validateLocalMapProgress(draft, entry.progress), ...(survival ? { source: 'survival' as const, survival } : {}) });
      ids.add(entry.id);
    } catch { /* Keep other valid maps when an individual save is damaged. */ }
  }
  if (forWrite && maps.length !== value.maps.length) throw incomplete();
  return maps.sort((a, b) => a.id - b.id).map((map, index) => ({ ...map, name: map.customName || `本地地图${index + 1}` }));
}

export function parseLocalMapsSave(stored: string | null, survivalSave: SurvivalSave): LocalMap[] {
  return restoreLocalMaps(stored, survivalSave, false);
}
export function parseLocalMapsForWrite(stored: string | null, survivalSave: SurvivalSave): LocalMap[] {
  return restoreLocalMaps(stored, survivalSave, true);
}
export function serializeLocalMaps(maps: LocalMap[]): string {
  const entries = maps.map(map => ({ id: map.id, customName: map.customName, icon: map.icon, code: encodeMap(map.draft), progress: map.progress, source: map.source, survival: map.survival }));
  return JSON.stringify({ version: 1, maps: entries });
}

