import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDownToLine, ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, Copy, Grid2X2, Image as ImageIcon, Search, SlidersHorizontal, X } from 'lucide-react';
import catalog from '../../src/assets/ui-library/catalog.json';
import existing from './existing.json';
import { ExampleRoom } from './room.jsx';
import './gallery.css';

const { assets, categories, counts, overview } = catalog;
const names = { catalog:'资产目录', rooms:'组合样例', compare:'改绘对照', legacy:'原有资产' };
const stateNames = { default:'默认', hover:'悬停', pressed:'按下', selected:'选中', disabled:'禁用', active:'激活' };
const pageSize = 36;
const modes = [['checker','棋盘格'],['paper','浅色'],['forest','深色']];
const originals = assets.filter(a => !a.variantOf);
const archive = existing.map(a => ({ ...a, id:a.path, legacy:true }));
const artForCategory = Object.fromEntries(Object.keys(categories).map(c => [c, originals.find(a => a.category === c)]));
const frontShelf = ['sky-journal','firefly-vial','glasshouse','summit-medal','botanical-press','cloud-route-dial',
  'wheat-sheaf','field-glasses','trail-primary','cedar-cache','silver-ferry-token','ridge-gondola'];
const featured = new Set(frontShelf);
const browseOrder = [...frontShelf.map(id=>assets.find(a=>a.id===id)).filter(Boolean), ...assets.filter(a=>!featured.has(a.id))];
const areaNames = { '3d':'三维材质','3d/icons':'设施模型图','3d/trail-icons':'营地器具','3d/scenes':'营地镜头','3d/vistas':'菜单风景',achievements:'成就',backgrounds:'背景',branding:'品牌标题',decorations:'装饰',icons:'图标',illustrations:'插画',objects:'棋盘图形',panels:'面板',progress:'进度', 'survival-badges':'阶位母版','survival-ranks':'求生阶位' };
const tabs = Object.keys(names);
function initialTab() {
  const value = location.hash.slice(1).split('/')[0];
  return tabs.includes(value) ? value : 'catalog';
}

