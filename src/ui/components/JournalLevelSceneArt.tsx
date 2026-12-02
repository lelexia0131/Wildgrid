import { art } from '../../assets/art';
import { Cloudscape } from './ChapterArtwork';
import { JOURNAL_LEVEL_COVERS } from './journalArt';

export function JournalLevelSceneArt({ id }: { id: number }) {
  const cover = JOURNAL_LEVEL_COVERS[id - 1];
  const artwork = { className: 'level-cover-art journal-scene-art', 'data-cover-level': id,
    'data-cover-main': cover.main, 'data-cover-layout': cover.composition, 'aria-hidden': true };
  if (id >= 46) return <div {...artwork}><Cloudscape variant={id - 46}/></div>;
  return <img {...artwork} src={art.journal[id - 1]} alt="" draggable={false}/>;
}
