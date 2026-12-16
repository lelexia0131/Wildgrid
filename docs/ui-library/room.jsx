import React, { createContext, useContext, useMemo, useState } from 'react';
import { examples } from './examples.mjs';
import './room.css';

const Library = createContext(null);
function Art({id, className='', state, alt=''}) {
  const asset=useContext(Library)[id];
  return <img className={'room-art '+className} src={'/'+(asset.states?.[state] || asset.path)} alt={alt} draggable="false"/>;
}
function Skin({id,as:Tag='div',className='',children,state,...attributes}) {
  const asset=useContext(Library)[id], url='url("/'+(asset.states?.[state] || asset.path)+'")';
  const borders=asset.slice?.map(v=>Math.max(1, Math.round(v*asset.display[0]/asset.width))+'px').join(' ');
  const style=asset.slice?{borderImage:url+' '+asset.slice.join(' ')+' fill / '+borders+' / 0 stretch'}:{backgroundImage:url};
  return <Tag className={'room-skin '+className} style={style} {...attributes}>{children}</Tag>;
}
function Meter({fraction,label}) {
  return <Skin id="xp-compass-track" className="room-meter" role="meter" aria-label={label}
    aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(fraction*100)}>
    <span className="meter-liquid" style={{clipPath:'inset(0 '+((1-fraction)*100)+'% 0 0)'}}><Art id="xp-amber-fill"/></span>
  </Skin>;
}
function Heading({data}) {
  return <header className="room-title"><small>{data.subtitle}</small><h2>{data.title}</h2></header>;
}
function Home({data}) {
  const [choice,select]=useState(0);
  return <div className="home-camp">
    <Heading data={data}/>
    <div className="home-choices">{data.rows.map(([id,label,value],i)=>
      <Skin key={id} as="button" id="trail-primary" className="home-choice" aria-pressed={choice===i}
        state={choice===i?'selected':'default'} onClick={()=>select(i)}><Art id={id}/><span><strong>{label}</strong><small>{value}</small></span></Skin>)}</div>
  </div>;
}
const facilities=['收集溪岸清水，供巡护队补给。','标明营地入口，引导队员返回。','在苗床内培育需要遮护的作物。','借林间风力加工收获的谷物。'];
function Build({data}) {
  const [choice,select]=useState(0), [id,name,kind]=data.rows[choice];
  return <div className="builder-room"><Heading data={data}/>
    <Skin id="ranger-window" className="builder-book">
      <div className="builder-model"><span className="room-eyebrow">{kind}</span><Art id={id}/><h3>{name}</h3><p>{facilities[choice]}</p></div>
      <div className="builder-grid">{data.rows.map(([key,title],i)=><button key={key} aria-pressed={choice===i} onClick={()=>select(i)}>
        <Skin id="pack-slot"><Art id={key}/></Skin><span>{title}</span></button>)}</div>
    </Skin></div>;
}
function Upgrade({data}) {
  const [upgraded,setUpgraded]=useState(false), [hero,...cost]=data.rows;
  return <div className="upgrade-room"><Heading data={data}/>
    <Skin id="journal-dialog" className="upgrade-note">
      <div className="upgrade-facility"><Art id={hero[0]}/><div><small>设施等级</small><h3>{hero[1]}</h3><strong>{upgraded?'III':hero[2]}</strong></div></div>
      <h4>所需材料</h4><div className="upgrade-cost">{cost.map(([id,name,value])=><div key={id}><Art id={id}/><span>{name}</span><b>{value}</b></div>)}</div>
      <Skin as="button" id="trail-primary" className="room-cta" state={upgraded?'selected':'default'}
        onClick={()=>setUpgraded(!upgraded)}>{upgraded?'恢复预览':'预览扩建'}</Skin>
    </Skin></div>;
}
function Resources({data}) {
  const [sort,setSort]=useState(false);
  const rows=sort?[...data.rows].sort((a,b)=>Number(a[2].replaceAll(',',''))-Number(b[2].replaceAll(',',''))):data.rows;
  return <div className="resources-room"><Heading data={data}/>
    <section className="stock-ledger"><div className="stock-heading"><h3>库存记录</h3>
      <Skin as="button" id="ledger-secondary" className="room-plain-btn" aria-pressed={sort} onClick={()=>setSort(!sort)}>{sort?'按数量排列':'按类别排列'}</Skin></div>
      {rows.map(([id,label,value])=><Skin id="supply-strip" key={id} className="stock-line"><Art id={id}/><span>{label}</span><b>{value}</b></Skin>)}
    </section></div>;
}
function Pack({data}) {
  const [choice,select]=useState(0),[id,name,count]=data.rows[choice], rare=[0,3,5];
  return <div className="pack-room"><Heading data={data}/>
    <div className="pack-sheet">
      <div className="pack-pocket">{Array.from({length:12},(_,i)=>{
        const row=data.rows[i];
        return row?<button key={row[0]} aria-label={row[1]+'，数量 '+row[2]} aria-pressed={choice===i} onClick={()=>select(i)}>
          <Skin id="pack-slot"><Art id={rare.includes(i)?'quality-rare':'quality-common'} className="slot-rim"/><Art id={row[0]} className="slot-prop"/><b>{row[2]}</b></Skin></button>
          :<Skin key={i} id="pack-slot" className="empty-slot" aria-hidden="true"/>;
      })}</div>
      <div className="pack-detail"><span>{rare.includes(choice)?'稀有':'普通'}</span><Art id={id}/><h3>{name}</h3><p>持有数量　{count}</p></div>
    </div></div>;
}
function Market({data}) {
  const [choice,select]=useState(null);
  return <div className="market-room"><Heading data={data}/>
    <div className="market-shelf">{data.rows.map(([id,name,price],i)=>
      <button key={id} onClick={()=>select(choice===i?null:i)} aria-pressed={choice===i}>
        <div className="market-prop"><Art id="stall-plinth" className="plinth"/><Art id={id} className="merchandise"/></div>
        <strong>{name}</strong><Skin id="price-ticket" className="market-price"><Art id="ranger-crown"/>{price}</Skin>
      </button>)}</div>
    {choice!==null && <p className="market-caption" role="status">{data.rows[choice][1]}　·　每份 {data.rows[choice][2]} 金币</p>}
    </div>;
}
function Quests({data}) {
  return <div className="quests-room"><Heading data={data}/><div className="quest-stack">{data.rows.map(([id,label,value],i)=>
    <Skin id="dispatch-card" className="quest-note" key={id}>
      <Art id={id}/><div><h3>{label}</h3><Meter fraction={[1,4/6,0][i]} label={label}/></div><b>{value}</b>
    </Skin>)}</div></div>;
}
function Honors({data}) {
  const [choice,select]=useState(0);
  return <div className="honors-room"><Heading data={data}/>
    <div className="honors-cabinet">{data.rows.map(([id,label],i)=><button aria-pressed={choice===i} onClick={()=>select(i)} key={id}>
      <span className="honor-emblem">{choice===i && <Art id="profile-braid" className="honor-braid"/>}<Art id={id} className="honor-medal"/></span>
      <Art id="stall-plinth" className="honor-stand"/><strong>{label}</strong></button>)}</div>
    <p className="honor-caption" aria-live="polite">{data.rows[choice][2]}</p></div>;
}
function Event({data}) {
  const [reward,beacon,scout]=[data.rows[2],data.rows[0],data.rows[1]];
  return <div className="event-room">
    <Heading data={data}/>
    <div className="event-journal"><div className="event-reward"><Skin id="signal-ribbon"><span>{reward[2]}</span></Skin><Art id={reward[0]}/><strong>{reward[1]}</strong></div>
    <div className="event-steps"><h3>观测里程碑</h3>{[beacon,scout].map(([id,label,progress],i)=><div key={id}>
      <Art id={id}/><div><strong>{label}</strong><Meter fraction={i?.5:.6} label={label}/></div><b>{progress}</b></div>)}</div></div>
  </div>;
}
function Reward({data}) {
  const [claimed,setClaimed]=useState(false), [hero,...loot]=data.rows;
  return <div className="reward-room"><Heading data={data}/>
    <div className="reward-chest"><Art id="reward-rays" className="reward-sun"/><Art id={hero[0]} className="reward-box"/>
      <strong>{hero[1]}　×{hero[2]}</strong></div>
    <div className="reward-drops">{loot.map(([id,label,q])=><span key={id}><Art id={id}/>{label} <b>×{q}</b></span>)}</div>
    <Skin as="button" id="trail-primary" className="room-cta" onClick={()=>setClaimed(!claimed)} state={claimed?'selected':'default'}>{claimed?'再次预览':'领取奖励'}</Skin>
  </div>;
}
function Profile({data}) {
  const [player,...stats]=data.rows;
  return <div className="profile-room"><Heading data={data}/>
    <div className="profile-record"><div className="profile-main"><div className="profile-photo">
      <Art id={player[0]}/><Art id="profile-braid" className="profile-frame"/></div>
      <div><small>松溪勘测队</small><h3>{player[1]}</h3><b>{player[2]}</b></div></div>
      <div className="profile-xp"><span>巡护经验</span><b>680 / 1,000</b><Meter fraction={.68} label="巡护经验"/></div>
      <div className="profile-stat">{stats.map(([id,label,value])=><div key={id}><Art id={id}/><span>{label}</span><b>{value}</b></div>)}</div>
    </div></div>;
}
function Settings({data}) {
  const [vol,setVol]=useState(+data.rows[0][2]), [lamp,setLamp]=useState(true),[quality,setQuality]=useState(data.rows[2][2]);
  const [music,light,detail]=data.rows;
  return <div className="settings-room"><Heading data={data}/>
    <Skin id="journal-dialog" className="settings-page"><h3>声音与显示</h3>
      <div className="setting-line"><Art id={music[0]}/><label htmlFor="room-sound">{music[1]}</label>
        <div className="setting-volume"><div className="setting-slider"><Art id="range-track" className="setting-track"/>
          <div className="slider-travel"><input id="room-sound" type="range" min="0" max="100" value={vol} onChange={e=>setVol(+e.target.value)}/></div>
          <span className="knob-travel" aria-hidden="true"><span style={{left:vol+'%'}}><Art id="range-knob"/></span></span>
        </div><output htmlFor="room-sound">{vol}%</output></div></div>
      <div className="setting-line"><Art id={light[0]}/><span>{light[1]}</span><button aria-label={light[1]} role="switch" aria-checked={lamp} onClick={()=>setLamp(!lamp)}><Art id="switch-lantern" state={lamp?'selected':'default'}/></button></div>
      <div className="setting-line"><Art id={detail[0]}/><label htmlFor="room-quality">{detail[1]}</label>
        <select id="room-quality" value={quality} onChange={e=>setQuality(e.target.value)}>{['简洁','标准','精细'].map(q=><option key={q}>{q}</option>)}</select></div>
    </Skin></div>;
}
const views={home:Home,build:Build,upgrade:Upgrade,resources:Resources,pack:Pack,market:Market,quests:Quests,honors:Honors,event:Event,reward:Reward,profile:Profile,settings:Settings};
export function ExampleRoom({assets}) {
  const [active,change]=useState(0), data=examples[active], View=views[data.id];
  const byId=useMemo(()=>Object.fromEntries(assets.map(asset=>[asset.id,asset])),[assets]);
  return <Library.Provider value={byId}><main className="example-room page-width">
    <div className="room-heading"><h1>组合样例</h1><label htmlFor="room-picker">界面预览　<select id="room-picker" value={active} onChange={e=>change(+e.target.value)}>{examples.map((e,i)=><option key={e.id} value={i}>{e.name}</option>)}</select></label></div>
    <div className="room-layout">
      <nav className="room-nav" aria-label="界面样例">{examples.map((e,i)=><button key={e.id} aria-current={active===i?'page':undefined} onClick={()=>change(i)}><Art id={e.rows[0][0]}/>{e.name}</button>)}</nav>
      <div className={'room-stage scene-'+data.id} data-example={data.id}>
        <Art id={data.scene} className="room-landscape"/>
        <View key={data.id} data={data}/>
      </div>
    </div>
  </main></Library.Provider>;
}
