import { DisplaySettings, useDisplay } from './board3d/display';
import { GameBoard } from './components/GameBoard';
import { AdventureHintPanel } from './components/AdventureHintPanel';
import { useAdventureHints } from './hooks/useAdventureHints';
import { useAdventureHintAccess } from './hooks/useAdventureHintAccess';
import { AdventureBadgeAward, AdventureHintConfirmation } from './components/AdventureBadge';
import type { AdventureBadgeTier } from '../game-modes/adventure/adventureBadges';
import { createTranslator, LanguageContext } from '../localization/LanguageContext';
import { isAndroidPlatform } from '../platform/runtime';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, Eye, EyeOff, Grid2X2, Leaf, Map, Megaphone, MousePointer2, RotateCcw, Save, ScrollText, Settings2, Tags, Volume2, VolumeX, X } from 'lucide-react';
import { CampToolIcon } from './components/Icons';
import { Art, FacilityArt, PlanArtwork } from './components/Art';
import { GameTitle } from './components/GameTitle';
import { SurvivalRewardPanel } from './components/SurvivalRewardPanel';
import { SurvivalNotice } from './components/SurvivalNotice';
import { HeroArt } from './components/HeroArt';
import { MenuVista } from './components/MenuVista';
import { version } from '../../package.json';
import { Blueprint } from './components/Blueprint';
import { Manual } from './components/Manual';
import { SandboxMenu } from './screens/SandboxMenu';
import { SurvivalMenu } from './screens/SurvivalMenu';
import { CampDiary } from './screens/CampDiary';
import { CompletionEmblem } from './components/CompletionEmblem';
import type { SurvivalChallenge, SurvivalProgress, SurvivalRecord } from '../game-modes/survival/survivalChallenge';
import { placementHints, facilityLayer, adventureFacilityLibrary } from '../engine';
import { adventureContinueId, levelUnlocked } from '../game-modes/adventure/adventureProgress';
import { levels, getLevelById, getSolution } from '../engine';
import { facilityLibrary, facilityNames, facilityTips, shapeNames, terrainNames } from '../engine';
import { audio } from '../platform/audio/WildernessAudio';
import { decodeMap } from '../engine';
import type { SandboxDraft } from '../engine';
import { resolvePlayerId } from '../platform/playerId';
import type { BoardLayer, EditorTerrainKind, FacilityKind, Placement, Shape, Snapshot } from '../engine';
import { useAdventureProgress } from './hooks/useAdventureProgress';
import { useGameSession } from './hooks/useGameSession';
import { useGameNavigation } from './hooks/useGameNavigation';
import { useHomeEntrance } from './hooks/useHomeEntrance';
import { useGamePlacement } from './hooks/useGamePlacement';
import { useBoardFeedback } from './hooks/useBoardFeedback';
import { useSandboxEditor } from './hooks/useSandboxEditor';
import { useSurvivalChallenge } from './hooks/useSurvivalChallenge';
import { useTutorial } from './hooks/useTutorial';
import type { TutorialEvent } from './tutorial/tutorialLessons';
import { TutorialOverlay } from './components/TutorialOverlay';
import { TutorialSettings } from './components/TutorialSettings';

const levelLabel = (id: number) => `day ${id}`;
const names = { ...facilityNames, ...terrainNames, anchor: '系留桩', cloud: '低云' };
const terrainKinds = [...new Set(levels.flatMap(l => l.terrain.map(t => t.kind)))];

