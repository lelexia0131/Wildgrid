import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { adventureFacilityLibrary, getLevelById, levels, offsets } from '../../src/engine';
import type { Level } from '../../src/engine';
import { facilityInstance, landscape } from '../../src/ui/board3d/landscape';
import { BufferGeometry, DoubleSide, InstancedMesh, LineSegments, Matrix4, Mesh, MeshStandardMaterial, PerspectiveCamera, Ray, Texture, Vector3 } from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { terrainMesh } from '../../src/ui/board3d/terrainMesh';
import { groundTransform } from '../../src/ui/board3d/camera';
import { passingBirds } from '../../src/ui/board3d/birds';

test('the model libraries cover both layers and the scene directory matches the menu artwork',()=>{
  const root='src/assets/3d',glb=readFileSync(root+'/campsite.glb');
  assert.equal(glb.toString('ascii',0,4),'glTF');
  const model=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
  const nodes=new Map<string,{mesh:number}>(model.nodes.map((n:{name:string;mesh:number})=>[n.name,n]));
  for(const p of adventureFacilityLibrary){
    assert.ok(nodes.has(p.id),p.id);
    for(let i=0;i<(p.shape==='single'?1:4);i++){
      assert.ok(existsSync(`${root}/icons/${p.id}-${i}.webp`));
      if(p.shape!=='single')assert.ok(existsSync(`${root}/icons/${p.id}-${i}-plan.webp`));
    }
  }
  for(const id of ['water','anchor','cloud_0','cloud_1',...Array.from({length:4},(_,i)=>'forest_'+i)])assert.ok(nodes.has(id));
  const rocks=readFileSync(root+'/rocks.glb'), rockLibrary=JSON.parse(rocks.toString('utf8',20,20+rocks.readUInt32LE(12)));
  assert.deepEqual(rockLibrary.nodes.map((n:{name:string})=>n.name),Array.from({length:6},(_,i)=>'rock_'+i));
  assert.deepEqual(readdirSync(root+'/scenes').sort(),['chapter-1.webp','home-motion-portrait.webp','home-motion.webp','home-portrait.webp','home.webp']);
  const table=model.meshes[nodes.get('picnic_domino')!.mesh].primitives[0];
  const bounds=model.accessors[table.attributes.POSITION];
  assert.ok(bounds.max[0]-bounds.min[0]<1.45 && bounds.max[0]-bounds.min[0]>1.15,'a compact table within two cells');
  assert.ok(model.materials[0].normalTexture&&model.materials[0].pbrMetallicRoughness.baseColorTexture);
  assert.ok(model.materials[0].pbrMetallicRoughness.metallicRoughnessTexture,'hardware and matte surfaces require separate material response');
  const pylon=model.meshes[nodes.get('powerTower_single')!.mesh].primitives[0];
  assert.ok(model.accessors[pylon.attributes.POSITION].max[1]>1.16,'the cap rises above both crossarms');
  for(const id of ['pool_surface','footbridge','round_grove','apple_tree','pear_tree','willow','birch','mushrooms','stump','fallen_log','cairn','waymark',
    'trail_bench','camp_pack','apple_crate','woodpile','bluebells','fern',
    ...['swallow','magpie','goose','heron'].flatMap(kind=>['body','left','right'].map(part=>kind+'_'+part))])assert.ok(nodes.has(id),id);
});
test('connected water retains one wet surface and no internal horizontal or vertical grid stroke',()=>{
  const level:Level={...getLevelById(1)!,terrain:[{r:2,c:2,kind:'water'},{r:2,c:3,kind:'water'},{r:3,c:2,kind:'water'},{r:3,c:3,kind:'water'}]};
  const land=landscape(level,'ground','low'),texture=new Texture(),surface=terrainMesh(land,texture,texture,'low');
  const grid=surface.group.children.find(node=>node instanceof LineSegments) as LineSegments;
  const position=grid.geometry.getAttribute('position');let dryBoundary=false;
  for(let i=0;i<position.count;i+=2){
    const x=(position.getX(i)+position.getX(i+1))/2,z=(position.getZ(i)+position.getZ(i+1))/2;
    assert.ok(!(x===3&&z>2&&z<4) && !(z===3&&x>2&&x<4),'stroke crosses the lake at '+[x,z]);
    if(x===2&&z>2&&z<4)dryBoundary=true;
  }
  assert.ok(dryBoundary,'the outer logical perimeter remains readable');
  assert.ok(land.waterDepth(3,3)>.8,'a four-way join is the deep middle of the lake');
  for(let i=0;i<=16;i++){const t=2.12+i*.11;for(const [x,z] of [[3,t],[t,3]])assert.ok(land.height(x,z)<land.waterLevel(x,z));}
  surface.dispose();texture.dispose();
});
test('clipping the lake samples water height once per terrain vertex',()=>{
  const land = landscape(getLevelById(39)!, 'ground', 'high', 'board');
  const texture = new Texture();
  let samples = 0;
  const surface = terrainMesh({...land, waterLevel(x, z) {
    samples++;
    return land.waterLevel(x, z);
  }}, texture, texture, 'high', false);
  try {
    const ground = surface.group.children[0] as Mesh;
    assert.ok(surface.group.children.some(node => node instanceof Mesh && node.geometry.hasAttribute('depth')));
    assert.equal(samples, ground.geometry.getAttribute('position').count);
  } finally {
    surface.dispose();
    texture.dispose();
  }
});
test('the game grid projects to the same screen pixels as the world at overhead, orbit and true horizontal angles',()=>{
  const w=1450,h=880,cam=new PerspectiveCamera(39,w/h,.045,180);
  for(const pitch of [0,.72,Math.PI/2])for(const yaw of [.18,1.74,3.11,5.73]){
    cam.position.set(4+Math.sin(yaw)*Math.cos(pitch)*16,1+16*Math.sin(pitch),4+Math.cos(yaw)*Math.cos(pitch)*16);
    cam.up.set(-Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),-Math.cos(yaw)*Math.sin(pitch));cam.lookAt(4,1,4);cam.updateMatrixWorld();
    const m=groundTransform(cam,w,h).slice(9,-1).split(',').map(Number);
    for(const [x,z] of [[.5,.5],[7.5,.5],[7.5,7.5],[.5,7.5],[3.5,4.5]]){
      const v=new Vector3(x,.014,z).project(cam),u=x*64,y=z*64,denom=m[3]*u+m[7]*y+m[15];
      assert.ok(Math.abs((m[0]*u+m[4]*y+m[12])/denom-(1+v.x)*w/2)<1e-6);
      assert.ok(Math.abs((m[1]*u+m[5]*y+m[13])/denom-(1-v.y)*h/2)<1e-6);
    }
  }
});

