import type { Level, Terrain } from '../../engine';
import type { ModelInstance } from './landscape';

export type MenuVistaView = 'home' | 'adventure' | 'sandbox' | 'sandbox-size' | 'sandbox-theme' | 'sandbox-import' | 'local-maps' | 'survival' | 'diary' | 'chapter';
type Prop = [model:string, x:number, z:number, scale?:number, angle?:number, lift?:number];
export type MenuShot = {
  id:number; map:string[]; focus:[number,number,number]; distance:number; yaw:number; pitch:number;
  sky:string; haze:string; sun:string; props:Prop[]; twilight?:boolean; cloudsea?:boolean;
};

const shots:Record<Exclude<MenuVistaView,'chapter'>,MenuShot>={
  home:{
    id:214,map:['.ff..r','w....f','w.....','......','......','......'],
    focus:[2.65,.79,2.95],distance:8.55,yaw:.34,pitch:.24,sky:'#7cb9da',haze:'#c1dce1',sun:'#ffdfac',
    props:[['cabin_el',2.6,2.25,1.40,.08],['tower_single',4.65,.74,1.36,-.25],['camp_domino',.87,4.25,1.08,-.27],
      ['fire_single',3.43,4.18,1.12],['picnic_domino',4.50,2.96,1.04,.32],['woodpile',1.25,1.87],['camp_pack',.95,4.95],
      ['willow',-1.60,2.65,1.55],['round_grove',6.65,4.7,1.7],['bluebells',4.23,4.88,1.15]],
  },
  adventure:{
    id:6,map:['ff...r','f....f','..w...','......','......','......'],
    focus:[3.57,1.00,3.34],distance:6.70,yaw:.25,pitch:.18,sky:'#78b6d7',haze:'#b4d6d8',sun:'#ffe4bc',
    props:[['env_supply_shed',3.85,2.96,1.38,-.14],['trailhead',1.94,3.52,1.04,.24],
      ['env_cargo_cart',4.91,4.42,1.02,-.78],['env_provision_stack',3.09,4.03,.95,.24],
      ['env_water_barrels',3.97,4.20,.89,-.33,-.009],['env_stepping_stones',3.33,5.18,.84,1.22,-.045],
      ['env_daisies',2.54,4.61,1.16,.27],['env_daisies',4.37,5.29,.85,-.68],
      ['env_toadstools',2.79,5.23,.86,-.33],['env_fern',2.41,5.18,.91,-.7],
      ['env_lantern_post',2.13,4.38,1.0,.53],['env_alder',.72,2.10,1.20,.25],
      ['env_iris',1.96,2.49,.68,.17],['env_fern',5.48,3.64,.90,.45],
      ['tower_single',5.91,.63,1.48,-.32],['cabin_el',.64,.76,1.08,.48],
      ['birch',5.86,2.13,1.50],['grove_1',-1.2,4.20,1.95],['meadow_1',2.46,3.4,1.15]],
  },
  sandbox:{
    id:17,map:['www.ff','ww....','w....f','......','......','......'],
    focus:[3.45,1.10,3.40],distance:6.48,yaw:.42,pitch:.23,sky:'#83c3d7',haze:'#c5e0dc',sun:'#ffe1ab',
    props:[['flysheet',3.69,2.69,1.30,-.26],['survey_table',3.55,3.62,1.30,-.16],['transit',2.12,3.56,1.04,-.65],
      ['camp_pack',4.47,4.13,1.22,.42],['map_case',2.97,4.14,1.05,.49],['canoe',1.22,.58,1.02,-.17],
      ['birch',5.73,1.35,1.65],['willow',-.61,1.13,1.7],['bluebells',4.62,3.58,1.22]],
  },
  'sandbox-size':{
    id:28,map:['r..ff.','..r...','f.....','......','......','......'],
    focus:[3.16,.80,3.94],distance:4.25,yaw:-.49,pitch:.18,sky:'#a3c7d5',haze:'#ded4a8',sun:'#ffe3a2',
    props:[['transit',3.2,4.02,1.43,.44],['survey_staff',1.76,2.30,1.12,-.52],['survey_staff',4.57,1.64,1.12,.25],
      ['camp_pack',3.94,4.13,1.3,.37],['map_case',2.49,3.99,1,.28],['rock_4',5,.77,1.6],
      ['camp_single',.95,.97,1.2,.57],['fern',3.94,4.44],['cairn',4.95,2.86,1.48]],
  },
  'sandbox-theme':{
    id:56,map:[],focus:[3.4,1.50,3.28],distance:5.83,yaw:.14,pitch:.19,sky:'#779fc8',haze:'#c5dce2',sun:'#ffe1b0',cloudsea:true,
    props:[['airship_domino',3.57,3.63,1.61,-.30,3.05],['balloon_single',.26,-.95,1.84,-.12,3.57],
      ['kite_long',6.79,-1.28,1.23,.27,3.27],['cloud_0',5.9,2.63,2.3,1.25,1.76],['cloud_1',.28,2,2.4,.1,1.14]],
  },
  'sandbox-import':{
    id:32,map:['.ffff.','r.....','....ww','..wwww','..wwww','..wwww'],
    focus:[3.64,.33,3.87],distance:5.6,yaw:.37,pitch:.39,sky:'#81b8c9',haze:'#c4decf',sun:'#ffe5c2',
    props:[['canoe',3.84,4.32,1.29,-.20],['trail_bench',2.10,2.65,1.22,.41],['map_case',1.52,2.31,1.04,.54],
      ['willow',.87,1.42,1.66,.26],['reeds',2.51,3.39,1.18,-.62],['bluebells',2.13,2.93,1.16],['waymark',1.31,3.31,1.38]],
  },
  'local-maps':{
    id:20,map:['fffr..','......','f.....','......','......','......'],
    focus:[3.18,.87,3.65],distance:3.28,yaw:-.55,pitch:.47,sky:'#a0babc',haze:'#d5c5a0',sun:'#ffc994',
    props:[['survey_table',3.19,3.76,1.31,-.24],['map_case',2.00,3.76,1.23,.64],['camp_el',4.56,1.38,1.16,-.18],
      ['camp_pack',3.68,3.28,1.07],['trail_bench',1.26,1.08,1.21,-.40],['birch',4.9,2.81,1.29],['bluebells',3.62,4.45,1.10]],
  },
  survival:{
    id:37,map:['rr.fff','.rr.ff','.....f','......','......','......'],
    focus:[3.15,.66,3.75],distance:5.12,yaw:-.45,pitch:.21,sky:'#7586b5',haze:'#d6a891',sun:'#ffaf76',twilight:true,
    props:[['camp_long',3.11,2.80,1.24,-.62],['fire_single',3.74,4.08,1.68],['fallen_log',2.53,4.55,1.68,1.27],
      ['woodpile',4.42,3.70,1.38,.38],['camp_pack',2.63,3.72,1.31],['grove_1',.04,1.35,2.52],
      ['grove_0',5.35,.64,2.34],['grove_1',6.27,3.23,2.12],['fern',4.61,4.54,1.43]],
  },
  diary:{
    id:25,map:['..ff..','w....f','w.....','......','......','......'],
    focus:[3.21,.88,2.97],distance:5.28,yaw:.74,pitch:.24,sky:'#a7c9c4',haze:'#e2d5a8',sun:'#ffd29c',
    props:[['apple_tree',2.87,2.81,1.79],['apple_crate',3.12,3.59,1.53,-.37],['trail_bench',4.13,3.43,1.51,-.61],
      ['pear_tree',5.12,1.00,1.59,.31],['round_grove',-1.7,.1,1.67],['picnic_domino',1.36,1.22,1.1,.37],
      ['fern',2.39,3.58,1.53],['bluebells',3.62,3.84,1.19]],
  },
};

// The four diary spreads travel from the creek to the orchard, granite pass and cloud sea.
export function menuShot(view:MenuVistaView,chapter=0):MenuShot {
  if(view!=='chapter')return shots[view];
  const routes=['sandbox-import','diary','sandbox-size','sandbox-theme'] as const;
  const base=shots[routes[chapter]??routes[0]];
  return {...base,distance:base.distance*1.40,yaw:base.yaw+.43,pitch:base.pitch+.07};
}

export function shotLevel(shot:MenuShot):Level{
  const terrain:Terrain[]=[];
  shot.map.forEach((row,r)=>[...row].forEach((tile,c)=>{
    if(tile!=='.')terrain.push({r,c,kind:tile==='w'?'water':tile==='r'?'rock':'forest'});
  }));
  return {id:shot.id,size:6,name:'',chapter:'',tip:'',terrain,pieces:[],rows:[],cols:[]};
}

export function shotProps(shot:MenuShot,ground:(x:number,z:number)=>number,water:(x:number,z:number)=>number):ModelInstance[] {
  return shot.props.map(([model,x,z,scale=1,angle=0,lift=0])=>({
    model,x,z,scale,angle,y:(model==='canoe'?water(x,z)-.037:ground(x,z))+lift,
  }));
}
