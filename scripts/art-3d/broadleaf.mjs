import { BufferGeometry, Color, Float32BufferAttribute, Group, Vector3 } from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshoptSimplifier } from 'meshoptimizer';
import { faces, part, tau } from './geometry.mjs';

await MeshoptSimplifier.ready;
// Flaring roots continue into the trunk. Changing the ring centre gives each
// limb a sweep, and changing the radius lets the fork taper into the foliage.
function limb(tree, path, phase, bark) {
  const rings = [], indices = [], colors = [], sides = 10;
  const dark = new Color(bark[0]), light = new Color(bark[1]), tint = new Color();
  for (const [i, [x, y, z, radius]] of path.entries()) {
    const prev = path[Math.max(0, i - 1)], next = path[Math.min(path.length - 1, i + 1)];
    const axis = new Vector3(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize();
    const tangent = new Vector3(0,0,1).cross(axis).normalize();
    const side = axis.clone().cross(tangent);
    for (let j=0;j<sides;j++) {
      const a = tau*j/sides+phase, root = y < .03 ? .30*Math.cos(3*a+phase) : 0;
      const r = radius*(1+.055*Math.sin(4*a)+root);
      rings.push(new Vector3(x,y,z).addScaledVector(tangent,r*Math.cos(a)).addScaledVector(side,r*Math.sin(a)).toArray());
      tint.copy(dark).lerp(light,.43+.27*Math.sin(3*a)+.15*Math.cos(a+.4));
      colors.push(tint.r,tint.g,tint.b);
      if (i) {
        const b=i*sides+j, c=i*sides+(j+1)%sides;
        indices.push(b-sides,c-sides,b,c-sides,c,b);
      }
    }
  }
  const mesh=faces(tree,rings,indices,'#ffffff');
  mesh.geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  mesh.userData.surface='wood';
}

// In canopy space every bud is an ellipsoid. Sample their smooth union once at
// authoring time, so the silhouette, pockets and scooped underside are a closed
// surface seen from any angle. No camera-oriented geometry is necessary.
function crown(tree, buds, centre, size, tones, phase, resolution, heightTone) {
  const field = new MarchingCubes(resolution,undefined,false,false,4000);
  field.isolation=0;
  for (let z=0;z<resolution;z++) for (let y=0;y<resolution;y++) for (let x=0;x<resolution;x++) {
    // MarchingCubes reserves two cells for gradients at the edge of its field.
    const u=1.32*(2*x/resolution-1), v=1.32*(2*y/resolution-1), w=1.32*(2*z/resolution-1);
    let dist=2;
    for (const [cx,cy,cz,rx,ry,rz] of buds) {
      const d=(Math.hypot((u-cx)/rx,(v-cy)/ry,(w-cz)/rz)-1)*Math.min(rx,ry,rz);
      const blend=Math.max(.10-Math.abs(dist-d),0);
      dist=Math.min(dist,d)-blend*blend/.40;
    }
    // Shallow scallops preserve the mass. Wider folds under each spray are
    // visible from the board camera; small ones break the edge in close-ups.
    dist+=.034*Math.sin(11*u+5*v+phase)*Math.cos(8*w-6*v)+.015*Math.sin(18*w+9*u+phase);
    field.field[x+resolution*(y+resolution*z)]=-dist;
  }
  field.update();
  const geo=new BufferGeometry(), count=field.count;
  const positions=field.positionArray.slice(0,count*3), normals=field.normalArray.slice(0,count*3);
  const color=new Float32Array(count*3), uv=new Float32Array(count*2);
  const [shade,mid,top]=tones.map(value=>new Color(value)), tint=new Color(), n=new Vector3();
  for (let i=0;i<count;i++) {
    const x=positions[3*i]*=1.32, y=positions[3*i+1]*=1.32, z=positions[3*i+2]*=1.32;
    n.fromArray(normals,i*3).normalize().toArray(normals,i*3);
    const wash=Math.max(0,Math.min(1,.40+heightTone+.30*y+.21*n.y+.07*Math.sin(6*x-4*z+phase)));
    if(wash<.5)tint.copy(shade).lerp(mid,2*wash);
    else tint.copy(mid).lerp(top,2*wash-1);
    tint.toArray(color,i*3);
    uv[i*2]=.5+.40*x+.10*y;uv[i*2+1]=.5-.37*z-.20*y;
  }
  geo.setAttribute('position',new Float32BufferAttribute(positions,3));
  geo.setAttribute('normal',new Float32BufferAttribute(normals,3));
  geo.setAttribute('color',new Float32BufferAttribute(color,3));
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
  // The field sampler emits triangle soup. Collapse coplanar samples before
  // baking. The tolerance is relative to this one spray, not the whole tree.
  const welded=mergeVertices(geo,.0001); geo.dispose();
  const [indices]=MeshoptSimplifier.simplify(welded.index.array,welded.attributes.position.array,3,Math.floor(count*.27/3)*3,.032);
  welded.setIndex(Array.from(indices));
  field.geometry.dispose();field.material.dispose();
  const leaves=part(tree,welded,'#ffffff',centre); leaves.scale.set(...size);leaves.userData.surface='leaf';
  leaves.rotation.y=phase;
}

// The end of a bough fans out into five sprays. A low, wider lobe curls
// under the crown while two smaller overlapping sprays catch the daylight.
const sprays=[[-.33,-.10,.16,.47,.39,.46],[.35,-.15,.19,.44,.39,.42],
  [.16,-.09,-.34,.50,.46,.43],[-.24,.18,-.20,.44,.45,.45],[.04,.28,.17,.53,.45,.49]];

export function branchCrown(tree,x,y,z,w,h,d,tones,turn) {
  crown(tree,sprays,[x,y,z],[w*1.2,h*1.25,d*1.2],tones,turn,13,.12);
}

const oak = {
  tones:['#216657','#469c50','#9bd964'], bark:['#5d3e32','#ae7b4a'], centre:[.02,.64,-.01], size:[.44,.42,.41],
  // An old, broad crown with a low, reaching bough and a clear upper dome.
  buds:[[-.44,-.28,.13,.42,.34,.39],[.41,-.14,.17,.44,.39,.43],[.05,-.19,-.42,.48,.39,.38],
    [-.33,.10,-.25,.48,.41,.46],[-.13,.15,.43,.44,.35,.36],[.35,.23,-.21,.41,.40,.42],
    [.02,.48,.06,.52,.37,.44],[-.34,.33,.14,.40,.35,.38],[.34,.20,.34,.32,.31,.32]]
};
const hornbeam = {
  tones:['#326f57','#59ab52','#b3de70'], bark:['#73523d','#c2a779'], centre:[-.015,.66,.01], size:[.34,.48,.35],
  // A narrower, upright crown. Alternating boughs leave two visible shoulder lines.
  buds:[[-.39,-.41,.12,.35,.30,.41],[.29,-.33,.24,.43,.33,.37],[.05,-.32,-.32,.48,.39,.46],
    [-.25,-.02,.22,.45,.36,.48],[.33,.06,-.08,.40,.38,.42],[-.19,.24,-.18,.42,.41,.36],
    [.06,.50,.11,.36,.37,.34]]
};

export function broadleaf(g,x,z,scale,angle,tall=false,resolution=20) {
  const tree=new Group();g.add(tree);tree.position.set(x,0,z);tree.rotation.y=angle;tree.scale.setScalar(scale);
  const form=tall?hornbeam:oak, {centre,size,buds,bark}=form;
  limb(tree,[[0,-.012,0,.12],[-.018,.09,.008,.070],[-.045,.27,.018,.056],[.016,.45,-.03,.046],
    [.035,.67,-.025,.024],[.0,.83,.027,.012]],.27,bark);
  for(const [index, side] of [buds[0],buds[1],buds[2]].entries()){
    const x=centre[0]+size[0]*side[0], y=centre[1]+size[1]*side[1], z=centre[2]+size[2]*side[2];
    limb(tree,[[-.035,.25+index*.034,.012,.044],[x*.57,.36+index*.036,z*.55,.033],
      [x,y-.043,z,.020],[x*1.14,y+.057,z*1.08,.009]],index*.65,bark);
  }
  for(const [i,[cx,cy,cz,w,h,d]] of buds.entries()){
    const turn=angle+i*2.4;
    const loc=[centre[0]+size[0]*cx,centre[1]+size[1]*cy,centre[2]+size[2]*cz];
    const spread=[1.40*size[0]*w,1.30*size[1]*h,1.38*size[2]*d];
    crown(tree,sprays,loc,spread,form.tones,turn,resolution===20?13:12,.10+.25*cy);
    // A short pair of turned leaves emerges at selected bough tips. Their
    // raised midribs catch a narrow highlight as the camera orbits the tree.
    const a=Math.atan2(cz,cx), dx=Math.cos(a), dz=Math.sin(a);
    for(const hand of [-1,1]){
      const lx=loc[0]+dx*.62*spread[0], ly=loc[1], lz=loc[2]+dz*.62*spread[2];
      const vx=.067*dx-.030*hand*dz, vz=.067*dz+.030*hand*dx;
      const tip=[lx+vx,ly+.013,lz+vz], base=[lx,ly,lz], rib=[lx+.54*vx,ly+.019,lz+.54*vz];
      faces(tree,[base,[rib[0]+.015*dz,ly+.008,rib[2]-.015*dx],tip,rib,
        [rib[0]-.015*dz,ly+.006,rib[2]+.015*dx]],[0,1,3,1,2,3,0,3,4,3,2,4],
        hand===1?form.tones[1]:form.tones[2]);
    }
  }
}
