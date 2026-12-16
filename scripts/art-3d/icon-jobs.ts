import { adventureFacilityLibrary } from '../../src/engine';

export const jobs: { id: string; rotation: number; plan?: boolean }[] = [];
for (const piece of adventureFacilityLibrary) {
  const turns = piece.shape === 'single' ? 1 : 4;
  for (let rotation = 0; rotation < turns; rotation++) {
    jobs.push({ id: piece.id, rotation });
    if (turns > 1) jobs.push({ id: piece.id, rotation, plan: true });
  }
}
for (const id of ['water', 'forest_0', 'rock_0', 'anchor', 'cloud_0']) jobs.push({ id, rotation: 0 });
