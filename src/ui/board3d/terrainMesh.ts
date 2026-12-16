import * as T from 'three';
import type { landscape, Quality } from './landscape';
import { noise } from './landscape';
import { trailPaving } from './trailPaving';

type Landscape = ReturnType<typeof landscape>;

function clipWaterSurface(positions: number[], indices: number[], waterLevel: Landscape['waterLevel']) {
  const water: number[] = [];
  const levels = new Float64Array(positions.length / 3);
  for (let i = 0; i < levels.length; i++) levels[i] = waterLevel(positions[i * 3], positions[i * 3 + 2]);
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i], b = indices[i + 1], c = indices[i + 2];
    if (positions[a * 3 + 1] >= levels[a] && positions[b * 3 + 1] >= levels[b] && positions[c * 3 + 1] >= levels[c]) continue;
    const clipped: number[][] = [];
    for (let edge = 0; edge < 3; edge++) {
      const from = indices[i + edge], to = indices[i + (edge + 1) % 3];
      const x = positions[from * 3], z = positions[from * 3 + 2], y = levels[from];
      const start = positions[from * 3 + 1] - y, end = positions[to * 3 + 1] - levels[to];
      if (start < 0) clipped.push([x, y, z]);
      if ((start < 0) !== (end < 0)) {
        const t = start / (start - end);
        clipped.push([x + (positions[to * 3] - x) * t, y + (levels[to] - y) * t, z + (positions[to * 3 + 2] - z) * t]);
      }
    }
    for (let j = 1; j < clipped.length - 1; j++) water.push(...clipped[0], ...clipped[j], ...clipped[j + 1]);
  }
  return water;
}