test('every rotated model uses exactly the same cell centres and handedness as Engine.occupied',()=>{
  for(const p of adventureFacilityLibrary)for(let rotation=0;rotation<4;rotation++){
    const at={r:1,c:2,rotation}, obj=facilityInstance(p,at), initial=offsets(p.shape,0);
    const cx=Math.max(...initial.map(t=>t.c))/2,cz=Math.max(...initial.map(t=>t.r))/2;
    const actual=initial.map(t=>{
      const x=t.c-cx,z=t.r-cz,a=obj.angle!;
      return [Math.round(obj.z-Math.sin(a)*x+Math.cos(a)*z-.5),Math.round(obj.x+Math.cos(a)*x+Math.sin(a)*z-.5)];
    });
    assert.deepEqual(actual,offsets(p.shape,rotation).map(t=>[t.r+at.r,t.c+at.c]));
  }
});
test('banks share a continuous surface, exterior follows the map, and unchanged cells reload identically',()=>{
  const base=getLevelById(1)!,l:Level={...base,size:6,terrain:[{r:0,c:2,kind:'water'},{r:0,c:3,kind:'water'},{r:1,c:2,kind:'water'},{r:3,c:0,kind:'rock'}]};
  const before=JSON.stringify(l),a=landscape(l,'ground','high',true),b=landscape(structuredClone(l),'ground','high',true);
  assert.deepEqual(a.objects,b.objects);
  for(const [x,z] of [[3,.5],[2.5,1],[3,-.33]])assert.ok(a.height(x,z)<a.waterLevel(x,z),'connected lake at '+[x,z]);
  assert.ok(a.height(1.5,.5)>a.waterLevel(1.5,.5));
  assert.ok(a.height(2.5,2.5)>a.height(2,2.5),'bevel around the physical turf');
  assert.notDeepEqual(a.objects,landscape({...l,terrain:[]},'ground','high',true).objects);
  assert.equal(landscape(l,'sky','low').hasWater,false);
  assert.equal(JSON.stringify(l),before);
});

