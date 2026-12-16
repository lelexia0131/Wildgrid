import sharp from 'sharp';

// Three contrasting silhouettes per category. Complete, labeled plates live beside this cover.
const picks = {
  keepsakes:['sky-journal','firefly-vial','botanical-press'],
  economy:['ranger-crown','quartz-spray','cedar-log'], agriculture:['wheat-sheaf','plump-carrot','berry-preserve'],
  production:['grain-mill','field-watering-can','freight-wagon'], settlement:['windmill','glasshouse','ridge-gondola'],
  expedition:['field-glasses','bush-hat','canvas-bedroll'], events:['cedar-cache','summit-cup','camp-kite'],
  social:['dispatch-envelope','trail-gramophone','guild-totem'], controls:['trail-primary','switch-lantern','camp-confirm'],
  panels:['ranger-window','dispatch-card','workshop-blueprint'], progression:['summit-medal','profile-braid','camp-level-pin'],
  inventory:['price-ticket','pack-slot','quality-legendary'], decorations:['signal-ribbon','pine-corner','wax-seal'],
  backgrounds:['supply-outpost','cloud-observatory','lakeside-garden'], signals:['focus-bullseye','ready-plot','sky-ground-link'],
};
export async function buildOverview(assets,categories,counts) {
  const map=new Map(assets.map(a=>[a.id,a]));
  const width=1980, panel=632, gap=14, margin=28, hero=275, row=197;
  const height=hero+margin+Math.ceil(Object.keys(categories).length/3)*row+margin;
  const svg=(w,h,body)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" font-family="Microsoft YaHei,sans-serif">${body}</svg>`);
  const cover=await sharp(map.get('supply-outpost').path).resize(width,hero,{fit:'cover',position:'centre'}).png().toBuffer();
  const layers=[{input:cover,left:0,top:0}];
  const labels=[`<defs><linearGradient id="wash"><stop stop-color="#193e30"/><stop offset=".48" stop-color="#203c2f" stop-opacity=".8"/><stop offset="1" stop-color="#233c2c" stop-opacity=".02"/></linearGradient></defs>
    <rect width="${width}" height="${hero}" fill="url(#wash)"/><text x="56" y="112" font-size="65" font-weight="bold" fill="#fff1cb">野格 UI 资产库</text>
    <text x="58" y="182" font-size="30" fill="#f7e6c6">${counts.originals} 项独立设计   /   ${Object.keys(categories).length} 类   /   ${counts.states} 张交互状态图</text>`];
  for(const [i,[category,name]] of Object.entries(categories).entries()){
    const x=margin+i%3*(panel+gap), y=hero+margin+Math.floor(i/3)*row;
    labels.push(`<rect x="${x}" y="${y}" width="${panel}" height="${row-12}" rx="14" fill="#fffcf2" stroke="#d6d7c4"/>
      <text x="${x+20}" y="${y+37}" font-size="23" font-weight="bold" fill="#234738">${name}</text>
      <text x="${x+panel-20}" y="${y+36}" text-anchor="end" font-size="17" fill="#676b59">${assets.filter(a=>a.category===category).length} 项</text>`);
  }
  layers.push({input:svg(width,height,labels.join('')),left:0,top:0});
  for(const [i,category] of Object.keys(categories).entries()){
    const x=margin+i%3*(panel+gap), y=hero+margin+Math.floor(i/3)*row;
    for(const [j,id] of picks[category].entries()){
      const a=map.get(id);
      if(!a)throw Error('Missing overview sample: '+id);
      const input=await sharp(a.path).resize(174,119,{fit:category==='backgrounds'?'cover':'contain',background:'#0000'}).png().toBuffer();
      layers.push({input,left:x+26+j*204,top:y+51});
    }
  }
  await sharp({create:{width,height,channels:3,background:'#efecde'}}).composite(layers).webp({quality:94}).toFile('docs/ui-library/previews/collection.webp');
}
