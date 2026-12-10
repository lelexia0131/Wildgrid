import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { art } from '../../assets/art';
import { useDisplay } from '../board3d/display';
import type { MenuVistaView } from '../board3d/menuShots';
import type { createVista, VistaOptions } from '../board3d/menuVistaScene';

export type { MenuVistaView };
const posters=import.meta.glob<string>('../../assets/3d/vistas/*.webp',{eager:true,query:'?url',import:'default'});
const fill:CSSProperties={position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'};
export function MenuVistaPoster({shot}:{shot:string}){
  const base='../../assets/3d/vistas/'+shot;
  return <picture>
    <source media="(orientation: portrait)" srcSet={posters[base+'-portrait.webp']}/>
    <img className="menu-vista-poster" src={posters[base+'.webp']??art.modelScene('home')} alt="" draggable={false} style={{...fill,objectFit:'cover'}}/>
  </picture>;
}
export function MenuVista({view,chapter,children}:VistaOptions & {children?:ReactNode}){
  const stage=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null);
  const current=useRef({view,chapter});
  current.current={view,chapter};
  const api=useRef<ReturnType<typeof createVista>|undefined>(undefined);
  const {quality}=useDisplay();
  const [frame,setFrame]=useState({view:'' as string,running:false});
  const key=view==='chapter'?view+'-'+(chapter??0):view;
  const ready=frame.view===key;
  useEffect(()=>{
    const container=stage.current,element=canvas.current;
    if(!container||!element)return;
    let cancelled=false;
    let context:WebGL2RenderingContext|null=null;
    function release(){
      if(api.current){api.current.dispose();api.current=undefined;}
      else if(context&&!context.isContextLost())context.getExtension('WEBGL_lose_context')?.loseContext();
      context=null;
    }
    function fail(){
      if(cancelled)return;
      release();setFrame({view:'',running:false});
    }
    async function start(){
      const {createVista,loadVistaLibrary,vistaContext}=await import('../board3d/menuVistaScene');
      if(cancelled)return;
      context=vistaContext(element!,quality);
      if(!context)return;
      const library=await loadVistaLibrary();
      if(cancelled)return;
      api.current=createVista(container!,element!,library,quality,(view,running)=>setFrame({view,running}),fail,context);
      api.current.show(current.current);
    }
    setFrame({view:'',running:false});
    void start().catch(fail);
    return ()=>{cancelled=true;release();};
  },[quality]);
  useEffect(()=>{
    if(!api.current)return;
    try{api.current.show(current.current);}
    catch{api.current.dispose();api.current=undefined;setFrame({view:'',running:false});}
  },[view,chapter]);
  return <div ref={stage} className="menu-vista" data-view={view} data-shot={key} data-ready={ready} data-motion={ready&&frame.running?'running':'paused'} aria-hidden="true">
    {!ready&&(children??<MenuVistaPoster shot={key}/>)}
    <canvas key={quality} ref={canvas} style={{...fill,visibility:ready?'visible':'hidden'}}/>
  </div>;
}