test('each adventure clearing has a distinct exterior and keeps decorative trees and props outside the playable cells',()=>{
  const arrangements=new Set<string>(),models=new Set<string>();
  for(const level of levels){
    for(const layer of level.sky?['ground','sky'] as const:['ground'] as const){
      const world=landscape(level,layer,'medium','board'),plan=landscape(level,layer,'medium');
      const interior=(scene:typeof world)=>scene.objects.filter(p=>!world.country.outside(p.x,p.z));
      assert.deepEqual(interior(world),interior(plan),`day ${level.id} ${layer}`);
      for(const p of world.objects.filter(o=>o.model==='env_daisies'||o.model==='env_toadstools')){
        assert.equal(layer,'ground');
        assert.ok(world.country.outside(p.x,p.z)>.60 && world.shore(p.x,p.z)>.30);
        assert.ok((world.path?.sample(p.x,p.z)?.distance??Infinity)>.68);
        assert.equal(p.y,world.height(p.x,p.z)-.014);
      }
      const scenery=world.objects.filter(p=>world.country.outside(p.x,p.z)>1);
      assert.ok(scenery.length>0);
      for(const p of scenery)models.add(p.model);
      const signature=JSON.stringify(scenery.map(p=>[p.model,p.x,p.y,p.z]));
      assert.ok(!arrangements.has(signature),`duplicate exterior on day ${level.id} ${layer}`);
      arrangements.add(signature);
      if(layer==='sky')assert.ok(scenery.some(p=>p.model.startsWith('cloud_') && (p.y??0)<0));
    }
  }
  assert.equal(arrangements.size,75);
  for(const id of ['apple_tree','pear_tree','willow','birch','mushrooms','stump','fallen_log','cairn','waymark',
    'trail_bench','camp_pack','apple_crate','woodpile','bluebells','fern',
    'env_reeds','env_iris','env_fern','env_moss_log','env_supply_shed','env_daisies','env_toadstools'])assert.ok(models.has(id),id);
});

test('the board supply stop stays on dry ground with room for its roof and boxes beside the clearing',()=>{
  const level=getLevelById(15)!,world=landscape(level,'ground','medium','board');
  const props=world.objects.filter(o=>o.model.startsWith('env_'));
  const shed=props.find(o=>o.model==='env_supply_shed'),cargo=props.find(o=>o.model==='env_provision_stack');
  const barrels=props.find(o=>o.model==='env_water_barrels');
  assert.ok(shed&&cargo&&barrels);
  assert.equal(new Set(props.map(o=>o.model)).size,props.length);
  assert.ok(Math.hypot(shed.x-cargo.x,shed.z-cargo.z)<1.1);
  assert.ok(Math.hypot(barrels.x-cargo.x,barrels.z-cargo.z)>.62);
  assert.ok(Math.hypot(barrels.x-shed.x,barrels.z-shed.z)<1.1);
  for(const [o,radius] of [[shed,.94],[cargo,.32],[barrels,.30]] as const){
    assert.ok(world.country.outside(o.x,o.z)>radius+.19);
    assert.ok((world.path?.sample(o.x,o.z)?.distance??Infinity)>radius+.37);
    const floor=[];
    for(let i=0;i<8;i++){
      const x=o.x+Math.cos(i*Math.PI/4)*radius,z=o.z+Math.sin(i*Math.PI/4)*radius;
      assert.ok(world.shore(x,z)>0);floor.push(world.height(x,z));
    }
    assert.ok(Math.max(...floor)-Math.min(...floor)<.076);
  }
  assert.ok(props.every(o=>world.country.outside(o.x,o.z)>.60));
  for(const scene of [landscape(level,'ground','medium',true),landscape(level,'ground','low','board'),
    landscape(getLevelById(60)!,'sky','high','board')])assert.ok(scene.objects.every(o=>!o.model.startsWith('env_')));
  assert.deepEqual(world.objects,landscape(level,'ground','medium','board').objects);
});

