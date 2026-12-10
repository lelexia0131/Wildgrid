import { Group } from 'three';
import { ball, bark, beam, block, brass, cord, faces, honey, ring, tau, wood } from './geometry.mjs';

const enamel = '#245e59', ivory = '#f6e6b6', leather = '#a35a38', red = '#c45237';

export function trailCompass(g) {
  ring(g, [0, .085, -.40], .106, .024, brass);
  for (const [y, h, r, color] of [[0,.075,.35,leather],[.075,.052,.365,brass],[.127,.018,.315,enamel]]) {
    beam(g, [0,y,0], [0,y+h,0], r, color, r, 40);
  }
  ring(g, [0,.148,0], .33, .024, '#e6b55c');
  for (let i=0;i<24;i++) {
    const a=i*tau/24, length=i%6===0?.069:.03;
    block(g,[.268*Math.sin(a),.154,.268*Math.cos(a)],[.012,.008,length],ivory,0,[0,a,0]);
  }
  for (const [angle, color, shade] of [[-.40,red,'#f98d54'],[Math.PI-.40,ivory,'#d3bc89']]) {
    const needle=new Group(); g.add(needle); needle.rotation.y=angle;
    const tip=[0,.164,-.245], centre=[0,.207,.033];
    faces(needle,[tip,[-.065,.16,.021],centre],[0,1,2],color);
    faces(needle,[tip,centre,[.065,.16,.021]],[0,1,2],shade);
  }
  ball(g,[0,.205,0],[.031,.021,.031],brass);
}

export function foldedMap(g) {
  const folds=[.015,.085,.026,.099], edges=[-.42,-.14,.14,.42];
  for(let i=0;i<3;i++) {
    const left=edges[i],right=edges[i+1],base=folds[i],slope=(folds[i+1]-base)/(right-left);
    const paper=(x,z,lift=0)=>[x,base+(x-left)*slope+lift,z];
    faces(g,[paper(left,-.285),paper(left,.285),paper(right,.285),paper(right,-.285)],[0,1,2,0,2,3],i===1?'#e2c995':ivory);
    // Continue the river and the trail across the creases in the paper.
    const line=(fn,width,color)=>{
      const vertices=[],indices=[];
      for(let j=0;j<=10;j++){
        const x=left+(right-left)*j/10, z=fn(x);
        vertices.push(paper(x,z-width,.003),paper(x,z+width,.003));
        if(j)indices.push(j*2-2,j*2-1,j*2,j*2,j*2-1,j*2+1);
      }
      faces(g,vertices,indices,color);
    };
    line(x=>.115*Math.sin(x*9+.5),.024,'#58a49e');
    line(x=>-.035+.135*Math.sin(x*6-1.35),.008,red);
    for(const [x,z] of [[left+.064,-.17],[left+.125,-.133],[left+.208,.177]]) {
      faces(g,[paper(x-.042,z+.025,.005),paper(x,z-.060,.005),paper(x+.045,z+.024,.005)],[0,2,1],'#658365');
    }
  }
  const x=.32, z=-.035+.135*Math.sin(x*6-1.35);
  ring(g,[x,.083,z],.030,.008,red);
}

export function mapCase(g) {
  beam(g,[-.41,.12,0],[.42,.12,0],.108,ivory,.11,20);
  for(const x of [-.415,.421]) {
    for(const r of [.085,.061,.035])ring(g,[x,.12,0],r,.006,'#ad8558',[0,Math.PI/2,0]);
  }
  beam(g,[-.24,.12,0],[.23,.12,0],.127,enamel,.126,20);
  for(const x of [-.19,.18]) {
    beam(g,[x-.025,.12,0],[x+.025,.12,0],.139,leather,.139,16);
    block(g,[x,.216,.091],[.061,.053,.025],brass,.006,[-.50,0,0]);
  }
  cord(g,[[-.19,.194,-.084],[-.10,.316,-.10],[.12,.31,-.10],[.18,.19,-.084]],.017,leather);
}

export function fieldDividers(g) {
  for(const side of [-1,1]) {
    const at=t=>[side*.23*t,.04+.023*(1-t),-.25+.57*t];
    beam(g,at(0),at(.75),.031,brass,.026,8);
    beam(g,at(.75),at(1),.026,'#344b49',.002,8);
  }
  beam(g,[0,.04,-.25],[0,.096,-.25],.057,enamel,.057,16);
  ball(g,[0,.100,-.25],[.024,.009,.024],brass);
  const from=[-.30,.032,.19],end=[.28,.032,-.22];
  beam(g,from,end,.028,red,.028,6);
  beam(g,end,[.345,.032,-.266],.028,honey,.004,6);
}

export function surveyTable(g) {
  for(const side of [-1,1]) {
    const x=side*.47;
    beam(g,[x*1.12,.03,-.32],[x,.79,.28],.049,wood,.043,6);
    beam(g,[x*1.12,.03,.32],[x,.79,-.28],.049,wood,.043,6);
    ball(g,[x*1.06,.41,.003],[.059,.045,.045],brass);
  }
  beam(g,[-.50,.35,0],[.50,.35,0],.037,wood);
  block(g,[0,.78,0],[1.40,.09,.85],enamel,.021);
  block(g,[0,.829,0],[1.36,.025,.815],honey,.013);
  const chart=new Group(); g.add(chart); chart.position.set(-.12,.837,0); chart.rotation.y=-.13; foldedMap(chart);
  block(g,[.485,.864,.024],[.068,.031,.58],ivory,.005,[0,-.16,0]);
  for(let j=0;j<7;j++) block(g,[.474+j*.010,.883,-.20+j*.06],[.031,.004,.010],leather,0);
  beam(g,[.34,.868,-.22],[.405,.868,.26],.017,red,.017,6);
  block(g,[-.35,.60,.413],[.355,.28,.092],leather,.031);
  block(g,[-.35,.678,.46],[.36,.12,.028],'#c7874f',.015);
  for(const x of [-.46,-.25]){
    block(g,[x,.71,.444],[.030,.24,.036],bark,.004);
    block(g,[x,.617,.48],[.043,.031,.011],brass,.002);
  }
}