function groundedObjects(land:Landscape,pos:number[],faces:number[],start:number){
  if(!land.surround)return land.objects;
  const objects=land.objects.map(obj=>({...obj}));
  const bins=new Map<number,{obj:typeof objects[number];offset:number}[]>();
  const key=(x:number,z:number)=>x*256+z;
  let xmin=Infinity,zmin=Infinity,xmax=-Infinity,zmax=-Infinity;
  for(const obj of objects){
    if(land.country.outside(obj.x,obj.z)<.48||obj.model.startsWith('cloud')||obj.model==='footbridge')continue;
    const x=Math.floor(obj.x),z=Math.floor(obj.z),bin=key(x,z),items=bins.get(bin)??[];
    xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);zmin=Math.min(zmin,z);zmax=Math.max(zmax,z);
    items.push({obj,offset:(obj.y??0)-land.height(obj.x,obj.z)});bins.set(bin,items);
  }
  // Sample the actual coarse hillside triangles, not the smooth function used to author
  // their vertices. This keeps distant tree roots on the mesh when seen from the horizon.
  for(let i=start;i<faces.length;i+=3){
    const a=faces[i]*3,b=faces[i+1]*3,c=faces[i+2]*3,ax=pos[a],az=pos[a+2];
    const bx=pos[b]-ax,bz=pos[b+2]-az,cx=pos[c]-ax,cz=pos[c+2]-az,det=bx*cz-bz*cx;
    if(Math.abs(det)<1e-8)continue;
    const xl=Math.max(xmin,Math.floor(ax+Math.min(0,bx,cx))),xh=Math.min(xmax,Math.floor(ax+Math.max(0,bx,cx)));
    const zl=Math.max(zmin,Math.floor(az+Math.min(0,bz,cz))),zh=Math.min(zmax,Math.floor(az+Math.max(0,bz,cz)));
    for(let x=xl;x<=xh;x++)for(let z=zl;z<=zh;z++)for(const {obj,offset} of bins.get(key(x,z))??[]){
      const dx=obj.x-ax,dz=obj.z-az,u=(dx*cz-dz*cx)/det,v=(bx*dz-bz*dx)/det;
      if(u>=0&&v>=0&&u+v<=1)obj.y=pos[a+1]+u*(pos[b+1]-pos[a+1])+v*(pos[c+1]-pos[a+1])+offset;
    }
  }
  return objects;
}
export function terrainMesh(land:Landscape, meadow:T.Texture, granite:T.Texture, quality:Quality,showGrid=true,props=land.objects) {
  const {size,sky,height,shore,seed}=land, group=new T.Group();
  const sample=[-.39,-.20,-.07];
  for(let i=0;i<size;i++)for(const f of quality==='low'?[0,.042,.25,.5,.75,.958]:[0,.033,.12,.24,.38,.5,.62,.76,.88,.967])sample.push(i+f);
  sample.push(size,size+.07,size+.20,size+.39);
  const stride=sample.length,segments=stride-1;
  const positions:number[]=[],colors:number[]=[],uv:number[]=[],indices:number[]=[],rim:number[]=[];
  const shoreDistance:number[]=[];
  const tint=new T.Color(), grass=new T.Color('#8ec96b'), mist=new T.Color('#c2dbe2');
  const leafLitter=new T.Color('#658f60'),scree=new T.Color('#b4b89a');
  function blendGroundCover(x:number,z:number){
    const cover=land.groundCover(x,z);
    tint.lerp(cover>0?leafLitter:scree,Math.abs(cover));
  }
  const {palette,form}=land.country;
  const highland=new T.Color(palette.rock),valley=new T.Color(palette.land),grassland=new T.Color(palette.shade);
  const turfColor={brook:'#78bd86',cove:'#86c98a',meadow:'#a0c56c',grove:'#78b774',bluff:'#96ba93',cloudbank:'#8ec2a1'};
  valley.lerp(new T.Color(sky?'#93b4bc':turfColor[form]),.87);
  const extent=size+.78, origin=-.39;
  for(let j=0;j<=segments;j++) for(let i=0;i<=segments;i++){
    let x=sample[i],z=sample[j];
    const vertical=i===0||i===segments,horizontal=j===0||j===segments;
    if(vertical)x+=(i===0?-1:1)*(.038*Math.sin(z*4+seed)+.02*Math.cos(z*9));
    if(horizontal)z+=(j===0?-1:1)*(.05*Math.cos(x*4+seed)+.017*Math.sin(x*7));
    // Round off the four corners of the cut earth rather than clipping a square slab.
    const cornerX=Math.max(0,.35-Math.min(Math.abs(x-origin),Math.abs(x-origin-extent)));
    const cornerZ=Math.max(0,.35-Math.min(Math.abs(z-origin),Math.abs(z-origin-extent)));
    x+=Math.sign(size/2-x)*cornerX*cornerZ*.9; z+=Math.sign(size/2-z)*cornerX*cornerZ*.9;
    const y=height(x,z), distance=shore(x,z);
    positions.push(x,y,z);uv.push(x*.85,z*.85);
    tint.copy(sky?mist:grass);
    if(!sky)blendGroundCover(x,z);
    shoreDistance.push(distance);
    const shade=1+.034*Math.sin(x*2.7+seed)*Math.cos(z*2.1);
    colors.push(tint.r*shade,tint.g*shade,tint.b*shade);
    if(i<segments&&j<segments){const a=j*stride+i;indices.push(a,a+stride,a+1,a+1,a+stride,a+stride+1);}
  }
  for(let i=0;i<segments;i++)rim.push(i);
  for(let j=0;j<segments;j++)rim.push(j*stride+segments);
  for(let i=segments;i>0;i--)rim.push(segments*stride+i);
  for(let j=segments;j>0;j--)rim.push(j*stride);
  const innerFaces=indices.length;
  if(land.surround){
    let prior=rim;
    // A single opaque mesh continues through the visible valley out to the fog horizon.
    const nearSteps=quality==='high'?48:30;
    const expansion=[...Array.from({length:nearSteps},(_,i)=>(i+1)*4.8/nearSteps),
      ...Array.from({length:15},(_,i)=>4.8+(i+1)*.36),11.5,13,15,17,19,22,25,28,31,34,38,42,47,62,82];
    for(const distance of expansion){
      const next:number[]=[];
      for(const vertex of rim){
        const k=vertex*3,dx=positions[k]-size/2,dz=positions[k+2]-size/2,m=Math.max(Math.abs(dx),Math.abs(dz));
        const x=positions[k]+dx/m*distance,z=positions[k+2]+dz/m*distance;
        next.push(positions.length/3);
        const y=height(x,z);
        positions.push(x,y,z);uv.push(x*.85,z*.85);
        shoreDistance.push(shore(x,z));
        const patch=.5+.5*Math.sin(x*.51+Math.sin(z*.38)+seed)*Math.cos(z*.37-x*.16);
        if(sky)tint.copy(mist).lerp(highland,T.MathUtils.smoothstep(y,-2.8,1.2)*(.52+patch*.25));
        else{
          tint.copy(grass).lerp(valley,T.MathUtils.smoothstep(distance,0,2));
          tint.lerp(grassland,patch*.20*T.MathUtils.smoothstep(distance,.25,2.2));
          tint.lerp(highland,T.MathUtils.smoothstep(distance,form==='bluff'?2:5,17)*(.45+patch*.37));
          if(distance<1)blendGroundCover(x,z);
        }
        const shade=.99+.055*Math.sin(x*.91+seed)*Math.cos(z*.63);
        colors.push(tint.r*shade,tint.g*shade,tint.b*shade);
      }
      for(let i=0;i<rim.length;i++){const j=(i+1)%rim.length;indices.push(prior[i],prior[j],next[i],prior[j],next[j],next[i]);}
      prior=next;
    }
  }
  // Wear under the service window and contact shadows share the existing turf vertices.
  const shed=props.find(o=>o.model==='env_supply_shed');
  if(shed){
    const earth=new T.Color('#d8b47a'),s=shed.scale??1,sin=Math.sin(shed.angle??0),cos=Math.cos(shed.angle??0);
    const cargo=props.filter(o=>['env_cargo_cart','env_provision_stack','env_water_barrels'].includes(o.model));
    for(let k=0;k<positions.length;k+=3){
      const x=positions[k],z=positions[k+2],dx=(x-shed.x)/s,dz=(z-shed.z)/s;
      if(Math.abs(dx)>2.4||Math.abs(dz)>2.4)continue;
      const across=dx*cos-dz*sin,front=dz*cos+dx*sin;
      const edge=.09*Math.sin(x*8+z*4)+.07*Math.cos(z*11-x*3);
      const wear=Math.hypot(across,(front-.92)*.87)+edge;
      const fade=showGrid?T.MathUtils.smoothstep(land.country.outside(x,z),.12,.5):1;
      const worn=1-T.MathUtils.smoothstep(wear,.42,1.24);
      let shade=1-T.MathUtils.smoothstep(Math.max(Math.abs(across),Math.abs(front)*1.48),.56,1.04);
      for(const o of cargo){
        const d=Math.hypot(x-o.x,z-o.z)/(o.scale??1);
        shade=Math.max(shade,1-T.MathUtils.smoothstep(d,.20,.58));
      }
      tint.fromArray(colors,k).lerp(earth,.87*worn*fade).multiplyScalar(1-.55*shade*fade).toArray(colors,k);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setAttribute('shoreDistance',new T.Float32BufferAttribute(shoreDistance,1));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
  // A continuous mask keeps the path intact even on the coarsest hillside triangles.
  const bounds=land.path?.bounds??{xmin:0,xmax:1,zmin:0,zmax:1};
  const width=bounds.xmax-bounds.xmin,depth=bounds.zmax-bounds.zmin;
  const cols=land.path?Math.ceil(width*24):1,rows=land.path?Math.ceil(depth*24):1;
  const mask=new Uint8Array(cols*rows);
  if(land.path)for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    mask[j*cols+i]=Math.round(255*land.path.paint(bounds.xmin+(i+.5)*width/cols,bounds.zmin+(j+.5)*depth/rows));
  }
  const trailMap=new T.DataTexture(mask,cols,rows,T.RedFormat);
  trailMap.minFilter=trailMap.magFilter=T.LinearFilter;trailMap.needsUpdate=true;
  // Mountain woods lie outside the camp's directional shadow map. Paint their
  // short, soft shadows onto the hillside itself, including slopes above the clouds.
  const shadeSpan=size+80,texels=4,side=land.surround?shadeSpan*texels:1;
  const shade=new Uint8Array(side*side);
  for(const obj of land.objects){
    if(!obj.model.startsWith('alpine_'))continue;
    const s=obj.scale??1,crag=obj.model==='alpine_crag';
    const cx=(obj.x+40+(crag?.22:.36)*s)*texels,cz=(obj.z+40-.25*s)*texels;
    const radius=(crag?1.42:1.02)*s*texels;
    for(let j=Math.max(0,Math.floor(cz-radius));j<Math.min(side,cz+radius);j++){
      for(let i=Math.max(0,Math.floor(cx-radius));i<Math.min(side,cx+radius);i++){
        const dx=(i+.5-cx)/radius,dz=(j+.5-cz)/radius;
        const along=dx*.81-dz*.59,across=dz*.81+dx*.59;
        const occlusion=Math.max(0,1-along*along-across*across*2.2);
        shade[j*side+i]=Math.max(shade[j*side+i],Math.round(255*occlusion*occlusion));
      }
    }
  }
  const ridgeShade=new T.DataTexture(shade,side,side,T.RedFormat);
  ridgeShade.minFilter=ridgeShade.magFilter=T.LinearFilter;ridgeShade.needsUpdate=true;
  const surfaceMaterial=new T.MeshStandardMaterial({vertexColors:true,map:sky?(land.surround?granite:null):meadow,roughness:.94});
  if(sky && land.surround)surfaceMaterial.onBeforeCompile=shader=>{
    shader.uniforms.cloudLight={value:new T.Color('#f7f8ef').lerp(new T.Color(palette.paper),.30)};
    shader.uniforms.cloudShade={value:new T.Color('#a0c4d6').lerp(new T.Color(palette.haze),.20)};
    shader.uniforms.wind={value:seed%27};
    shader.uniforms.ridgeShade={value:ridgeShade};shader.uniforms.shadeSpan={value:shadeSpan};
    shader.vertexShader='varying vec3 plateau;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplateau=position;');
    shader.fragmentShader='varying vec3 plateau;uniform vec3 cloudLight,cloudShade;uniform float wind,shadeSpan;uniform sampler2D ridgeShade;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=plateau.xz;
      vec2 drift=p+vec2(1.7*sin(p.y*.46+wind),1.1*cos(p.x*.38-wind));
      float curl=sin(drift.x*.76+drift.y*.36)+.72*cos(drift.y*.95-drift.x*.25);
      float wisps=.12*sin(drift.y*2.7+curl*2.)+.06*cos(drift.x*3.1+curl);
      vec3 vapor=mix(cloudShade,cloudLight,smoothstep(-1.45,1.14,curl+wisps));
      float exposed=smoothstep(-1.74,-.79,plateau.y+.14*curl);
      vec3 summit=mix(vec3(.21,.34,.41),vec3(.55,.68,.69),diffuseColor.g);
      diffuseColor.rgb=mix(vapor,summit,exposed);
      diffuseColor.rgb*=1.-.42*texture2D(ridgeShade,(p+40.)/shadeSpan).r*exposed;
    `);
  };
  else if(!sky)surfaceMaterial.onBeforeCompile=shader=>{
    shader.uniforms.granite={value:granite};shader.uniforms.boardWidth={value:size};
    shader.uniforms.ridgeSeed={value:seed};
    shader.uniforms.ridgeShade={value:ridgeShade};shader.uniforms.shadeSpan={value:shadeSpan};
    shader.uniforms.rockSlope={value:form==='bluff'?.065:.13};
    shader.uniforms.trailMap={value:trailMap};shader.uniforms.trailBounds={value:new T.Vector4(bounds.xmin,bounds.zmin,width,depth)};
    shader.uniforms.gridSeam={value:showGrid?1:0};
    shader.vertexShader='attribute float shoreDistance; varying float shore; varying vec3 soilPosition,soilNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsoilPosition=position;soilNormal=normal;shore=shoreDistance;');
    shader.fragmentShader='uniform sampler2D granite,trailMap,ridgeShade; uniform vec4 trailBounds; uniform float boardWidth,rockSlope,gridSeam,ridgeSeed,shadeSpan; varying float shore; varying vec3 soilPosition,soilNormal;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      vec2 p=soilPosition.xz;float verge=max(max(-p.x,-p.y),max(p.x-boardWidth,p.y-boardWidth));
      float grain=dot(diffuseColor.rgb,vec3(.22,.67,.11));
      float fieldTone=sin(p.x*.92+1.4*sin(.73*p.y))*cos(.64*p.y+sin(.35*p.x));
      float clover=sin(p.y*4.5+1.3*sin(3.*p.x))*cos(p.x*3.+.8*cos(3.*p.y));
      diffuseColor.rgb=vColor.rgb*(.67+.64*grain+.16*fieldTone+.045*clover);
      diffuseColor.rgb+=vec3(.040,.012,-.014)*fieldTone;
      vec3 gn=normalize(soilNormal);
      float slope=1.-abs(gn.y)+.035*sin(soilPosition.y*5.7+p.x*.83-p.y*.36);
      float facet=smoothstep(rockSlope,rockSlope+.29,slope)*smoothstep(.6,1.8,verge);
      vec3 stone=texture2D(granite,vec2(p.x*.40+p.y*.35,soilPosition.y*.8+p.y*.16)).rgb;
      stone=mix(stone,vec3(.36,.40,.37)*(.92+.10*fieldTone),smoothstep(9.,24.,verge)*.75);
      diffuseColor.rgb=mix(diffuseColor.rgb,stone,facet);
      // Continuous forest / heath / shale bands keep the mountain legible behind
      // individual crowns. Exposed ridgelines pick up cooler atmospheric light.
      float upland=smoothstep(8.,18.,verge);
      float timber=.47+.27*sin(.33*p.x+.20*p.y+ridgeSeed)+.26*cos(.42*p.y+.8*sin(.28*p.x));
      float belt=smoothstep(.26,.81,timber)*(1.-smoothstep(6.,9.,soilPosition.y));
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.49,.68,.70),upland*belt*(1.-.7*facet));
      float shoulder=smoothstep(6.0,11.5,soilPosition.y+fieldTone);
      diffuseColor.rgb=mix(diffuseColor.rgb,stone*vec3(.79,.88,.94),upland*shoulder*(.34+.45*facet));
      diffuseColor.rgb*=1.-.49*texture2D(ridgeShade,(p+40.)/shadeSpan).r;
      float grains=texture2D(granite,p*1.5).r;
      float lip=shore+.018*sin(15.*p.x+6.*p.y)+.015*cos(13.*p.y);
      float sandbar=.50+.42*sin(2.7*p.x+sin(2.1*p.y))*cos(2.0*p.y);
      vec3 silt=mix(vec3(.26,.21,.13),vec3(.62,.45,.27),smoothstep(-.055,.073,lip));
      silt*=.88+.33*grains;
      diffuseColor.rgb=mix(silt,diffuseColor.rgb,smoothstep(.02+.04*sandbar,.055+.115*sandbar,lip));
      float pathMix=texture2D(trailMap,(p-trailBounds.xy)/trailBounds.zw).r;
      vec3 soil=mix(vec3(.43,.275,.145),vec3(.71,.49,.27),pathMix)*(.84+.33*grains);
      diffuseColor.rgb=mix(diffuseColor.rgb,soil,smoothstep(.04,.84,pathMix));
      vec2 edges=.5-abs(fract(p)-.5);float seam=min(edges.x,edges.y);
      float interior=1.-step(0.001,verge);
      diffuseColor.rgb*=1.-.13*gridSeam*interior*(1.-smoothstep(.002,.017,seam));
    `);
  };
  const sod=new T.Mesh(geometry,surfaceMaterial);
  sod.renderOrder=-2;
  sod.receiveShadow=true;group.add(sod);
  const paving=trailPaving(land);
  if(paving)group.add(paving);
  // Fold each tuft around a raised midrib so its tips and shaded face survive a camera turn.
  if(!sky && quality!=='low'){
    const blades:number[]=[],paint:number[]=[],normals:number[]=[],faces:number[]=[];
    const density=quality==='high'?7:3,root=new T.Color('#719e60'),tip=new T.Color('#b6cf7b');
    const margin=land.surround?3:0;
    for(let r=-margin;r<size+margin;r++)for(let c=-margin;c<size+margin;c++)for(let i=0;i<density;i++){
      const x=c+noise(seed,r,c,i*7+1),z=r+noise(seed,r,c,i*7+2);
      if(shore(x,z)<.095 || (land.path?.paint(x,z)??0)>.08)continue;
      const direction=noise(seed,r,c,i*7+3)*Math.PI*2;
      const s=.65+.6*noise(seed,r,c,i*7+4),y=height(x,z)-.006;
      for(let leaf=0;leaf<3;leaf++){
        const a=direction+leaf*2.2,dx=Math.cos(a),dz=Math.sin(a),w=.014*s,l=(.045+leaf*.006)*s;
        const h=(.054-leaf*.007)*s,k=blades.length/3;
        blades.push(x-dz*w,y,z+dx*w,x+dz*w,y,z-dx*w,x+l*.19*dx,y+h*.55,z+l*.19*dz,x+l*dx,y+h,z+l*dz);
        faces.push(k,k+2,k+3,k+2,k+1,k+3);
        for(const col of [root,root,tip,tip])paint.push(col.r,col.g,col.b);
        normals.push(-.35*dz,.87,.35*dx,.35*dz,.87,-.35*dx,.14*dx,.98,.14*dz,.22*dx,.96,.22*dz);
      }
    }
    const turf=new T.BufferGeometry();turf.setAttribute('position',new T.Float32BufferAttribute(blades,3));
    turf.setAttribute('color',new T.Float32BufferAttribute(paint,3));turf.setAttribute('normal',new T.Float32BufferAttribute(normals,3));turf.setIndex(faces);
    const bladeMaterial=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.97});
    bladeMaterial.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal *= faceDirection;');
    };
    const fringe=new T.Mesh(turf,bladeMaterial);
    fringe.receiveShadow=true;group.add(fringe);
  }

  const walls:number[]=[],wallColors:number[]=[],wallFaces:number[]=[];
  const layers=sky?['#bfd4d7','#a1bdc4','#8ea9ae','#889e9e']:['#819a54','#b98959','#a57551','#725345'];
  for(let i=0;i<(land.surround?0:rim.length);i++){
    const k=rim[i]*3,x=positions[k],z=positions[k+2];
    for(let j=0;j<4;j++){
      const bevel=[0,.017,.01,-.08][j];
      walls.push(x+Math.sign(x-size/2)*bevel,positions[k+1]-[0,.07,.19,.37][j]-(j?noise(seed,i,j)*.027:0),z+Math.sign(z-size/2)*bevel);
      tint.set(layers[j]).multiplyScalar(.87+.15*noise(seed,Math.floor(i/3),j));wallColors.push(tint.r,tint.g,tint.b);
      if(j<3){const a=i*4+j,b=(i+1)%rim.length*4+j;wallFaces.push(a,b,a+1,b,b+1,a+1);}
    }
  }
  if(walls.length){
  const side=new T.BufferGeometry();
  side.setAttribute('position',new T.Float32BufferAttribute(walls,3));side.setAttribute('color',new T.Float32BufferAttribute(wallColors,3));
  side.setIndex(wallFaces);side.computeVertexNormals();
  group.add(new T.Mesh(side,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1})));
  }
  if(sky && land.surround){
    const deck=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({color:0xd3f0f0,transparent:true,opacity:.46,depthWrite:false}));
    deck.rotation.x=-Math.PI/2;deck.position.set(size/2,-.012,size/2);group.add(deck);
  }

  const waterVertices = land.hasWater ? clipWaterSurface(positions, indices, land.waterLevel) : [];
  const time={value:0};
  if(waterVertices.length){
    const surface=new T.BufferGeometry();
    surface.setAttribute('position',new T.Float32BufferAttribute(waterVertices,3));
    const depths = new Float32Array(waterVertices.length / 3);
    for (let i = 0; i < depths.length; i++) depths[i] = land.waterDepth(waterVertices[i * 3], waterVertices[i * 3 + 2]);
    surface.setAttribute('depth',new T.BufferAttribute(depths,1));
    const water=new T.ShaderMaterial({fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),time},vertexShader:`
      #include <fog_pars_vertex>
      uniform float time; attribute float depth; varying vec2 lake; varying float bank; varying vec3 eye;
      void main(){lake=position.xz;bank=depth;
        vec3 point=position;
        point.y+=.007*smoothstep(.025,.18,depth)*sin(lake.x*5.+lake.y*3.-time*.86);
        eye=cameraPosition-(modelMatrix*vec4(point,1.)).xyz;
        vec4 mvPosition=modelViewMatrix*vec4(point,1.);gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }
    `,fragmentShader:`
      #include <fog_pars_fragment>
      uniform float time; varying vec2 lake; varying float bank; varying vec3 eye;
      void main(){
        vec2 p=lake+vec2(.07*sin(lake.y*2.+time*.32),.06*cos(lake.x*3.-time*.38));
        float swell=sin(p.y*11.+p.x*3.-time*1.15+1.5*sin(p.x*3.+time*.38));
        float capillary=sin(p.x*8.-p.y*5.+time*.81);
        vec3 n=normalize(vec3(.070*capillary,1.,.12*swell));
        vec3 view=normalize(eye),h=normalize(view+normalize(vec3(-.55,.78,.3)));
        float fresnel=.045+.55*pow(1.-max(dot(n,view),0.),3.);
        float contour=bank+.007*swell;
        vec3 color=mix(vec3(.35,.70,.48),vec3(.053,.50,.48),smoothstep(-.01,.14,contour));
        color=mix(color,vec3(.028,.29,.47),smoothstep(.12,.51,contour));
        float shoal=(1.-smoothstep(.04,.27,bank))*smoothstep(.65,1.,sin(26.*p.x+2.3*sin(p.y*12.-time*.55))*swell);
        color+=vec3(.12,.13,.07)*shoal;
        float ripple=pow(max(0.,swell),22.)*pow(max(0.,capillary),6.);
        float foam=(1.-smoothstep(.005,.019,abs(contour-.022)))*(.15+.85*smoothstep(-.2,.7,capillary));
        color=mix(color,vec3(.57,.83,.91),fresnel);
        color=mix(color,vec3(.70,.94,.88),.115*ripple+.21*foam);
        color+=vec3(.18,.22,.22)*pow(max(dot(n,h),0.),68.);
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`});
    group.add(new T.Mesh(surface,water));
  }
  // A lake has one uninterrupted surface. Its cells remain individual DOM hit targets.
  const grid:number[]=[];
  const lineY=(x:number,z:number)=>sky?.012:Math.max(land.hasWater?land.waterLevel(x,z):-1,height(x,z))+.012;
  for(let i=0;showGrid&&i<=size;i++)for(let j=0;j<size*6;j++){
    const a=j/6,b=(j+1)/6,cell=Math.floor(a);
    if(!(land.waterCell(cell,i-1)&&land.waterCell(cell,i)))grid.push(i,lineY(i,a),a,i,lineY(i,b),b);
    if(!(land.waterCell(i-1,cell)&&land.waterCell(i,cell)))grid.push(a,lineY(a,i),i,b,lineY(b,i),i);
  }
  const lines=new T.BufferGeometry();lines.setAttribute('position',new T.Float32BufferAttribute(grid,3));
  group.add(new T.LineSegments(lines,new T.LineBasicMaterial({color:sky?0x65878e:0x475c32,transparent:true,opacity:sky?.43:.24})));
  return {group,time,objects:groundedObjects(land,positions,indices,innerFaces),dispose(){
    trailMap.dispose();ridgeShade.dispose();
    group.removeFromParent();
    group.traverse(node=>{if(node instanceof T.Mesh || node instanceof T.LineSegments){node.geometry.dispose();node.material.dispose();}});
  }};
}