test('wear around a supply stop changes only the ground colour outside the board',()=>{
  const world=landscape(getLevelById(15)!,'ground','medium','board'),texture=new Texture();
  const yard=terrainMesh(world,texture,texture,'medium'),plain=terrainMesh(world,texture,texture,'medium',true,[]);
  const a=(yard.group.children[0] as Mesh).geometry,b=(plain.group.children[0] as Mesh).geometry;
  const pos=a.getAttribute('position'),paint=a.getAttribute('color').array,base=b.getAttribute('color').array;
  assert.deepEqual(pos.array,b.getAttribute('position').array);
  assert.notDeepEqual(paint,base);
  for(let i=0;i<pos.count;i++){
    if(world.country.outside(pos.getX(i),pos.getZ(i))>0)continue;
    for(let k=3*i;k<3*i+3;k++)assert.equal(paint[k],base[k]);
  }
  yard.dispose();plain.dispose();texture.dispose();
});

test('wild birds fly alone, in flocks and mixed parties at random 30–120 second start intervals',()=>{
  const geometry=new BufferGeometry(),material=new MeshStandardMaterial(),mesh=new Mesh(geometry,material),texture=new Texture();
  const kinds=['swallow','goose','heron','magpie'];
  const models=new Map(kinds.flatMap(kind=>['body','left','right'].map(part=>[kind+'_'+part,mesh] as const)));
  const sizes=new Set<number>(),seen=new Set<string>(),intervals=new Set<number>();let mixed=false;
  for(const layer of ['ground','sky'] as const){
    const land=landscape(getLevelById(60)!,layer,'low',true);
    let probes=0;
    const birds=passingBirds(land,{models,meadow:texture,granite:texture},81524,()=>{probes++;return 6;});
    const pose=(batch:InstancedMesh)=>{const matrix=new Matrix4();batch.getMatrixAt(0,matrix);return matrix;};
    let start=birds.update(0,true);
    assert.ok(start>=30&&start<=120&&!birds.group.visible);
    for(let pass=0;pass<36;pass++){
      assert.equal(birds.update(start+2,true),0);assert.ok(birds.group.visible);
      const active=(birds.group.children as InstancedMesh[]).filter(m=>m.count>0 && m.name.endsWith('_body'));
      sizes.add(active.reduce((n,m)=>n+m.count,0));mixed ||= active.length===2;
      for(const m of active)seen.add(m.name.split('_')[0]);
      const body=active[0],wing=birds.group.getObjectByName(body.name.replace('_body','_left')) as InstancedMesh;
      const initial=pose(body),localWing=initial.clone().invert().multiply(pose(wing)),before=probes;
      birds.update(start+2.15,true);
      assert.equal(probes,before,'no terrain scans in the flight animation loop');
      assert.ok(pose(body).elements[13]>6.6);
      assert.ok(new Vector3().setFromMatrixPosition(initial).distanceTo(new Vector3().setFromMatrixPosition(pose(body)))>.15);
      assert.ok(!localWing.equals(pose(body).invert().multiply(pose(wing))));
      const interval=14+birds.update(start+14,true);assert.ok(!birds.group.visible && interval>=30 && interval<=120);
      intervals.add(Math.round(interval));start+=interval;
    }
    assert.equal(birds.update(start+1,false),Infinity);assert.ok(!birds.group.visible);
    birds.dispose();
  }
  assert.deepEqual([...seen].sort(),[...kinds].sort());assert.ok(mixed && sizes.has(1) && sizes.has(2) && Math.max(...sizes)>=5);
  assert.ok(intervals.size>10);
  geometry.dispose();material.dispose();texture.dispose();
});