function Sprite({ asset, size = 78 }) {
  if (!asset?.sprite) return <img className="thumb" loading="lazy" alt="" src={'/'+asset.path} style={{width:size, height:size}}/>;
  const s = asset.sprite, a = catalog.atlases[s.sheet], ratio = size / s.width;
  return <span aria-hidden="true" className="sprite" style={{width:size,height:size,backgroundImage:`url("/${s.sheet}")`,
    backgroundSize:`${a.width*ratio}px ${a.height*ratio}px`,backgroundPosition:`${-s.x*ratio}px ${-s.y*ratio}px`}}/>;
}
function Skin({ asset, path, width }) {
  const edges = asset.slice.map(x => Math.max(1, Math.round(x * asset.display[0] / asset.width)) + 'px').join(' ');
  return <div className="slice-preview" style={{ width, height:Math.max(48,asset.display[1]), borderImage:`url("/${path}") ${asset.slice.join(' ')} fill / ${edges} / 0 stretch` }}/>;
}
function Inspector({ asset:a, onClose }) {
  const ref = useRef(null);
  const [state, setState] = useState('default'), [bg,setBg] = useState('checker'), [zoom,setZoom] = useState('fit');
  const [pointer,setPointer] = useState(null), [width,setWidth] = useState(Math.max(a.display?.[0] ?? 240, 150)), [copied,setCopied] = useState(false);
  useEffect(()=>{ const d=ref.current; d.showModal(); return ()=>d.close(); },[]);
  const states = { default:a.path, ...a.states };
  const path = (state==='default' && states[pointer]) || states[state] || a.path;
  const display = a.display;
  const changeZoom = value => {setZoom(value);setPointer(null);};
  const detail = [
    ['用途',a.use],['分类',a.legacy?areaNames[a.category]:categories[a.category]],['母版尺寸',`${a.width} × ${a.height} px`],
    ['示例显示',display && `${display[0]} × ${display[1]} CSS px`],['材质',a.material],['主题',a.theme],['品质',a.quality],
    ['九宫格边距',a.slice && a.slice.join(' / ')+' px（上右下左）'],['使用情况',a.usage],
    ['样例引用',a.examples?.join(' · ')],['衍生自',a.variantOf],['引用位置',a.references?.join(' · ')],['源文件',a.source],
  ];
  return <dialog ref={ref} className="inspector" onCancel={onClose} aria-labelledby="asset-title" onClick={e=>{if(e.target===ref.current)onClose();}}>
    <header><div><small>{a.legacy?'原有资产':categories[a.category]}</small><h2 id="asset-title">{a.name}</h2></div><button className="iconbtn" onClick={onClose} aria-label="关闭详情"><X size={20}/></button></header>
    <div className="inspect-body">
      <section className="inspect-visual">
        <div className="inspect-tools"><div className="swatches" aria-label="预览背景">{modes.map(([id,name])=><button key={id} className={'swatch '+id} aria-label={name+'背景'} title={name} aria-pressed={bg===id} onClick={()=>setBg(id)}/>)}</div>
          <select aria-label="预览尺寸" value={zoom} onChange={e=>changeZoom(e.target.value)}><option value="fit">适应窗口</option><option value="master">原始像素 1:1</option>{display && <option value="display">游戏显示尺寸</option>}{a.slice && <option value="stretch">九宫格拉伸</option>}</select></div>
        <div className={'inspect-stage '+bg} data-zoom={zoom}>
          <div className="inspect-canvas" onPointerEnter={()=>setPointer('hover')} onPointerLeave={()=>setPointer(null)}
            onPointerDown={()=>setPointer('pressed')} onPointerUp={()=>setPointer('hover')}>
            {zoom==='stretch'?<Skin asset={a} path={path} width={width}/>:<img src={'/'+path} alt={a.name}
              style={zoom==='master'?{width:a.width,height:a.height}:zoom==='display'?{width:display[0],height:display[1]}:undefined}/>}
          </div>
        </div>
        {zoom==='stretch' && <label className="range">宽度 <input type="range" min="120" max={Math.max(640,a.display[0]*2)} value={width} onChange={e=>setWidth(+e.target.value)}/><output>{width} px</output></label>}
        {Object.keys(states).length>1 && <div className="state-list" aria-label="组件状态">{Object.keys(states).map(id=><button key={id} aria-pressed={state===id} onClick={()=>{setPointer(null);setState(id);}}>{stateNames[id]??id}</button>)}</div>}
        {a.originalPath && <div className="comparison">{[[a.originalPath,'原版'],[a.path,'改绘版']].map(([src,label])=><figure key={label} className={bg}><img src={'/'+src} alt={label}/><figcaption>{label}</figcaption></figure>)}</div>}
      </section>
      <section className="spec"><dl>{detail.filter(([,v])=>v).map(([k,v])=><React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl>
        <p className="filepath">{path}</p><div className="file-actions"><button onClick={async()=>{try{await navigator.clipboard.writeText(path);setCopied(true);}catch{setCopied(false);}}}>{copied?<Check/>:<Copy/>}{copied?'已复制':'复制路径'}</button>
        <a href={'/'+path} download><ArrowDownToLine/>下载图像</a></div></section>
    </div>
  </dialog>;
}
function Tile({a,onClick,compare}) {
  return <button className={'tile'+(compare?' before-after':'')} onClick={onClick}>
    <div className="tile-art">{compare?<><img alt="原版" src={'/'+a.originalPath}/><ArrowRight size={16}/><Sprite asset={a} size={72}/></>:<Sprite asset={a} size={88}/>}</div>
    <div className="tile-copy"><strong>{a.name}</strong><small>{a.legacy?a.usage:a.id}</small></div>
  </button>;
}
function Collection({tab,onPick}) {
  const legacy=tab==='legacy', compare=tab==='compare';
  const pool=legacy?archive:compare?assets.filter(a=>a.originalPath):browseOrder;
  const [category,setCategory]=useState(''), [query,setQuery]=useState(''), [variant,setVariant]=useState('all'), [theme,setTheme]=useState(''), [material,setMaterial]=useState('');
  const [page,setPage]=useState(0), [bg,setBg]=useState('paper'), [quality,setQuality]=useState('');
  const groups=legacy?areaNames:categories;
  const included=pool.filter(a=>(!category||a.category===category) && (!theme||a.theme===theme) && (!material||a.material===material)
    && (!quality||a.quality===quality) && (variant==='all'||(variant==='original'?!a.variantOf:!!a.variantOf))
    && [a.name,a.id,a.use,a.path,a.theme,a.material].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const totalPages=Math.max(1,Math.ceil(included.length/pageSize)), current=Math.min(page,totalPages-1);
  const reset=fn=>e=>{fn(e.target.value);setPage(0);};
  const categoryRows = Object.entries(groups).filter(([id])=>pool.some(a=>a.category===id));
  const links = !legacy && (category?overview[category]:null);
  return <main className="shelves page-width">
    <aside className="sidebar"><h2><BookOpen size={16}/> 馆藏分类</h2><div className="category-list">
      {[[ '', '全部资产' ],...categoryRows].map(([id,label])=><button key={id} aria-pressed={category===id} onClick={()=>{setCategory(id);setPage(0);}}>
        {id && !legacy?<Sprite asset={artForCategory[id]} size={25}/>:<Grid2X2 size={16}/>}<span>{label}</span><small>{id?pool.filter(a=>a.category===id).length:pool.length}</small></button>)}</div>
      {!legacy && <a className="guide-link" href="./README.md"><BookOpen size={16}/> 使用与设计规范 <ArrowRight size={14}/></a>}
    </aside>
    <section className="results"><div className="result-heading"><h2>{category?groups[category]:names[tab]}</h2>
      <label className="search"><Search size={18}/><input type="search" placeholder="搜索名称、用途或资产 ID" aria-label="搜索资产" value={query} onChange={reset(setQuery)}/></label></div>
      <div className="filters">{!legacy && <><SlidersHorizontal size={15}/><select aria-label="主题" value={theme} onChange={reset(setTheme)}><option value="">全部主题</option>{[...new Set(pool.map(a=>a.theme))].map(x=><option key={x}>{x}</option>)}</select>
        <select aria-label="材质" value={material} onChange={reset(setMaterial)}><option value="">全部材质</option>{[...new Set(pool.map(a=>a.material))].map(x=><option key={x}>{x}</option>)}</select>
        <select aria-label="版本" value={variant} onChange={reset(setVariant)}><option value="all">全部版本</option><option value="original">独立设计</option><option value="variant">衍生版本</option></select>
        {!compare && <select aria-label="品质" value={quality} onChange={reset(setQuality)}><option value="">全部品质</option>{[...new Set(pool.map(a=>a.quality).filter(Boolean))].map(q=><option key={q}>{q}</option>)}</select>}</>}
        <div className="swatches">{modes.map(([id,n])=><button className={'swatch '+id} title={n+'背景'} aria-label={'卡片'+n+'背景'} aria-pressed={bg===id} key={id} onClick={()=>setBg(id)}/>)}</div></div>
      <div className="result-summary"><span>{included.length} 项{included.length>pageSize?` · 第 ${current+1} / ${totalPages} 页`:''}</span>{links ? <span className="sheet-links">{links.map((f,i)=><a href={'/'+f} target="_blank" rel="noreferrer" key={f}><ImageIcon size={15}/>高清总览{links.length>1?' '+(i+1):''}</a>)}</span> : tab==='catalog' && <a className="sheet-links" href="./previews/collection.webp" target="_blank" rel="noreferrer"><ImageIcon size={15}/> 全库总览</a>}</div>
      {category==='controls' && !legacy && <details className="state-sheets"><summary>交互状态总览图</summary><div className="sheet-links">{catalog.stateOverview?.map((f,i)=><a href={'/'+f} key={f} target="_blank" rel="noreferrer">图板 {i+1}</a>)}</div></details>}
      <div className={'tiles '+bg}>{included.slice(current*pageSize,(current+1)*pageSize).map(a=><Tile key={a.id} a={a} compare={compare} onClick={()=>onPick(a)}/>)}</div>
      {!included.length && <p className="empty">没有符合条件的资产。<button onClick={()=>{setQuery('');setTheme('');setMaterial('');setQuality('');setVariant('all');setCategory('');setPage(0);}}>清除筛选</button></p>}
      {totalPages>1 && <nav className="paging" aria-label="资产翻页"><button disabled={!current} onClick={()=>setPage(current-1)}><ChevronLeft size={17}/>上一页</button><span>{current+1} / {totalPages}</span><button disabled={current===totalPages-1} onClick={()=>setPage(current+1)}>下一页<ChevronRight size={17}/></button></nav>}
    </section></main>;
}
function App() {
  const [tab,setTab]=useState(initialTab), [chosen,setChosen]=useState(null);
  useEffect(()=>{const sync=()=>{setChosen(null);setTab(initialTab());};window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync);},[]);
  return <><header className="masthead"><div className="page-width mast-inner"><a className="brand" href="#catalog"><img src="/src/assets/3d/trail-icons/trail_compass.webp" alt=""/>野格<span>美术工作台</span></a>
    <nav aria-label="工作台">{tabs.map(t=><a key={t} className={t===tab?'current':''} aria-current={t===tab?'page':undefined} href={'#'+t}>{names[t]}</a>)}<a href="/docs/3d/environment/">场景模型</a></nav></div></header>
    {tab==='catalog' && <section className="hero"><div className="page-width hero-in"><div className="hero-titles"><h1>野格 UI 资产库</h1><p>营地器物、交互组件与界面样例</p></div>
      <div className="hero-stats">{[[counts.originals,'独立设计'],[Object.keys(categories).length,'资产分类'],[counts.states,'交互状态图']].map(([n,l])=><div key={l}><strong>{n}</strong><span>{l}</span></div>)}</div></div></section>}
    {tab==='rooms'?<ExampleRoom assets={assets}/>:<Collection key={tab} tab={tab} onPick={setChosen}/>}
    {chosen && <Inspector key={chosen.id} asset={chosen} onClose={()=>setChosen(null)}/>}
  </>;
}
createRoot(document.getElementById('root')).render(<App/>);