export default function App() {
  const display = useDisplay();
  const [trayCollapsed,setTrayCollapsed]=useState(false);
  const guideRef=useRef<HTMLDivElement>(null);
  const lastGuideContext=useRef('');
  const adventure = useAdventureProgress();
  const { save, saved, updateSettings } = adventure;
  const navigation = useGameNavigation(save.current);
  const { screen, setScreen, mode, levelId } = navigation;
  const [diaryChapter, setDiaryChapter] = useState<number | null>(null);
  const [diaryPage, setDiaryPage] = useState(Math.floor((save.current - 1) / 45));
  const [boardLayer, setBoardLayer] = useState<BoardLayer>(save.layers?.[save.current] ?? 'ground');
  const homeEntering = useHomeEntrance(screen === 'menu');
  const [notice, setNotice] = useState('');
  const [manualOpen, setManualOpen] = useState(false);
  const [tipGroup, setTipGroup] = useState<FacilityKind | null>(null);
  const [tipShape, setTipShape] = useState<Shape>('single');
  const boardRef = useRef<HTMLElement>(null);
  const toolsRef = useRef<HTMLElement>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [playerIdLoading, setPlayerIdLoading] = useState(true);
  const playerIdStarted = useRef(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [winOpen, setWinOpen] = useState(false);
  const [adventureAward, setAdventureAward] = useState<{ tier: AdventureBadgeTier; first: boolean } | null>(null);
  const [generationScene, setGenerationScene] = useState(2);
  const [celebration, setCelebration] = useState<'board' | 'dialog' | null>(null);
  const celebrationContext = useRef<{ level: typeof level; placements: readonly Placement[]; mode: typeof mode } | null>(null);
  const [blueprintOpen, setBlueprintOpen] = useState(false);
  const [replay, setReplay] = useState<SurvivalRecord | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const wonRef = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const tutorialHandler = useRef<(event: TutorialEvent) => void>(() => {});
  const onTutorialAction = useCallback((event: TutorialEvent) => tutorialHandler.current(event), []);
  const onHistoryChange = useCallback(() => {
    if (mode !== 'adventure') sandbox.invalidateCheck();
    if (mode === 'sandbox-editor') sandbox.markEditorDirty();
  }, [mode]);
  const onHistoryRestore = useCallback((before: Snapshot, after: Snapshot) => {
    const changed = [...before.placements, ...after.placements].find(at => JSON.stringify(before.placements.find(p => p.id === at.id)) !== JSON.stringify(after.placements.find(p => p.id === at.id)));
    if (after.level.sky) {
      const piece = changed && (after.level.pieces.find(p => p.id === changed.id) || before.level.pieces.find(p => p.id === changed.id));
      if (piece) setBoardLayer(facilityLayer(piece.kind));
      else if (before.level.sky?.clouds !== after.level.sky.clouds) setBoardLayer('sky');
      else if (before.level.terrain !== after.level.terrain || before.level.sky?.anchors !== after.level.sky.anchors) setBoardLayer('ground');
      setTerrainBrush(null);
    }
    feedback.restoring.current = true;
    gamePlacement.setSelected(null); setNotice(''); audio.feedback('pickup');
  }, []);
  const historyController = useGameSession(() => adventure.getStartSnapshot(save.current), onHistoryChange, onHistoryRestore, type => onTutorialAction({ type }));
  const { history, undo, redo } = historyController;
  const { level, placements } = history.present;
  const feedback = useBoardFeedback(boardRef, level, placements, screen === 'game');
  const sandbox = useSandboxEditor({ mode, present: history.present, placements, enterGame: enterSandbox, resetPieceIds: draft => gamePlacement.resetPieceIds(draft), setNotice, sound });
  const { localMaps, localMapId, sandboxDraft, mapCode, check, checking, editorDirty, terrainBrush, setTerrainBrush, openSandbox, importSandbox, openLocalMap, editLocalMap, runSandboxAction } = sandbox;
  const gamePlacement = useGamePlacement({ session: history, layer: level.sky ? boardLayer : 'ground', continuousPlacement: save.settings.continuousPlacement, showFacilityNames:save.settings.facilityNames, terrainBrush, clearTerrainBrush: () => setTerrainBrush(null), dispatch: historyController.dispatch, setNotice, sound, onAction: onTutorialAction, onReject: feedback.reject });
  const { selected, setSelected, rotations, setRotations, rotation, hover, setHover, result, choose, rotatePlaced, clickCell, ghost, ghostBlocked } = gamePlacement;
  const introduced = useMemo(() => level.pieces.map(p => `${p.kind}_${p.shape}`).filter(signature => !levels.slice(0, levels.findIndex(l => l.id === level.id)).some(l => l.pieces.some(p => `${p.kind}_${p.shape}` === signature))), [level]);
  const hintAccess = useAdventureHintAccess(screen === 'game' && mode === 'adventure', save, level, placements, adventure.recordHint);
  const hints = useAdventureHints(screen === 'game' && mode === 'adventure', level, placements, introduced, hintAccess.requestUse, save.attempts[level.id]?.revision ?? 0);
  const playingBoard = screen === 'game' && mode !== 'sandbox-editor';
  const ruleHints = useMemo(() => playingBoard && save.settings.ruleDisplay && selected
    ? placementHints(level, placements, selected, rotation, result.issues) : undefined,
  [playingBoard, save.settings.ruleDisplay, level, placements, selected, rotation, result.issues]);
  const survivalController = useSurvivalChallenge({
    active: screen === 'game' && mode === 'survival', menuOpen: screen === 'survival', history, rotations, selected,
    enterGame: enterSurvival, openMenu: () => setScreen('survival'), returnToMenu,
    onSettled: () => { wonRef.current = true; beginCelebration(); },
    invalidateCheck: sandbox.invalidateCheck, resetSandboxContext: sandbox.resetSandboxContext, refreshLocalMaps: sandbox.refreshLocalMaps, setNotice, sound,
  });
  const { survival, challenge, survivalReward, survivalError, generating, replaceChallenge, abandonOpen, openSurvivalMenu, continueSurvival, cancelGeneration, requestSurvival, abandonSurvival, collectSurvival, settleSurvival } = survivalController;
  useEffect(() => { if (generating !== null) setGenerationScene(scene => (scene + 1) % 3); }, [generating]);
  const sandboxName = replay ? `${replay.difficulty}难 · 复盘` : localMaps.find(map => map.id === localMapId)?.name || '自定义地图';
  const blueprintUnlocked = mode === 'adventure' ? save.completed.includes(levelId) : mode === 'sandbox-play' && (!!replay || localMapId !== undefined && localMaps.some(map => map.id === localMapId && (!map.survival || map.survival.blueprintUnlocked)));
  const selectedPiece = selected;
  const continueId = levelUnlocked(save.current, save.completed) ? save.current : 1;
  const nextDay = !!getLevelById(levelId + 1) && levelUnlocked(levelId + 1, save.completed);
  const activeLayer = level.sky ? boardLayer : 'ground';
  const editorTerrainKinds: EditorTerrainKind[] = level.sky ? activeLayer === 'sky' ? ['cloud'] : [...terrainKinds, 'anchor'] : terrainKinds;
  const layerPieces = level.pieces.filter(p => facilityLayer(p.kind) === activeLayer);
  const groups = (level.sky ? adventureFacilityLibrary : facilityLibrary).filter(group => facilityLayer(group.kind) === activeLayer && (mode === 'sandbox-editor' || level.pieces.some(p => p.kind === group.kind && p.shape === group.shape)));
  const invalidCount = Object.values(result.issues).filter(i => i.status === 'INVALID').length;
  const errors = [...new Set(Object.values(result.issues).filter(i => i.status === 'INVALID').flatMap(i => i.reasons))];
  const tutorial = useTutorial({ screen, mode, level, placements, selected, undoAvailable: !!history.past.length, won: result.won, winOpen, paused: hints.open || !!hintAccess.pending || settingsOpen || manualOpen || blueprintOpen || leaveOpen || !!mapCode || replaceChallenge !== null || abandonOpen });
  const { t, localize } = createTranslator(tutorial.state.language);
  tutorialHandler.current = tutorial.onAction;
  const trayFolded=display.mode==='3d' && trayCollapsed && !hints.open && !tutorial.active;

  useLayoutEffect(() => {
    if (display.mode !== '2d' || !boardRef.current || !toolsRef.current) return;
    const board = boardRef.current, tools = toolsRef.current;
    const syncHeight = () => {
      if (!board.isConnected || board !== boardRef.current || tools !== toolsRef.current) return;
      const height = board.getBoundingClientRect().height;
      if (height > 0 && tools.style.height !== height + 'px') tools.style.height = height + 'px';
    };
    syncHeight();
    let frame=0;
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;syncHeight();});};
    const observer = new ResizeObserver(schedule);
    observer.observe(board);
    if (board.parentElement) observer.observe(board.parentElement);
    window.addEventListener('resize', schedule);
    return () => { observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('resize', schedule);tools.style.removeProperty('height'); };
  }, [display.mode, screen, mode, level.id, level.size, tutorial.state.language]);
  const shownKind = selectedPiece?.kind || tipGroup;
  const shownShape = selectedPiece?.shape || tipShape;
  const showFacilityTips = save.settings.facilityTips;
  const guideTip=localize(mode==='survival'
    ? errors[0] || (shownKind && showFacilityTips ? t("{0}：{1}；禁止{2}",names[shownKind],facilityTips[shownKind][0],facilityTips[shownKind][1]) : level.tip)
    : (mode!=='adventure' && check?.message) || errors.join('；') || level.tip);
  const guideContext=JSON.stringify([screen,display.mode,mode,level.id,guideTip]);
  useLayoutEffect(()=>{
    const node=guideRef.current;
    if(node && display.mode==='3d' && (notice || lastGuideContext.current!==guideContext)){
      for(const animation of node.getAnimations())animation.cancel();
      node.animate([{opacity:1,visibility:'visible'},{opacity:0,visibility:'hidden'}],{
        delay:3400,duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:600,fill:'forwards',
      });
    }
    lastGuideContext.current=guideContext;
  },[guideContext,notice,display.mode]);

  useLayoutEffect(() => { audio.setSettings(save.settings); }, [save.settings]);
  useEffect(() => () => audio.dispose(), []);
  useEffect(() => {
    const sync = () => document.documentElement.toggleAttribute('data-page-hidden', document.hidden);
    sync(); document.addEventListener('visibilitychange', sync);
    return () => { document.removeEventListener('visibilitychange', sync); document.documentElement.removeAttribute('data-page-hidden'); };
  }, []);
  useEffect(() => {
    if (playerId || (playerIdStarted.current && !settingsOpen)) return;
    playerIdStarted.current = true;
    setPlayerIdLoading(true);
    void resolvePlayerId().then(id => { setPlayerId(id); setPlayerIdLoading(false); });
  }, [settingsOpen, playerId]);
  useLayoutEffect(() => {
    if (screen === 'game' && mode === 'adventure') adventure.recordProgress(levelId, placements);
  }, [levelId, placements, screen, mode, adventure.recordProgress]);
  useEffect(() => {
    if (screen === 'game' && mode === 'adventure' && level.sky) adventure.recordLayer(levelId, boardLayer);
  }, [screen, mode, levelId, level.sky, boardLayer]);
  useEffect(() => {
    if (hints.open && hints.hint && 'layer' in hints.hint && hints.hint.layer) { setBoardLayer(hints.hint.layer); setSelected(null); setHover(null); }
  }, [hints.open, hints.hint]);
  function changeLayer(layer: BoardLayer) {
    setBoardLayer(layer); setSelected(null); setTerrainBrush(null); setHover(null); setTipGroup(null); setNotice(''); hints.close(); sound('page');
  }
  function beginCelebration() {
    setSelected(null); setHover(null); audio.play('win');
    celebrationContext.current = { level, placements, mode };
    if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) { setWinOpen(true); return; }
    setCelebration('board');
  }
  function skipCelebration() { setCelebration(null); setWinOpen(true); }
  useEffect(() => {
    if (!celebration) return;
    const timer = window.setTimeout(() => {
      if (celebration === 'board') { setWinOpen(true); setCelebration('dialog'); }
      else setCelebration(null);
    }, celebration === 'board' ? 600 : 700);
    const finish = () => { setCelebration(null); setWinOpen(true); };
    const hide = () => { if (document.hidden) finish(); };
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    document.addEventListener('visibilitychange', hide); preference.addEventListener('change', finish);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', hide); preference.removeEventListener('change', finish); };
  }, [celebration]);
  useLayoutEffect(() => {
    const context = celebrationContext.current;
    if (context && (screen !== 'game' || context.level !== level || context.placements !== placements || context.mode !== mode || settingsOpen || manualOpen || blueprintOpen || leaveOpen)) {
      celebrationContext.current = null; setCelebration(null); setWinOpen(false);
    }
  }, [screen, level, placements, mode, settingsOpen, manualOpen, blueprintOpen, leaveOpen]);
  useEffect(() => {
    if (screen === 'game' && mode !== 'sandbox-editor' && !replay && result.won && !wonRef.current) {
      if (mode === 'survival' && challenge) { settleSurvival(challenge); return; }
      wonRef.current = true;
      beginCelebration();
      if (mode === 'adventure') setAdventureAward(adventure.completeLevel(levelId));
    }
  }, [result.won, levelId, screen, save.completed, mode, challenge, replay]);
  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(''), 4200);
    return () => clearTimeout(id);
  }, [notice]);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (hintAccess.pending || settingsOpen || winOpen || manualOpen || blueprintOpen || leaveOpen || mapCode || replaceChallenge !== null || abandonOpen) { if (!dialog?.open) dialog?.showModal(); closeRef.current?.focus(); }
    else dialog?.close();
  }, [hintAccess.pending, settingsOpen, winOpen, manualOpen, blueprintOpen, leaveOpen, mapCode, replaceChallenge, abandonOpen]);
  function sound(name: Parameters<typeof audio.play>[0] = 'click') { audio.feedback(name); }
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (screen !== 'game' || hintAccess.pending || settingsOpen || winOpen || manualOpen || blueprintOpen || leaveOpen || mapCode || abandonOpen || replaceChallenge !== null || (event.target instanceof HTMLElement && ['INPUT', 'TEXTAREA'].includes(event.target.tagName))) return;
      if (event.key === 'Escape') { if (selected || terrainBrush) sound('close'); setSelected(null); setNotice(''); }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') { event.preventDefault(); event.shiftKey ? redo() : undo(); }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') { event.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, [screen, hintAccess.pending, settingsOpen, winOpen, manualOpen, blueprintOpen, leaveOpen, mapCode, abandonOpen, replaceChallenge, selected, terrainBrush, undo, redo]);

  function start(id: number, reset = false) {
    setAdventureAward(null);
    if (reset) adventure.restartLevel(id);
    setDiaryChapter(Math.floor((id - 1) / 15)); setDiaryPage(Math.floor((id - 1) / 45));
    setBoardLayer(reset ? 'ground' : save.layers?.[id] ?? 'ground');
    setReplay(null);
    if (winOpen) onTutorialAction({ type: 'closeHint' });
    sound('confirm'); setSelected(null); setRotations({}); setHover(null); setNotice(''); setWinOpen(false);
    wonRef.current = false; setTerrainBrush(null); setTipGroup(null);
    historyController.restore({ mode: 'adventure', present: adventure.getStartSnapshot(id, reset) });
    navigation.enterGame('adventure', id);
  }
  function restart() {
    if (mode === 'survival' && !survivalController.prepareRestart()) return;
    if (winOpen) onTutorialAction({ type: 'closeHint' });
    if (mode === 'adventure') { hints.reset(); adventure.restartLevel(levelId); setAdventureAward(null); }
    wonRef.current = false;
    sound('confirm'); historyController.dispatch({ type: 'clear' }); setSelected(null); setRotations({}); setNotice(''); setWinOpen(false); survivalController.resetReward();
  }
  function enterSandbox(mode: 'sandbox-editor' | 'sandbox-play', present: SandboxDraft) {
    setReplay(null); setBlueprintOpen(false); setBoardLayer('ground');
    historyController.restore({ mode, present });
    setSelected(null); setRotations({}); setHover(null); setTipGroup(null); setNotice('');
    setWinOpen(false); wonRef.current = false; navigation.enterGame(mode);
  }
  function enterSurvival(current: SurvivalChallenge, progress: SurvivalProgress | null) {
    setReplay(null);
    historyController.restore({ mode: 'survival', past: progress?.past.map(placements => ({ level: current.draft.level, placements })) || [], present: { level: current.draft.level, placements: progress?.placements || [] }, future: progress?.future.map(placements => ({ level: current.draft.level, placements })) || [] });
    setSelected(current.draft.level.pieces.find(piece => piece.id === progress?.selectedId && !progress.placements.some(at => at.id === piece.id)) || null);
    setRotations(progress?.rotations || {}); setHover(null); setTipGroup(null); setNotice('');
    setWinOpen(false); setBlueprintOpen(false); wonRef.current = false; navigation.enterGame('survival');
  }
  function leaveGame() {
    sound('close');
    if (mode === 'sandbox-editor' && editorDirty) { setLeaveOpen(true); return; }
    returnToMenu();
  }
  function returnToMenu() {
    if (winOpen) onTutorialAction({ type: 'closeHint' });
    sandbox.cancelCheck();
    setLeaveOpen(false); setWinOpen(false); setSelected(null); setTerrainBrush(null); setNotice('');
    if (replay) { setScreen('survival'); setReplay(null); }
    else navigation.returnToMenu(localMapId);
  }
  function reviewSurvival(record: SurvivalRecord) {
    const collected = localMaps.find(map => map.survival?.challengeId === record.id);
    const draft = record.code ? decodeMap(record.code, 'save') : collected?.draft;
    if (!draft) return;
    sandbox.openSandboxPlay(draft, record.code ? record.placements : record.finishedAt === undefined ? collected?.progress || [] : draft.placements);
    setReplay(record);
  }
  function closeDialog() {
    sound('close');
    if (hintAccess.pending) { hintAccess.cancel(); return; }
    if (aboutOpen) { setAboutOpen(false); return; }
    onTutorialAction({ type: 'closeHint' });
    setCelebration(null); setSettingsOpen(false); setWinOpen(false); setManualOpen(false); setBlueprintOpen(false); setLeaveOpen(false); sandbox.closeMapCode(); survivalController.closeSurvivalDialogs();
  }

  return <LanguageContext.Provider value={tutorial.state.language}><div data-tray-folded={screen==='game'&&trayFolded||undefined} data-camp-finished={screen==='game' && winOpen || undefined} data-art={display.mode} data-android={isAndroidPlatform() ? '' : undefined} lang={tutorial.state.language === 'zh' ? 'zh-CN' : 'en'} className={`app screen-${screen} ${screen !== 'game' ? 'vista-menu' : ''} ${screen === 'game' && display.mode === '3d' ? 'world-game' : ''} ${homeEntering ? 'home-entering' : ''} ${screen === 'game' && mode === 'survival' ? 'survival-game' : replay ? 'replay-game' : ''}`} onPointerDown={() => { void audio.start(); }} onClick={event => {
    const button = (event.target as Element).closest<HTMLElement>('button, a[href]');
    if (!button || button instanceof HTMLButtonElement && button.disabled || button.dataset.sound === 'handled' || button.dataset.sound === 'none') return;
    const name = button.dataset.sound as Parameters<typeof audio.play>[0] | undefined;
    queueMicrotask(() => sound(name || (button.getAttribute('role') === 'switch' ? 'select' : 'click')));
  }} onClickCapture={event => {
    void audio.start();
    if (celebration !== 'board') return;
    if ((event.target as Element).closest('.board-with-clues')) { event.preventDefault(); event.stopPropagation(); skipCelebration(); }
    else setCelebration(null);
  }}>
    {screen !== 'game' && screen !== 'levels' && screen !== 'survival' && <MenuVista view={screen === 'menu' ? 'home' : screen}>
      {screen === 'menu' ? <HeroArt/> : undefined}
    </MenuVista>}
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="header">
      <div className="header-actions"><button className="icon-button sound-toggle" data-sound="select" aria-label={localize(save.settings.muted ? t("开启声音") : t("静音"))} onClick={() => { updateSettings(s => ({ ...s, muted: !s.muted })); }}>{save.settings.muted ? <VolumeX size={19}/> : <Volume2 size={19}/>}</button>{playingBoard && <button className={`icon-button rules-toggle ${save.settings.ruleDisplay ? 'active' : ''}`} data-sound="select" aria-label={t('规则显示')} title={t('规则显示')} aria-pressed={save.settings.ruleDisplay} onClick={() => { updateSettings(s => ({ ...s, ruleDisplay: !s.ruleDisplay })); }}>{save.settings.ruleDisplay ? <Eye size={20}/> : <EyeOff size={20}/>}</button>}<button className="icon-button" data-tutorial="settings" aria-label={t("设置")} onClick={() => { setSettingsOpen(true); }}><Settings2 size={20}/></button></div>
    </header>

    {screen === 'menu' && <main className="menu-page">
      <GameTitle entering={homeEntering}/>
      <nav className="menu-buttons">
        <button className="primary menu-adventure" data-sound="confirm" onClick={() => setScreen('adventure')}>{t("开始冒险")}<ArrowRight size={23}/></button>
        <button className="secondary menu-journal" onClick={() => { setDiaryChapter(null); setScreen('levels'); }}><Map size={21}/>{t("营地日记")}</button>
        <button className="secondary menu-guide" onClick={() => setManualOpen(true)}><BookOpen size={21}/>{t("野外手册")}</button>
      </nav>
    </main>}

    {(screen === 'adventure' || screen === 'sandbox' || screen === 'sandbox-size' || screen === 'sandbox-theme' || screen === 'sandbox-import' || screen === 'local-maps') && <SandboxMenu key={screen} screen={screen} localMaps={localMaps} onOpenLocalMap={openLocalMap} onEditLocalMap={editLocalMap} onSurvival={openSurvivalMenu} onLocalMapsChange={sandbox.refreshLocalMaps} onBack={() => { setScreen(screen === 'adventure' ? 'menu' : screen === 'sandbox' || screen === 'local-maps' ? 'adventure' : screen === 'sandbox-theme' ? 'sandbox-size' : 'sandbox'); }} onContinue={() => { if (!survivalController.continueAdventure()) start(adventureContinueId(save)); }} onNavigate={setScreen} onCreate={openSandbox} onImport={importSandbox}/>}
    {screen === 'adventure' && survivalError && <div className="survival-notice-region"><SurvivalNotice message={survivalError}/></div>}

    {screen === 'survival' && <SurvivalMenu save={survival} generating={generating} generationScene={generationScene} error={survivalError} onStart={requestSurvival} onContinue={continueSurvival} onCancel={cancelGeneration} onBack={() => { setScreen('adventure'); }} onReview={reviewSurvival} canReview={record => !!record.code || localMaps.some(map => map.survival?.challengeId === record.id)}/> }


    {screen === 'levels' && <CampDiary completed={save.completed} badges={save.badges} currentId={continueId} chapter={diaryChapter} page={diaryPage} onPage={setDiaryPage} onChapter={setDiaryChapter} onStart={id => start(id)} onBack={() => { setScreen('menu'); }}/>}

    {screen === 'game' && <PlanArtwork.Provider value={display.mode === '2d'}><main className="game-page">
      <div className="game-heading"><div className="game-title"><button className="icon-button" data-sound="handled" aria-label={localize(mode === 'survival' ? t("返回荒野求生") : mode === 'adventure' ? t("返回营地日记") : localMapId !== undefined ? t("返回本地地图") : t("返回沙盒模式"))} onClick={leaveGame}><ArrowLeft size={20}/></button><div><h1>{localize(mode === 'sandbox-editor' ? t("创造地图") : mode === 'survival' ? t("荒野求生 · {0}难", challenge?.difficulty) : mode === 'sandbox-play' ? sandboxName : levelLabel(level.id))}</h1></div></div>{mode === 'sandbox-editor' ? <div className="status-pill"><Leaf size={14}/>{level.size} × {level.size}</div> : result.won && <div className="status-pill finished"><span/>{t("规划完成")}</div>}</div>
      <div className="play-layout"><GameBoard key={`${mode}-${level.id}`} finished={winOpen || celebration==='board'} onViewSwitch={value=>onTutorialAction({type:'switchView',value})} selected={hints.open ? null : selected} rotation={rotation} ghostStatus={gamePlacement.ghostStatus} layer={activeLayer} onLayer={changeLayer} boardRef={boardRef} mode={mode} level={level} placements={placements} result={result} celebration={celebration} showFacilityNames={save.settings.facilityNames} hover={hover} ghost={hints.open ? [] : ghost} ghostBlocked={ghostBlocked} ruleHints={hints.open ? undefined : ruleHints} hintRegion={hints.region} hintPlacement={hints.placement} setHover={setHover} clickCell={cell => { hints.close(); clickCell(cell); }} rotatePlaced={(at, pivot) => { hints.close(); rotatePlaced(at, pivot); }}/>
      <aside ref={toolsRef} className={`tools-panel ${mode === 'sandbox-editor' ? 'sandbox-editor-tools' : ''}`}>{display.mode==='3d'&&!hints.open&&!tutorial.active&&<button type="button" className="tray-handle" aria-controls="camp-inventory camp-operations" aria-expanded={!trayFolded} aria-label={t(trayFolded?'展开设施栏':'收起设施栏')} title={t(trayFolded?'展开设施栏':'收起设施栏')} onClick={()=>setTrayCollapsed(!trayFolded)}><ChevronRight size={18}/></button>}<section id="camp-inventory" inert={trayFolded} className={`facility-panel ${showFacilityTips ? '' : 'tips-hidden'}`}><div className="panel-heading"><h2>{localize(mode === 'sandbox-editor' ? t("设施库") : t("待放设施"))}</h2>{mode !== 'sandbox-editor' && <span>{layerPieces.filter(p => !placements.some(at => at.id === p.id)).length} <small>/ {layerPieces.length}</small></span>}</div>
      {mode === 'sandbox-editor' && <div className="terrain-tools" aria-label={t("地形画笔")} style={{ gridTemplateColumns: `repeat(${editorTerrainKinds.length}, minmax(0, 1fr))` }}>{editorTerrainKinds.map(kind => <button key={kind} data-terrain={kind} data-sound="handled" className={terrainBrush === kind ? 'active' : ''} aria-pressed={terrainBrush === kind} onClick={() => { setTerrainBrush(terrainBrush === kind ? null : kind); setSelected(null); setHover(null); setNotice(`点击空地放置${names[kind]}，再次点击移除`); sound('select'); }}><Art kind={kind}/><span>{localize(names[kind])}</span></button>)}</div>}
      <div className="facility-list" onContextMenu={event=>{if(display.mode==='3d')event.preventDefault();}}>{groups.map(group => {
        const total = level.pieces.filter(p => p.kind === group.kind && p.shape === group.shape);
        const remaining = mode === 'sandbox-editor' ? Infinity : total.filter(p => !placements.some(at => at.id === p.id)).length;
        const active = selectedPiece?.kind === group.kind && selectedPiece.shape === group.shape;
        return <div className="facility-wrapper" key={`${group.kind}-${group.shape}`} onPointerEnter={() => { setTipGroup(group.kind); setTipShape(group.shape); }} onFocus={() => { setTipGroup(group.kind); setTipShape(group.shape); }}>
          <button data-sound="handled" data-facility={group.kind} data-shape={group.shape} className={`facility-card ${active ? 'active' : ''} ${remaining === 0 ? 'empty' : ''}`} aria-label={localize(t("选择{0}{1}{2}", shapeNames[group.shape], names[group.kind], mode === 'sandbox-editor' ? '，不限数量' : `，剩余 ${remaining}`))} aria-pressed={active} disabled={!remaining} onClick={() => choose(group.kind, group.shape)}>
            <div className={`facility-art ${active ? 'selected-art' : ''}`} key={`${rotations[group.shape] || 0}-${active}`}><FacilityArt kind={group.kind} shape={group.shape} rotation={rotations[group.shape] || 0}/></div>
            <div className="facility-info"><strong>{localize(names[group.kind])}</strong></div>
            {mode !== 'sandbox-editor' && <span className="quantity">{remaining === 0 ? <Check size={14}/> : `×${remaining}`}</span>}
          </button>
        </div>;
      })}</div>
      {showFacilityTips && <div className="rule-dock" aria-live="polite">{shownKind ? <><strong>{localize(names[shownKind])}</strong><span><b>{t("要求")}</b>{localize(facilityTips[shownKind][0])}</span><span><b>{t("禁止")}</b>{localize(facilityTips[shownKind][1])}</span>{shownShape !== 'single' && <span><b>{t("提示")}</b>{t("再次点击卡片旋转")}</span>}</> : <p>{t("选择或悬停设施，查看要求与禁止事项。")}</p>}</div>}
      {hints.open && <AdventureHintPanel hints={hints} level={level}/>}
      </section>
      <section id="camp-operations" inert={trayFolded} className="operations camp-tools" aria-label={t("营地工具")}>{display.mode==='2d' && <h2>{t("营地工具")}</h2>}<div className="camp-tool-grid">
        <button data-sound="handled" className="camp-tool tool-undo" disabled={!history.past.length} data-tutorial="undo" aria-label={t("撤销")} title={t("撤销")} onClick={undo}><CampToolIcon kind="undo"/><span className="sr-only">{t("撤销")}</span></button>
        {mode === 'sandbox-editor' ? <>
          <button data-sound="handled" className="camp-tool tool-save sandbox-save" aria-label={checking ? t("取消") : t("保存")} title={checking ? t("取消") : t("保存")} onClick={() => runSandboxAction('save')}><CampToolIcon kind="save"/><span className="sr-only">{t("保存")}</span></button>
          <button data-sound="handled" className="camp-tool tool-export sandbox-export" aria-label={checking ? t("取消") : t("导出地图")} title={checking ? t("取消") : t("导出地图")} onClick={() => runSandboxAction('export')}><CampToolIcon kind="export"/><span className="sr-only">{t("导出地图")}</span></button>
        </> : <>
          {(mode === 'adventure' || replay || localMapId !== undefined) && <button className="camp-tool tool-blueprint blueprint-button" disabled={!blueprintUnlocked} aria-label={t("图纸")} title={blueprintUnlocked ? t("查看图纸") : mode === 'adventure' ? t("通关后解锁") : t("通关或放弃荒野求生挑战后解锁")} onClick={() => { setBlueprintOpen(true); }}><CampToolIcon kind="blueprint"/><span className="sr-only">{t("图纸")}</span></button>}
          <button data-sound="handled" className="camp-tool tool-restart" aria-label={t("重新游玩")} title={t("重新游玩")} onClick={restart}><CampToolIcon kind="restart"/><span className="sr-only">{t("重新游玩")}</span></button>
          {replay && <button data-sound="handled" className="camp-tool tool-export" disabled={checking} aria-label={t("导出")} title={t("导出地图")} onClick={sandbox.exportReplayMap}><CampToolIcon kind="export"/><span className="sr-only">{t("导出")}</span></button>}
          {mode === 'survival' ? <>
            <button data-sound="handled" className="camp-tool tool-save survival-collect" aria-label={t("保存")} title={t("保存")} onClick={collectSurvival}><CampToolIcon kind="save"/><span className="sr-only">{t("保存")}</span></button>
            <button data-sound="handled" className="camp-tool tool-abandon" aria-label={t("放弃")} title={t("放弃")} onClick={survivalController.openAbandon}><CampToolIcon kind="abandon"/><span className="sr-only">{t("放弃")}</span></button>
          </> : mode === 'sandbox-play' && !replay ? <button data-sound="handled" className="camp-tool tool-save sandbox-save" aria-label={checking ? t("取消") : t("保存")} title={checking ? t("取消") : t("保存")} onClick={() => runSandboxAction('save')}><CampToolIcon kind="save"/><span className="sr-only">{t("保存")}</span></button> : mode === 'adventure' && <button className="camp-tool tool-hint" aria-label={t("提示")} title={t("提示等级 {0} / 3", hints.stage)} aria-expanded={hints.open} data-hint-stage={hints.stage} onClick={hints.show}><CampToolIcon kind="hint"/><span className="hint-tool-level" aria-hidden="true">{[1, 2, 3].map(n => <i key={n} className={n <= hints.stage ? 'unlocked' : ''}/>)}</span><span className="sr-only">{t("提示")}</span></button>}
        </>}
      </div></section>
      </aside></div>
      <div key={display.mode} ref={guideRef} className={`guide-strip ${invalidCount || (mode !== 'adventure' && check && check.status !== 'unique') ? 'warning' : ''}`} role="status" aria-live="polite"><span className="guide-icon"><Megaphone size={18}/></span><div><p>{notice ? localize(notice) : guideTip}</p></div>{invalidCount > 0 && <span className="issue-count">{invalidCount}  {t("处待调整")}</span>}</div>
      {mode === 'survival' && survivalError && <div className="survival-error" role="alert">{localize(survivalError)}{result.won && !survivalReward && <button className="secondary" data-sound="handled" onClick={() => challenge && settleSurvival(challenge)}>{t("重试结算")}</button>}</div>}
    </main></PlanArtwork.Provider>}

    {!saved && <div className="save-error" role="alert">{t("进度暂未保存，原存档已保留。请检查存储空间后重试。")}<button className="text-button" data-sound="handled" onClick={adventure.retrySave}>{t("重试保存")}</button></div>}
    <dialog ref={dialogRef} className={`modal ${winOpen ? 'win-modal' : ''} ${blueprintOpen ? 'blueprint-modal' : manualOpen ? 'manual-modal' : ''} ${replaceChallenge !== null || abandonOpen || (mode === 'survival' && winOpen) ? 'survival-modal' : ''}`} onCancel={e => { e.preventDefault(); closeDialog(); }} onClick={e => { if (e.target === e.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDialog(); } }}>
      {!saved && <p className="save-error" role="alert">{t("进度暂未保存，原存档已保留。请检查存储空间后重试。")}</p>}
      <button data-sound="handled" ref={closeRef} className="modal-close icon-button" aria-label={t("关闭")} onClick={closeDialog}><X size={19}/></button>
      {hintAccess.pending ? <AdventureHintConfirmation pending={hintAccess.pending} onConfirm={hintAccess.confirm} onCancel={hintAccess.cancel}/> : replaceChallenge !== null ? <><h2>{t("开始新的挑战？")}</h2><p>{t("你有一个未完成的挑战。开始新挑战后将放弃旧进度，已有经验和收藏地图会保留。")}</p><div className="sandbox-modal-actions"><button className="secondary" data-sound="close" onClick={survivalController.cancelReplacement}>{t("保留旧挑战")}</button><button className="primary" data-sound="confirm" onClick={survivalController.confirmReplacement}>{t("开始新挑战")}</button></div></> : abandonOpen ? <><h2>{t("放弃当前挑战？")}</h2><p>{t("放弃后无法再挑战本关。已有经验和本地地图会保留，保存的地图可在本地查看图纸和编辑。")}</p>{survivalError && <p className="survival-error" role="alert">{localize(survivalError)}</p>}<div className="sandbox-modal-actions"><button className="secondary" data-sound="close" onClick={survivalController.closeAbandon}>{t("继续挑战")}</button><button className="primary" data-sound="handled" onClick={abandonSurvival}>{t("确定放弃")}</button></div></> : leaveOpen ? <><h2>{localize(localMapId !== undefined ? t("返回本地地图？") : t("返回沙盒模式？"))}</h2><p className="sandbox-check-result">{t("尚未保存的地图将丢失，确定返回吗？")}</p><div className="sandbox-modal-actions"><button className="secondary" data-sound="close" onClick={() => setLeaveOpen(false)}>{t("继续创造")}</button><button className="primary" data-sound="close" onClick={returnToMenu}>{t("确定返回")}<ArrowRight size={16}/></button></div></> : mapCode ? <div className="map-code"><h2>{t("把营地分享出去")}</h2><p role="status">{localize(notice || '地图代码已复制到剪贴板')}</p><textarea aria-label={t("导出的地图代码")} readOnly value={mapCode} spellCheck={false}/><div className="sandbox-modal-actions"><button className="primary" data-sound="handled" onClick={sandbox.copyMapCode}><ScrollText size={16}/>{t("再次复制")}</button><button className="secondary" data-sound="close" onClick={sandbox.closeMapCode}>{t("继续创造")}</button></div></div> : blueprintOpen && blueprintUnlocked ? <Blueprint level={level} placements={mode === 'sandbox-play' ? sandboxDraft!.placements : getSolution(levelId)!} name={mode === 'sandbox-play' ? sandboxName : undefined}/> : manualOpen ? <Manual/> : settingsOpen && aboutOpen ? <div className="game-about"><h2>{t("游戏说明")}</h2><dl><div><dt>{t("作者")}</dt><dd>lelexia</dd></div><div><dt>{t("制作日期")}</dt><dd>2026-10-07</dd></div><div><dt>{t("游戏版本")}</dt><dd>v{localize(version)}</dd></div><div><dt>{t("更新日期")}</dt><dd>2026-10-21</dd></div><div><dt>{t("项目地址")}</dt><dd><a href="https://github.com/lelexia0131/Wildgrid" target="_blank" rel="noreferrer">https://github.com/lelexia0131/Wildgrid</a></dd></div></dl><p>{t("露营主题逻辑益智游戏：在冒险模式挑战 60 个固定关卡，在荒野求生中选择 10 档难度的随机地图、积累经验和身份徽章，也可以在沙盒中创造、导入和分享地图，并通过本地地图保存、继续游玩。")}</p><p>{t("© 2026 lelexia。野格的原创插画、关卡、音乐编配与合成音效归作者所有。第三方素材与开源组件按各自许可使用。")}</p><p>{t("感谢 React、Vite、Electron、Capacitor 等开源项目，以及每一位游玩、反馈和支持野格的朋友。")}</p><button className="secondary" data-sound="close" onClick={() => setAboutOpen(false)}><ArrowLeft size={16}/>{t("返回设置")}</button></div> : settingsOpen ? <><h2>{t("设置")}</h2><div className="player-id-setting"><span>{t("玩家 ID")}</span><strong className={!playerId ? 'player-id-status' : undefined} role="status" aria-live="polite">{localize(playerIdLoading ? t("获取中…") : playerId || '暂未获取')}</strong></div><div className="volume-control"><label htmlFor="music-volume"><span>{t("背景音乐")}</span><output>{Math.round(save.settings.music * 100)}%</output></label><input id="music-volume" type="range" min="0" max="100" value={Math.round(save.settings.music * 100)} onChange={e => { const music = Number(e.currentTarget.value) / 100; updateSettings(s => ({ ...s, music })); }} onPointerUp={() => sound('select')} onKeyUp={event => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) sound('select'); }}/></div><div className="volume-control"><label htmlFor="effects-volume"><span>{t("交互音效")}</span><output>{Math.round(save.settings.effects * 100)}%</output></label><input id="effects-volume" type="range" min="0" max="100" value={Math.round(save.settings.effects * 100)} onChange={e => { const effects = Number(e.currentTarget.value) / 100; updateSettings(s => ({ ...s, effects })); }} onPointerUp={() => sound('select')} onKeyUp={event => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) sound('select'); }}/></div><button className={`mute-setting ${save.settings.muted ? 'is-muted' : ''}`} role="switch" aria-checked={save.settings.muted} onClick={() => updateSettings(s => ({ ...s, muted: !s.muted }))}><span>{save.settings.muted ? <VolumeX size={18}/> : <Volume2 size={18}/>}  {t("静音模式")}</span><i/></button><button className={`mute-setting ${save.settings.facilityTips ? 'is-muted' : ''}`} role="switch" aria-checked={save.settings.facilityTips} onClick={() => updateSettings(s => ({ ...s, facilityTips: !s.facilityTips }))}><span><MousePointer2 size={18}/>  {t("设施提示")}</span><i/></button><button className={`mute-setting ${save.settings.continuousPlacement ? 'is-muted' : ''}`} role="switch" aria-checked={save.settings.continuousPlacement} onClick={() => updateSettings(s => ({ ...s, continuousPlacement: !s.continuousPlacement }))}><span><Grid2X2 size={18}/>  {t("连续放置")}</span><i/></button><button className={`mute-setting ${save.settings.facilityNames ? 'is-muted' : ''}`} role="switch" aria-checked={save.settings.facilityNames} onClick={() => updateSettings(s => ({ ...s, facilityNames: !s.facilityNames }))}><span><Tags size={18}/>  {t("设施名称显示")}</span><i/></button><DisplaySettings inGame={screen==='game'}/><TutorialSettings tutorial={tutorial}/><button className="settings-about" onClick={() => { setAboutOpen(true); }}><span><BookOpen size={18}/>{t("游戏说明")}</span><ChevronRight size={16}/></button><p className="settings-note">v{localize(version)}</p></> : mode === 'survival' && survivalReward ? <div className={`win-content survival-win ${survivalReward.rank > survivalReward.beforeRank ? 'survival-upgrade' : ''}`}><SurvivalRewardPanel reward={survivalReward} difficulty={challenge?.difficulty} active={winOpen}/><button className="primary" data-sound="close" onClick={returnToMenu}>{t("返回难度选择")}<ArrowRight size={18}/></button><button className="secondary" data-sound="handled" onClick={collectSurvival}><Save size={18}/>{t("保存")}</button><button className="text-button" data-sound="handled" onClick={restart}><RotateCcw size={18}/>{t("重新游玩")}</button>{notice && <p role="status">{localize(notice)}</p>}{survivalError && <p className="survival-error" role="alert">{localize(survivalError)}</p>}</div> : <div className="win-content"><CompletionEmblem/><h2>{t("规划完成")}</h2><div className="win-level">{localize(mode === 'sandbox-play' ? sandboxName : t("第 {0} 关", levelId))}</div>{mode === 'adventure' && adventureAward && <AdventureBadgeAward tier={adventureAward.tier} first={adventureAward.first}/>}<button className="primary" data-sound={mode === 'adventure' && nextDay ? 'handled' : 'close'} onClick={() => mode === 'sandbox-play' ? returnToMenu() : nextDay ? start(levelId + 1) : (setWinOpen(false), setScreen('levels'))}>{localize(mode === 'sandbox-play' ? localMapId ? t("返回本地地图") : t("返回沙盒模式") : nextDay ? t("下一关") : t("回看旅程"))}<ArrowRight size={18}/></button><button className="text-button" data-sound="handled" onClick={restart}><RotateCcw size={15}/>  {t("重新游玩")}</button></div>}
    </dialog>
    {tutorial.active && !celebration && <TutorialOverlay {...tutorial.active} language={tutorial.state.language} onNext={tutorial.next} onBack={tutorial.back} onSkip={tutorial.skip} portal={winOpen ? dialogRef.current : null}/>}
  </div></LanguageContext.Provider>;
}
