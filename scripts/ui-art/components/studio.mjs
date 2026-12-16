// Workshop measurements are SVG units. The exporter keeps the drawing and PNG at the same aspect.
const gradients = {
  fir: ['#eff1ac', '#92bc86', '#478972', '#28675c', '#254b49'],
  lake: ['#ddf4da', '#90cabe', '#579e9d', '#35767e', '#304f61'],
  clay: ['#ffe2a6', '#eea279', '#c97556', '#a75443', '#794335'],
  amber: ['#ffefb5', '#f9d270', '#e5a648', '#bb7939', '#795035'],
  brass: ['#fff1b7', '#e8c783', '#b48c51', '#ddbd7d', '#86683f'],
  silver: ['#feffef', '#bccbc6', '#78959a', '#c0d2d0', '#687d81'],
  steel: ['#aec2b9', '#839b98', '#526969', '#405658', '#334648'],
  walnut: ['#c69661', '#ac774c', '#94633e', '#805238', '#5c3e31'],
  bark: ['#f0c998', '#d3a571', '#bc8956', '#a17146', '#805437'],
  amberwood: ['#ffe0a0', '#e8b573', '#ca9659', '#b47d47', '#805438'],
  leather: ['#ecb989', '#cc936b', '#b17652', '#925b43', '#6e4637'],
  paper: ['#fff5d7', '#f8e7bf', '#f0dab1', '#e5cda0', '#d5b78a'],
  linen: ['#fff4d0', '#e7d6a9', '#d9c79e', '#cfbc94', '#b39e7a'],
  ink: ['#6d8380', '#516e69', '#415e59', '#344d4a', '#293e3b'],
  berry: ['#edd4e9', '#c194c0', '#9b739e', '#7d5c8a', '#60496c'],
  sage: ['#e1ecab', '#a4c583', '#73a06b', '#557f5c', '#43634f'],
  cream: ['#fffce8', '#ffeecc', '#efd6a4', '#d8b581', '#a9835e'],
};
const patterns = {
  timber: '<pattern id="timber" width="74" height="23" patternUnits="userSpaceOnUse"><path d="M-4 3Q9 2 17 4T47 4T78 3M3 12Q22 13 27 10Q39 7 46 10T69 12M-5 21Q12 17 20 19T42 19" fill="none" stroke="#75462b" stroke-width=".65" opacity=".29"/><path d="M8 5Q21 8 33 5M47 13Q59 16 68 13M29 10Q36 6 42 10Q35 12 29 10Z" fill="none" stroke="#ffe1a3" opacity=".4" stroke-width=".65"/></pattern>',
  weave: '<pattern id="weave" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 .5h4m-3 0v3.5" stroke="#77674e" opacity=".12" fill="none" stroke-width=".55"/><path d="M2 2.5h2" stroke="#fff5cf" opacity=".48" stroke-width=".7"/></pattern>',
  hidegrain: '<pattern id="hidegrain" width="11" height="8" patternUnits="userSpaceOnUse"><path d="m2 2 1.7-.5m2.8 4 1.6-.7m1-2 .9-.2" fill="none" stroke="#674c42" stroke-width=".55" opacity=".34"/></pattern>',
};
const paint = (name) => gradients[name] || patterns[name] ? 'url(#' + name + ')' : name;
const attrs = (fill, stroke, width) => `fill="${paint(fill)}" stroke="${paint(stroke)}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;
export const path = (d, fill, stroke = 'none', w = 1, other = '') => `<path d="${d}" ${attrs(fill,stroke,w)} ${other}/>`;
export const line = (d, color, width = 1, other = '') => path(d, 'none', color, width, other);
export const rect = (x,y,w,h,r,f,s = 'none',sw = 1, other = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${attrs(f,s,sw)} ${other}/>`;
export const oval = (x,y,rx,ry,f,s = 'none',sw = 1) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${attrs(f,s,sw)}/>`;
export const at = (x,y,s,content,angle = 0) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${content}</g>`;
export const group = (id,content) => `<g id="${id}">${content}</g>`;
export const edge = '#574b3d';
export const light = '#fff2c5';
export const stitch = 'stroke-dasharray="2.2 2.8"';
export function rivet(x,y,r = 2.7) {
  return oval(x,y+.7,r+.5,r+.5,'#695944') + oval(x,y,r,r,'brass','#7a6245',.6) + oval(x-r*.23,y-r*.34,r*.44,r*.19,'#ffefc7');
}
export function leaf(x,y,scale,angle = 0, color = 'sage') {
  const blade = path('M0 18C-11 15-14 4-12-12C-3-9 9-2 5 11Q4 15 0 18Z',color,'#526b50',1.1) +
    path('M-11-10Q-6 1 0 16Q-8 12-11-10Z','#e1e7a1','none',0,'opacity=".52"') +
    line('M-10-8Q-5 2 0 16m-4-9-4-2m5 4 2-5','#66865b',.9);
  return at(x,y,scale,blade,angle);
}
export const star = (x,y,r,color = 'amber') => at(x,y,r/14,path('M0-14 4-5 14-4 7 3 9 13 0 8-9 13-7 3-14-4-4-5Z',color,'#87633d',1.4) + path('M0-11 0 1-10-3-3-4Z','#fff3c0') + line('m0 2 7 9','#bc8241',.9));
export function gem(x,y,s,color = 'lake') {
  return at(x,y,s,path('M-13-4-7-11 7-11 13-4 0 13Z',color,'#526865',1.3) +
    path('m-12-4 9-6-2 6 5 14-11-13Z','#fff8d4','none',0,'opacity=".56"') +
    line('M-12-4H12M-4-4 0 10 5-4 1-10','#fff1c0',.8));
}
export function crest(x,y,s,color='fir') {
  return at(x,y,s,path('M0-21Q9-15 19-15L17 4Q13 15 0 22Q-14 15-18 4L-20-15Q-8-15 0-21Z','brass',edge,1.4) +
    path('M0-16Q7-12 14-11L12 4Q10 11 0 17Q-10 11-13 4L-15-11Q-7-12 0-16Z',color,'#786648',1) +
    path('M0-10 6-1 3-1 9 7 2 6 2 11-2 11-2 6-9 7-3-1-6-1Z','cream','#557166',.6));
}
export function bevel(d,material,texture,depth=3) {
  return `<g transform="translate(0 ${depth})">`+path(d,'#79644a',edge,2)+'</g>'+path(d,material,edge,1.65)+(texture?path(d,texture):'');
}
export function tile(x,y,w,h,r,mat='paper',grain='',depth=3) {
  return rect(x,y+depth,w,h,r,'#806b50',edge,1.8) + rect(x,y,w,h,r,mat,edge,1.55) +
    (grain?rect(x,y,w,h,r,grain):'') + rect(x+2.5,y+2,w-5,h-4,Math.max(1,r-2),'none','#fff1c9',1,'opacity=".69"');
}
export function cap(x,y,flipX=1,flipY=1) {
  return `<g transform="translate(${x} ${y}) scale(${flipX} ${flipY})">` +
    path('M0 6Q0 0 6 0H18L15 4 9 5 5 9 4 16 0 19Z','brass','#856e4d',.85) +
    line('M2 6Q2 2 7 2H14','#ffebad',.9) + rivet(5.3,5.6,1.35) + '</g>';
}
export const capSet = (x,y,w,h) => cap(x,y)+cap(x+w,y,-1)+cap(x,y+h,1,-1)+cap(x+w,y+h,-1,-1);
export function defsFor(body) {
  let defs = '';
  for (const [id,colors] of Object.entries(gradients)) {
    if (!body.includes('url(#'+id+')')) continue;
    const metal = ['brass','silver','steel'].includes(id);
    const stops = metal ? [0,.27,.51,.66,1] : [0,.16,.5,.82,1];
    defs += `<linearGradient id="${id}" x1=".18" y1="0" x2=".82" y2="1" gradientUnits="objectBoundingBox">` +
      colors.map((color,i)=>`<stop offset="${stops[i]}" stop-color="${color}"/>`).join('')+'</linearGradient>';
  }
  for (const [id,pattern] of Object.entries(patterns)) if (body.includes('url(#'+id+')')) defs += pattern;
  return '<defs>'+defs+'</defs>';
}
export function specimen(id,name,category,use,material,box,art,options={}) {
  return {id,name,category,use,material,box,art,...options};
}