test('the mountains keep rooted timber and crags beyond the valley at both quality settings',()=>{
  const glb=readFileSync('src/assets/3d/highlands.glb');
  const models=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12))).nodes.map((node:{name:string})=>node.name);
  const level=getLevelById(30)!,texture=new Texture(),ray=new Ray(new Vector3(),new Vector3(0,-1,0));
  const counts=[];
  for(const quality of ['low','high'] as const){
    const world=landscape(level,'ground',quality,true),surface=terrainMesh(world,texture,texture,quality);
    const tree=new MeshBVH((surface.group.children[0] as Mesh).geometry);
    const distant=surface.objects.filter(p=>p.model.startsWith('alpine_') && world.country.outside(p.x,p.z)>16);
    assert.deepEqual(new Set(distant.map(p=>p.model)),new Set(models));
    assert.ok(distant.some(p=>p.model==='alpine_crag') && distant.some(p=>p.model==='alpine_spruce'));
    for(const p of distant){
      ray.origin.set(p.x,60,p.z);
      const floor=tree.raycastFirst(ray,DoubleSide)!.point.y;
      assert.ok(p.y!<=floor+.001 && p.y!>floor-.5,'floating or buried '+p.model);
    }
    counts.push(distant.length);surface.dispose();
  }
  texture.dispose();assert.ok(counts[1]>counts[0]);
});

test('all 60 camp paths meet an open gate, keep dry footing, and connect both ends of any bridge',()=>{
  let bridges=0,banks=0;
  const texture=new Texture(),ray=new Ray(new Vector3(),new Vector3(0,-1,0));
  for(const level of levels){
    const land=landscape(level,'ground','low',true),path=land.path;
    assert.ok(path,'missing route on day '+level.id);
    const surface=terrainMesh(land,texture,texture,'low');
    const mesh=new MeshBVH((surface.group.children[0] as Mesh).geometry);
    const floor=(x:number,z:number)=>{ray.origin.set(x,40,z);return mesh.raycastFirst(ray,DoubleSide)!.point.y;};
    const entry=path.points[0],dx=land.country.sideX,dz=land.country.sideZ;
    const r=Math.floor(entry.z-dz*.5),c=Math.floor(entry.x-dx*.5);
    assert.ok(![...level.terrain,...(level.sky?.anchors??[])].some(p=>p.r===r&&p.c===c));
    if(path.bridge){
      bridges++;
      for(const end of [-1,1])for(const side of [-.29,0,.29]){
        const b=path.bridge,x=b.x+end*1.26*dx-side*dz,z=b.z+end*1.26*dz+side*dx;
        assert.ok(land.shore(x,z)>.09 && Math.abs(floor(x,z)-b.y-.16)<.045,'bridge landing on day '+level.id);
      }
    }else banks++;
    for(const [i,b] of path.points.entries()){
      if(!i)continue;
      const a=path.points[i-1],p={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
      if(path.bridge && Math.hypot(p.x-path.bridge.x,p.z-path.bridge.z)<1.27)continue;
      assert.ok(floor(p.x,p.z)>land.waterLevel(p.x,p.z) && path.paint(p.x,p.z)>.7,'broken path on day '+level.id);
      assert.ok(Math.abs(path.sample(a.x,a.z)!.grade-path.sample(b.x,b.z)!.grade)<=.31*Math.hypot(a.x-b.x,a.z-b.z)+.035);
    }
    assert.ok(path.marker && land.shore(path.marker.x,path.marker.z)>.19);
    if(land.country.hasRiver){
      for(const [v,sign] of [[land.country.spring,-1],[land.country.outlet,1]]){
        const centre=land.country.world(land.country.bend(v),v);
        const beyond=land.country.world(land.country.bend(v),v+sign*2.8);
        assert.ok(land.shore(centre.x,centre.z)<0 && land.shore(beyond.x,beyond.z)>0,'open-ended water on day '+level.id);
      }
    }
    assert.ok(land.objects.every(obj=>obj.model==='footbridge'||land.country.outside(obj.x,obj.z)===0||
      (path.sample(obj.x,obj.z)?.distance??Infinity)>.34),'obstructed path on day '+level.id);
    surface.dispose();
  }
  texture.dispose();
  assert.ok(bridges>0&&banks>0);
  const base=getLevelById(1)!;
  const wetEdge=Array.from({length:base.size**2},(_,i)=>({r:Math.floor(i/base.size),c:i%base.size,kind:'water' as const}))
    .filter(p=>p.r===0||p.c===0||p.r===base.size-1||p.c===base.size-1);
  const isolated=landscape({...base,terrain:wetEdge},'ground','low',true);
  assert.equal(isolated.path,undefined);
  assert.ok(isolated.objects.every(p=>p.model!=='footbridge' && p.model!=='waymark'));
});
