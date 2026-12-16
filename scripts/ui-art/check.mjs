import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { access, mkdir, readFile, readdir } from 'node:fs/promises';
import sharp from 'sharp';
import { openBrowser } from '../art-3d/browser.mjs';
import { examples } from '../../docs/ui-library/examples.mjs';

const base='src/assets/ui-library', docs='docs/ui-library', audit='.desktop-smoke/ui-library';
const data=JSON.parse(await readFile(base+'/catalog.json','utf8'));
const old=JSON.parse(await readFile(docs+'/existing.json','utf8'));
const {assets,atlases,overview,counts}=data;
await mkdir(audit,{recursive:true});
for(const a of old){
  assert.equal(createHash('sha256').update(await readFile(a.path)).digest('hex'),a.sha256,a.path);
  await access(a.source);
}
assert.equal(assets.filter(a=>!a.variantOf).length,counts.originals);
assert.equal(assets.filter(a=>a.variantOf).length,counts.variants);
assert.equal(new Set(assets.map(a=>a.id)).size,assets.length);
const indexedFiles=new Set([base+'/catalog.json',...Object.keys(atlases)]);
for(const a of assets){
  for(const f of [a.path,a.source,...Object.values(a.states??{})]){await access(f);indexedFiles.add(f);}
  const s=a.sprite, sheet=atlases[s.sheet];
  assert.ok(s.x>=sheet.gutter&&s.y>=sheet.gutter&&s.x+s.width<=sheet.width-sheet.gutter&&s.y+s.height<=sheet.height-sheet.gutter,a.id);
  const reference=await sharp(a.path).resize(s.width,s.height,{fit:'contain',background:'#0000'}).ensureAlpha().raw().toBuffer();
  const tile=await sharp(s.sheet).extract({left:s.x,top:s.y,width:s.width,height:s.height}).ensureAlpha().raw().toBuffer();
  // Compare visible, premultiplied colors. Hidden RGB differs between PNG and WebP.
  let error=0;
  for(let i=0;i<tile.length;i+=4){
    for(let c=0;c<3;c++)error+=Math.abs(tile[i+c]*tile[i+3]-reference[i+c]*reference[i+3])/255;
    error+=Math.abs(tile[i+3]-reference[i+3]);
  }
  assert.ok(error/tile.length<5,`Atlas pixels differ from master: ${a.id} (${(error/tile.length).toFixed(2)})`);
}
for(const file of await readdir(base,{recursive:true})){
  if(/\.(png|webp|svg|json)$/.test(file))assert.ok(indexedFiles.has(base+'/'+file.replaceAll('\\','/')),`Unindexed file: ${file}`);
}
for(const sheet of [...Object.values(overview).flat(),...data.stateOverview]){
  const meta=await sharp(sheet).metadata();
  assert.ok(meta.width>=1920,sheet);
}
console.log(`${old.length} preserved image hashes, ${assets.length} atlas tiles, indexed files and overview pages passed.`);

const session=await openBrowser();
try {
  const page=await session.browser.newPage({viewport:{width:1440,height:1000}});
  async function openTab(name){
    const link=page.getByRole('link',{name});
    await link.click();
    await link.and(page.locator('[aria-current="page"]')).waitFor();
  }
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await page.goto(session.url+'/docs/ui-library/');
  await page.locator('.tile').first().waitFor();
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:audit+'/gallery.png'});
  await page.getByRole('button',{name:'下一页'}).click();
  await page.getByRole('button',{name:'上一页'}).click();
  const search=page.getByRole('searchbox',{name:'搜索资产'});
  await search.fill('无此图像abcdef');
  await page.getByRole('button',{name:'清除筛选'}).click();
  await page.getByLabel('品质',{exact:true}).selectOption('传说');
  assert.equal(await page.locator('.tile').count(),assets.filter(a=>a.quality==='传说').length);
  await page.getByLabel('品质',{exact:true}).selectOption('');
  await page.getByRole('button',{name:/按钮与控件/}).click();
  await page.getByRole('button',{name:'卡片深色背景'}).click();
  await search.fill('trail-primary');
  await page.locator('.tile').click();
  const dialog=page.getByRole('dialog');
  for(const name of ['悬停','按下','选中','禁用','激活']){
    await dialog.getByRole('button',{name,exact:true}).click();
    assert.equal(await dialog.locator('.inspect-canvas img').evaluate(el=>el.complete&&el.naturalWidth>0 || el.decode().then(()=>true)),true);
  }
  await dialog.getByLabel('预览尺寸').selectOption('display');
  const primary=assets.find(a=>a.id==='trail-primary');
  assert.equal(await dialog.locator('.inspect-canvas img').evaluate(i=>i.getBoundingClientRect().width),primary.display[0]);
  await dialog.getByLabel('预览尺寸').selectOption('master');
  assert.equal(await dialog.locator('.inspect-canvas img').evaluate(i=>i.getBoundingClientRect().width),primary.width);
  await dialog.getByLabel('预览尺寸').selectOption('stretch');
  await dialog.getByRole('slider').fill('354');
  assert.equal(await dialog.locator('.slice-preview').evaluate(el=>el.offsetWidth),354);
  await page.keyboard.press('Escape');
  await openTab('改绘对照');
  assert.equal(await page.locator('.tile').count(),assets.filter(a=>a.originalPath).length);
  await page.locator('.tile').first().click();
  assert.equal(await dialog.locator('.comparison img').count(),2);
  await dialog.getByRole('button',{name:'关闭详情'}).click();
  await openTab('原有资产');
  await search.fill('journal-12.svg');
  assert.equal(await page.locator('.tile').count(),1);
  await openTab('组合样例');
  for(const [i,e] of examples.entries()){
    await page.locator('.room-nav button').nth(i).click();
    const stage=page.locator('.room-stage');
    assert.equal(await stage.getAttribute('data-example'),e.id);
    await stage.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
    await stage.screenshot({path:`${audit}/room-${e.id}.png`});
  }
  await page.getByRole('switch').click();
  await page.setViewportSize({width:375,height:810});
  await page.locator('#room-picker').selectOption('4');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Mobile room overflow');
  await openTab('资产目录');
  await page.locator('.tile').first().click();
  assert.ok(await dialog.evaluate(el=>el.getBoundingClientRect().width<=innerWidth),'Mobile inspector overflow');
  await page.screenshot({path:audit+'/mobile.png'});
  await page.keyboard.press('Escape');
  assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage)),[],'Gallery wrote to game storage');
  assert.deepEqual(errors,[]);
  const shots=[];
  for(const [i,e] of examples.entries()){
    const input=await sharp(`${audit}/room-${e.id}.png`).resize(636,350,{fit:'contain',background:'#f5f2e7'}).png().toBuffer();
    shots.push({input, left:12+(i%3)*648, top:12+Math.floor(i/3)*362});
  }
  const preview = process.argv.includes('--update-previews') ? docs+'/previews/screens.webp' : audit+'/screens.webp';
  await sharp({create:{width:1956,height:12+Math.ceil(examples.length/3)*362,channels:3,background:'#f5f2e7'}})
    .composite(shots).webp({quality:92}).toFile(preview);
  console.log('Gallery navigation, filters, all button states, comparison, native pixels, nine-slice, '+examples.length+' rooms and mobile passed.');
} finally { await session.close(); }
