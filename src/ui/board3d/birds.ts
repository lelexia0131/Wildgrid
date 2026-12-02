import { DynamicDrawUsage, Group, InstancedMesh, Matrix4, Object3D } from 'three';
import { smooth } from './countryside';
import { noise } from './landscape';
import type { landscape } from './landscape';
import type { ArtLibrary } from './models';

const species=['swallow','magpie','goose','heron'] as const;
type Species=typeof species[number];
const gait={
  swallow:{span:1.13,beat:14.8,sway:.39,altitude:2.85},
  magpie:{span:1.04,beat:10.1,sway:.26,altitude:2.95},
  goose:{span:1.28,beat:6.8,sway:.12,altitude:4.25},
  heron:{span:1.34,beat:4.8,sway:.17,altitude:3.30},
};
type Flyer={kind:Species;slot:number;angle:number;along:number;across:number;phase:number;scale:number;lag:number;heights:Float32Array};

export function passingBirds(land:ReturnType<typeof landscape>,assets:ArtLibrary,seed:number,obstacleTop=land.height){
  const group=new Group(),pose=new Object3D(),hinge=new Matrix4(),sweep=new Matrix4(),wingPose=new Matrix4();
  const batches=new Map<Species,InstancedMesh[]>();
  const span=land.size+25,steps=Math.ceil(span/.45);
  let pass=0,prepared=-1,flyers:Flyer[]=[];
  const rand=(event:number,salt:number)=>noise(seed,event,land.size,salt);
  const interval=(event:number)=>30+90*rand(event,3);
  const duration=(event:number)=>9+4*rand(event,4);
  let start=interval(0);
  group.visible=false;

  function groundTrack(b:Flyer,t:number){
    const sway=gait[b.kind].sway;
    const bend=.95*Math.sin(Math.PI*t)-land.size*.55-1.35+b.across+
      sway*(Math.sin(t*7+b.phase)+.48*Math.sin(t*12-b.phase));
    const along=(t-.5)*span+b.along+sway*Math.sin(4.2*t+b.phase),c=Math.cos(b.angle),s=Math.sin(b.angle);
    const turn=(.95*Math.PI*Math.cos(Math.PI*t)+sway*(7*Math.cos(t*7+b.phase)+5.76*Math.cos(t*12-b.phase)))/
      (span+4.2*sway*Math.cos(4.2*t+b.phase));
    return {x:land.size/2+along*c-bend*s,z:land.size/2+along*s+bend*c,yaw:Math.PI/2-b.angle-Math.atan(turn)};
  }
  function prepare(){
    for(const meshes of batches.values())for(const mesh of meshes){mesh.count=0;mesh.visible=false;}
    const preferred:Species=land.sky?'goose':land.country.form==='cove'?'heron':land.country.form==='grove'?'magpie':'swallow';
    const first=rand(pass,6)<.40?preferred:species[Math.floor(rand(pass,7)*species.length)];
    const count=[1,1,2,2,3,3,4,5,6][Math.floor(rand(pass,8)*9)];
    const mixed=count>1 && rand(pass,9)<.39;
    const others=species.filter(kind=>kind!==first);
    const second=others[Math.floor(rand(pass,10)*others.length)];
    const firstCount=mixed?Math.min(count-1,first==='heron'?1:Math.ceil(count*.57)):first==='heron'?Math.min(2,count):count;
    const parties:{kind:Species;count:number}[]=[{kind:first,count:firstCount}];
    if(mixed)parties.push({kind:second,count:Math.min(second==='heron'?2:6,count-firstCount)});
    flyers=[];
    for(const [party,{kind,count:n}] of parties.entries()){
      let meshes=batches.get(kind);
      if(!meshes){
        meshes=['body','left','right'].map(part=>{
          const source=assets.models.get(kind+'_'+part)!;
          const mesh=new InstancedMesh(source.geometry,source.material,6);
          mesh.name=kind+'_'+part;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(DynamicDrawUsage);
          group.add(mesh);return mesh;
        });
        batches.set(kind,meshes);
      }
      for(const mesh of meshes){mesh.count=n;mesh.visible=true;}
      for(let slot=0;slot<n;slot++){
        const phase=rand(pass,16+flyers.length)*Math.PI*2,rank=Math.ceil(slot/2),side=slot%2?1:-1;
        const angle=(rand(pass,12)-.5)*1.1+(pass%2)*Math.PI+party*.33+.022*Math.sin(phase);
        const b:Flyer={kind,slot,angle,phase,scale:gait[kind].span*(.9+.18*rand(pass,32+flyers.length)),
          along:kind==='goose'?-rank*.98:-slot*.72+.45*Math.sin(phase),
          across:(kind==='goose'?side*rank*.82:side*(.25+.33*slot)) + party*1.55,
          lag:party*.75+.13*slot,heights:new Float32Array(steps+1)};
        // Sample the actual terrain and treetops once per route. Anticipate high crowns
        // in both directions so the flock climbs gradually and can glide down afterwards.
        for(let j=0;j<=steps;j++){
          const p=groundTrack(b,j/steps);
          b.heights[j]=Math.max(gait[kind].altitude-(land.sky?.7:0),land.height(p.x,p.z)+1.8,obstacleTop(p.x,p.z)+.94)+party*.85;
        }
        const drop=.40*span/steps;
        for(let j=1;j<=steps;j++)b.heights[j]=Math.max(b.heights[j],b.heights[j-1]-drop);
        for(let j=steps-1;j>=0;j--)b.heights[j]=Math.max(b.heights[j],b.heights[j+1]-drop);
        flyers.push(b);
      }
    }
    group.name=parties.map(p=>p.kind+':'+p.count).join(',');
    prepared=pass;
  }
  function update(seconds:number,enabled:boolean){
    group.visible=false;
    if(!enabled)return Infinity;
    while(seconds>=start+interval(pass+1)){start+=interval(pass+1);pass++;}
    if(seconds<start)return start-seconds;
    const age=seconds-start,length=duration(pass);
    if(age>=length)return start+interval(pass+1)-seconds;
    if(prepared!==pass)prepare();
    group.visible=true;
    for(const b of flyers){
      const t=Math.max(0,Math.min(1,(age-b.lag)/(length-b.lag))),p=groundTrack(b,t);
      const j=Math.min(steps-1,Math.floor(t*steps)),fraction=t*steps-j;
      const y=b.heights[j]+(b.heights[j+1]-b.heights[j])*fraction+.30*Math.sin(t*Math.PI)+.095*Math.sin(age*1.03+b.phase);
      const bank=.13*Math.sin(5*t+b.phase)+gait[b.kind].sway*Math.cos(6*t+b.phase);
      pose.position.set(p.x,y,p.z);pose.rotation.set(.045*Math.cos(age+b.phase),p.yaw,bank,'YXZ');
      pose.scale.setScalar(b.scale*smooth(0,.065,t)*(1-smooth(.935,1,t)));pose.updateMatrix();
      const [body,left,right]=batches.get(b.kind)!;body.setMatrixAt(b.slot,pose.matrix);
      const beat=.11+.89*smooth(-.43,.48,Math.sin(age*1.08+b.phase));
      const stroke=age*gait[b.kind].beat*(1+.065*Math.sin(b.phase))+b.phase;
      const flap=.15+beat*.84*Math.sin(stroke),back=beat*.14*(1-Math.cos(stroke));
      hinge.makeRotationY(-back).multiply(sweep.makeRotationZ(-flap)).setPosition(-.036,.01,.017);
      left.setMatrixAt(b.slot,wingPose.multiplyMatrices(pose.matrix,hinge));
      hinge.makeRotationY(back).multiply(sweep.makeRotationZ(flap)).setPosition(.036,.01,.017);
      right.setMatrixAt(b.slot,wingPose.multiplyMatrices(pose.matrix,hinge));
    }
    for(const meshes of batches.values())if(meshes[0].count)for(const mesh of meshes)mesh.instanceMatrix.needsUpdate=true;
    return 0;
  }
  return {group,update,dispose(){group.removeFromParent();for(const meshes of batches.values())for(const mesh of meshes)mesh.dispose();}};
}
