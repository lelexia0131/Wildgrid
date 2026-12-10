import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DICTIONARIES } from '../../localization/index';
import type { Language } from '../../localization/index';
import type { TutorialLesson, TutorialStep, TutorialTarget } from '../tutorial/tutorialLessons';
import '../styles/tutorial.css';
import { art } from '../../assets/art';
import { useDisplay } from '../board3d/display';
import { useI18n } from '../../localization/LanguageContext';
import { audio } from '../../platform/audio/WildernessAudio';

type Rect = { x: number; y: number; width: number; height: number };
const UI_SELECTORS = { board: '.board', boardView: '[data-tutorial="board-view"]', facilities: '.facility-list', undo: '[data-tutorial="undo"]', feedback: '.rule-dock, .guide-strip', goal: '.board-with-clues', win: '.win-content, .board' };
function targetElements(target: TutorialTarget): Element[] {
  switch (target.type) {
    case 'ui': {
      const element = document.querySelector(target.id === 'win' ? '.win-content .primary' : UI_SELECTORS[target.id]);
      return [element?.getBoundingClientRect().width ? element : document.querySelector('.board')].filter((el): el is Element => !!el);
    }
    case 'facility': return Array.from(document.querySelectorAll('[data-facility]')).filter(el => el.getAttribute('data-facility') === target.kind && (!target.shape || el.getAttribute('data-shape') === target.shape)).slice(0, 1);
    case 'cell': return [document.querySelector(`[data-cell="${target.cell.r},${target.cell.c}"]`)].filter((el): el is Element => !!el);
    case 'instance': return Array.from(document.querySelectorAll('.tile[data-piece-id]')).filter(el => el.getAttribute('data-piece-id') === target.pieceId);
    case 'clues': return ['.row-clues', '.column-clues'].flatMap(selector => {
      const clues = Array.from(document.querySelectorAll(`${selector} .clue`));
      return [clues.find(el => el.querySelector('i')) || clues[0]].filter((el): el is Element => !!el);
    });
  }
}
function bounds(rects: Rect[]): Rect {
  const x = Math.min(...rects.map(r => r.x)), y = Math.min(...rects.map(r => r.y));
  return { x, y, width: Math.max(...rects.map(r => r.x + r.width)) - x, height: Math.max(...rects.map(r => r.y + r.height)) - y };
}
function intersects(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
function placeNarration(targets: Rect[], width: number, height: number, viewport: Rect, placement: TutorialStep['placement']): Rect {
  const focus = bounds(targets), gap = 20, edge = 12;
  const clampX = (x: number) => Math.max(edge, Math.min(x, viewport.width - width - edge));
  const clampY = (y: number) => Math.max(edge, Math.min(y, viewport.height - height - edge));
  const centerX = clampX(focus.x + focus.width / 2 - width / 2), centerY = clampY(focus.y + focus.height / 2 - height / 2);
  const top = { x: centerX, y: focus.y - height - gap, width, height };
  const bottom = { x: centerX, y: focus.y + focus.height + gap, width, height };
  const candidates = [placement === 'top' ? top : bottom, placement === 'top' ? bottom : top,
    { x: focus.x + focus.width + gap, y: centerY, width, height }, { x: focus.x - width - gap, y: centerY, width, height }];
  const fit = candidates.find(r => r.x >= edge && r.y >= edge && r.x + width <= viewport.width - edge && r.y + height <= viewport.height - edge);
  if (fit) return fit;
  const corners = [{ x: edge, y: edge }, { x: viewport.width - width - edge, y: edge }, { x: edge, y: viewport.height - height - edge }, { x: viewport.width - width - edge, y: viewport.height - height - edge }]
    .map(r => ({ ...r, width, height }));
  const clear = corners.find(r => targets.every(t => !intersects(r, t)));
  if (clear) return clear;
  const overlap = (r: Rect) => targets.reduce((area, t) => area + Math.max(0, Math.min(r.x + r.width, t.x + t.width) - Math.max(r.x, t.x)) * Math.max(0, Math.min(r.y + r.height, t.y + t.height) - Math.max(r.y, t.y)), 0);
  return corners.sort((a, b) => overlap(a) - overlap(b))[0];
}
type Props = { lesson: TutorialLesson; step: TutorialStep; index: number; language: Language; onNext: () => void; onBack: () => void; onSkip: () => void; portal?: HTMLElement | null };
export function TutorialOverlay({ lesson, step, index, language, onNext, onBack, onSkip, portal }: Props) {
  const {mode,preview,fallback}=useDisplay(),miniature=mode==='3d',illustration=miniature?art.modelIcon:art.object;
  const [demoReady,setDemoReady]=useState(false),[replay,setReplay]=useState(0);
  useEffect(()=>{
    if(step.id!=='viewsDemo'&&step.id!=='cameraHelp')return;
    if(fallback){setDemoReady(true);return;}
    if(step.id==='cameraHelp'){preview('3d');return ()=>preview(null);}
    setDemoReady(false);preview('2d');
    const change=window.setTimeout(()=>preview('3d'),1250);
    const ready=window.setInterval(()=>{
      if(document.querySelector('.camp-canvas[data-ready="true"]')){setDemoReady(true);window.clearInterval(ready);}
    },150);
    return ()=>{window.clearTimeout(change);window.clearInterval(ready);preview(null);};
  },[step.id,replay,preview,fallback]);
  const showingDemo=step.id==='viewsDemo'&&!demoReady&&!fallback;
  const planOnly=fallback&&['viewsDemo','viewsTry','cameraHelp'].includes(step.id);
  const {t}=useI18n();
  const sceneCopy={clues:'边牌的数字是本行或本列还要占用的格数，✓ 表示刚好，红色差额表示超出。转动镜头时，边牌始终跟随所属行列。',multi:'多格设施的每个占格都计入相应边牌。双格设施占两格，三格设施占三格。',feedback:'红色叹号标出冲突，圆点表示还有条件待满足。核对设施旁的标记和棋盘边牌，再放下一件。'} as const;
  const cardRef = useRef<HTMLDivElement>(null);
  const pointerAdvance = useRef(-Infinity);
  const [layout, setLayout] = useState<{ targets: Rect[]; card: Rect; viewport: Rect } | null>(null);
  const maskId = useId().replace(/:/g, '');
  const dictionary = DICTIONARIES[language];
  const copy = step.copy === 'basics' ? dictionary.basics[step.id as keyof typeof dictionary.basics] : dictionary.facilities[step.id as keyof typeof dictionary.facilities];
  useLayoutEffect(() => {
    let elements = targetElements(step.target);
    if (!elements.length) elements = Array.from(document.querySelectorAll('.board'));
    elements[0]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    let frame = 0;
    const measure = () => {
      if (document.hidden) return;
      const viewport = { x: 0, y: 0, width: window.innerWidth, height: window.innerHeight };
      // The win target can move from the board into a newly opened dialog.
      const current = targetElements(step.target);
      const measured = (current.length ? current : elements).map(el => el.getBoundingClientRect()).filter(r => r.width && r.height);
      const targets = (step.target.type === 'instance' && measured.length ? [bounds(measured.map(r => ({ x: r.x, y: r.y, width: r.width, height: r.height })))] : measured)
        .map(r => {
          const circle = step.shape === 'circle' || step.target.type === 'clues';
          const diameter = Math.min(Math.max(r.width, r.height) + 12, viewport.width - 8, viewport.height - 8);
          const width = circle ? diameter : Math.min(r.width + 12, viewport.width - 8);
          const height = circle ? diameter : Math.min(r.height + 12, viewport.height - 8);
          return { x: Math.max(4, Math.min(r.x + r.width / 2 - width / 2, viewport.width - width - 4)), y: Math.max(4, Math.min(r.y + r.height / 2 - height / 2, viewport.height - height - 4)), width, height };
        });
      if (targets.length && cardRef.current) {
        const card = cardRef.current.getBoundingClientRect();
        const next = { targets, viewport, card: placeNarration(targets, card.width, card.height, viewport, step.placement) };
        setLayout(old => JSON.stringify(old) === JSON.stringify(next) ? old : next);
      }
      frame = requestAnimationFrame(measure);
    };
    const visibility = () => { cancelAnimationFrame(frame); if (!document.hidden) measure(); };
    document.addEventListener('visibilitychange', visibility);
    measure();
    return () => { cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', visibility); };
  }, [step.target.type, JSON.stringify(step.target), step.placement, language, index, lesson.id]);
  useLayoutEffect(() => {
    if (!step.blockInteraction && step.advance !== 'click') return;
    const allowed = (target: EventTarget | null) => target instanceof Element && (!!target.closest('.tutorial-narration, [data-tutorial="settings"]') || step.advance === 'action' && targetElements(step.target).some(el => el.contains(target)) || step.id === 'complete' && !!target.closest('.win-content .primary'));
    const inFocus = (event: MouseEvent) => layout?.targets.some(r => step.shape === 'circle' || step.target.type === 'clues'
      ? Math.hypot(event.clientX - r.x - r.width / 2, event.clientY - r.y - r.height / 2) <= r.width / 2
      : event.clientX >= r.x && event.clientX <= r.x + r.width && event.clientY >= r.y && event.clientY <= r.y + r.height);
    const block = (event: Event) => { event.preventDefault(); event.stopPropagation(); };
    const blockPointer = (event: Event) => { if (step.blockInteraction && !allowed(event.target)) block(event); };
    const boardCompletion = (event: Event) => step.id === 'complete' && event.target instanceof Element && !!event.target.closest('.board');
    const click = (event: MouseEvent) => {
      if (allowed(event.target)) return;
      blockPointer(event);
      if (step.advance === 'click' && (inFocus(event) || targetElements(step.target).some(el => el.contains(event.target as Node)))) {
        if (boardCompletion(event)) block(event);
        if (performance.now() - pointerAdvance.current > 400) { audio.feedback('confirm'); onNext(); }
      }
    };
    const pointerup = (event: PointerEvent) => {
      if (allowed(event.target)) return;
      blockPointer(event);
      if (step.advance === 'click' && inFocus(event)) {
        if (boardCompletion(event)) block(event);
        pointerAdvance.current = performance.now();
        audio.feedback('confirm');
        requestAnimationFrame(onNext);
      }
    };
    const keydown = (event: KeyboardEvent) => {
      if (!step.blockInteraction) return;
      if (event.key === 'Tab' || allowed(event.target) && !event.ctrlKey && !event.metaKey && event.key !== 'Escape') return;
      event.preventDefault(); event.stopPropagation();
      if (event.key === 'Escape' && step.allowSkip) { audio.feedback('close'); onSkip(); }
      else if ((event.key === 'Enter' || event.key === ' ') && step.advance !== 'action' && !showingDemo) { audio.feedback('confirm'); onNext(); }
    };
    document.addEventListener('pointerdown', blockPointer, true);
    document.addEventListener('pointerup', pointerup, true);
    document.addEventListener('contextmenu', blockPointer, true);
    document.addEventListener('click', click, true);
    window.addEventListener('keydown', keydown, true);
    return () => {
      document.removeEventListener('pointerdown', blockPointer, true); document.removeEventListener('pointerup', pointerup, true); document.removeEventListener('contextmenu', blockPointer, true);
      document.removeEventListener('click', click, true); window.removeEventListener('keydown', keydown, true);
    };
  }, [step, layout, onNext, onSkip,showingDemo]);
  const shape = (r: Rect, props: { fill: string; key: number; className?: string; stroke?: string; strokeWidth?: number }) => step.shape === 'circle' || step.target.type === 'clues'
    ? <circle cx={r.x + r.width / 2} cy={r.y + r.height / 2} r={Math.max(r.width, r.height) / 2} {...props}/>
    : <rect x={r.x} y={r.y} width={r.width} height={r.height} rx={18} {...props}/>;
  const focus = layout?.targets[0], card = layout?.card;
  const start = card && focus ? { x: Math.max(card.x, Math.min(focus.x + focus.width / 2, card.x + card.width)), y: Math.max(card.y, Math.min(focus.y + focus.height / 2, card.y + card.height)) } : null;
  const end = focus && start ? { x: Math.max(focus.x, Math.min(start.x, focus.x + focus.width)), y: Math.max(focus.y, Math.min(start.y, focus.y + focus.height)) } : null;
  const content = <div className="tutorial-overlay" data-lesson={lesson.id} data-step={step.id}>
    {layout && <svg className="tutorial-focus" width={layout.viewport.width} height={layout.viewport.height} aria-hidden="true">
      <defs><mask id={maskId}><rect width="100%" height="100%" fill="white"/>{layout.targets.map((r, i) => shape(r, { fill: 'black', key: i }))}</mask><marker id={`${maskId}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="#fff5d8" strokeWidth="2" strokeLinejoin="round"/></marker></defs>
      <rect width="100%" height="100%" fill="#42573c" fillOpacity=".32" mask={`url(#${maskId})`}/>
      {layout.targets.map((r, i) => shape(r, { className: 'tutorial-ring', fill: 'none', stroke: '#fff5d8', strokeWidth: 3, key: i }))}
      {step.arrow && start && end && <path className="tutorial-arrow" d={`M ${start.x} ${start.y} Q ${(start.x + end.x) / 2 + 10} ${(start.y + end.y) / 2 - 10} ${end.x} ${end.y}`} fill="none" stroke="#fff5d8" strokeWidth="3" strokeLinecap="round" markerEnd={`url(#${maskId}-arrow)`}/>}
    </svg>}
    <div ref={cardRef} className="tutorial-narration" role="region" aria-label={copy.title} lang={language === 'zh' ? 'zh-CN' : 'en'} style={{ left: card?.x ?? 12, top: card?.y ?? 12, visibility: layout ? 'visible' : 'hidden' }}>
      <span className="tutorial-progress">{dictionary.controls.progress} {index + 1}/{lesson.steps.length}</span>
      <p aria-live="polite">{planOnly ? t('当前设备使用平面规划，仍可以摆放、旋转并完成所有关卡。') : miniature && step.copy==='basics' && step.id in sceneCopy ? t(sceneCopy[step.id as keyof typeof sceneCopy]) : copy.text}</p>
      {step.example && <svg className="tutorial-example" viewBox="0 0 156 90" role="img" aria-label={copy.title}><g fill="#d5dfb4" stroke="#a6b78a" strokeWidth="2">{[0,1,2,3].map(i => <rect key={i} x={8+i%2*40} y={5+Math.floor(i/2)*40} width="36" height="36" rx="5"/>)}</g><image x="8" y="5" width="36" height="36" href={illustration('water')}/><image x="48" y={step.example === 'wrong' ? 45 : 5} width="36" height="36" href={illustration('camp')}/><path d={step.example === 'wrong' ? 'M107 30l23 23m0-23-23 23' : 'm101 44 12 12 26-30'} fill="none" stroke={step.example === 'wrong' ? '#bb735b' : '#678c60'} strokeWidth="6" strokeLinecap="round"/></svg>}
      {step.id==='viewsDemo'&&!fallback?<button type="button" className="tutorial-replay" onClick={()=>setReplay(n=>n+1)}>{t('再看一次示范')}</button>:step.advance!=='next'&&<small>{step.advance === 'action' ? dictionary.controls.action : dictionary.controls.continue}</small>}
      <div className="tutorial-controls">{step.allowSkip && <button className="tutorial-skip" data-sound="close" onClick={onSkip}>{dictionary.controls.skip}</button>}<button data-sound="close" disabled={index === 0 || step.advance === 'action' || lesson.steps[index - 1]?.advance === 'action'} onClick={onBack}>{dictionary.controls.back}</button><button className="tutorial-next" data-sound="confirm" disabled={(step.advance === 'action'&&!planOnly)||showingDemo} onClick={onNext}>{index + 1 === lesson.steps.length ? lesson.facility ? dictionary.controls.understood : dictionary.controls.finish : dictionary.controls.next}</button></div>
    </div>
  </div>;
  return createPortal(content, portal || document.body);
}
