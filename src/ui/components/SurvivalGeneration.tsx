import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useI18n } from '../../localization/LanguageContext';
import { Art, FacilityArt } from './Art';
import type { FacilityKind, TerrainKind } from '../../engine';

const kinds: Record<string, FacilityKind | TerrainKind | undefined> = { W: 'water', F: 'forest', M: 'rock', C: 'camp', B: 'fire', P: 'picnic', E: 'powerTower', V: 'foodTruck', T: 'tower', S: 'pool' };
const layouts = [
  ['W.FMF', '.M...', '.WCB.', 'MF.M.', 'FWF.M'],
  ['F.M.F', 'M.WC.', 'F..B.', '.WM..', 'F...M'],
  ['MEFW.', '.M.M.', 'WCB..', '....F', 'MF.WM'],
  ['FMT.E', '.....', 'WCPp.', '..MF.', '.V..W'],
  ['F..MT', '.....', 'WCB..', 'S....', '.V..E'],
  ['MW.EF', '.CPp.', 'WS...', '...M.', 'F..T.'],
].map(rows => rows.join('').split('').map(cell => kinds[cell]));

function GenerationMap() {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setFrame(value => (value + 1) % layouts.length), 1600);
    return () => clearInterval(timer);
  }, []);
  return <div className="generation-map" aria-hidden="true">{layouts[frame].map((kind, i) => <span key={i} data-kind={kind} style={{ '--cell-delay': `${i * 22}ms` } as React.CSSProperties}>{kind === 'picnic' ? <div key={frame} className="generation-wide-art"><FacilityArt kind={kind} shape="domino"/></div> : kind && <Art key={frame} kind={kind}/>}</span>)}</div>;
}

const messages = [
  '篝火正在和森林保持距离',
  '餐车正在倒车入营',
  '野餐桌正在抢占风景位',
  '电塔正在整理发型',
  '帐篷正在练习站稳',
  '瞭望塔正在踮脚看路',
  '水源正在咕嘟咕嘟',
  '小树正在排队晒太阳',
  '岩石正在努力不挡路',
  '泳池正在谢绝小鸭插队',
  '草地正在给营地腾位置',
  '地图正在藏好标准答案',
] as const;

function GenerationMessage() {
  const { t } = useI18n();
  const [index, setIndex] = useState(() => Math.floor(Math.random() * messages.length));
  useEffect(() => {
    const timer = setInterval(() => setIndex(previous => (previous + 1 + Math.floor(Math.random() * (messages.length - 1))) % messages.length), 2000);
    return () => clearInterval(timer);
  }, []);
  return <h1 role="status">{t(messages[index])}</h1>;
}

export function SurvivalGeneration({ scene, difficulty, onCancel }: { scene: number; difficulty: number; onCancel: () => void }) {
  const { t } = useI18n();
  return <main className="survival-generation-page" data-scene={scene} aria-busy="true">
    <div className="generation-background" aria-hidden="true"/>
    <GenerationMap/>
    <GenerationMessage/><p>{t("难度 {0}", difficulty)}</p>
    <div className="generation-progress" role="progressbar" aria-label={t("地图生成进度")}><i/></div>
    <button className="secondary" data-sound="close" onClick={onCancel}><X size={18}/>{t("取消生成")}</button>
  </main>;
}
