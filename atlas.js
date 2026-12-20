'use strict';
const $=s=>document.getElementById(s);
const shapes={
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6m0-10v.5"/>',
 down:'M6 9l6 6 6-6',edit:'M4 16 17 3l4 4L8 20l-5 1Z',close:'M6 6l12 12M6 18 18 6',
 globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.5" ry="9.5"/><path d="M3 12h18"/>',
 layer:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 prev:'<path d="M5 5v14M18 5 8 12l10 7Z" fill="currentColor"/>',next:'<path d="M19 5v14M6 5l10 7-10 7Z" fill="currentColor"/>',
 play:'<path d="M6 4l14 8-14 8Z" fill="currentColor"/>',pause:'<path stroke-width="5" stroke-linecap="butt" d="M8 4v16M16 4v16"/>',
 video:'<rect x="1" y="5" width="22" height="14" rx="4"/><path fill="currentColor" d="M10 9l5 3-5 3Z"/>',
 external:'M14 4h6v6m0-6-10 10m0-9H4v15h15v-6',bars:'M3 5h17M3 12h12M3 19h7'
};
function icon(k){let s=shapes[k];return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(s.startsWith('<')?s:'<path d="'+s+'"/>')+'</svg>'}
document.querySelectorAll('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i));
const chapters=[
 [-3400,-3400,'シュメールの都市国家',30,45,31,36],
 [-600,-500,'アケメネス朝の拡大',30,52,32,105],
 [-210,-100,'漢と草原の諸勢力',176,108,38,92],
 [1,117,'地中海とローマ帝国',243,21,39,99],
 [630,720,'ウマイヤ朝の拡大',315,42,31,152],
 [751,800,'日本と東アジアの王朝',364,110,36,104],
 [1194,1259,'モンゴル帝国',449,73,34,222],
 [1368,1400,'明・ティムール朝・オスマン帝国',531,76,36,186],
 [1492,1580,'スペインとポルトガル',571,-26,14,316],
 [1644,1750,'ロシアと清の拡大',675,87,45,209],
 [1776,1825,'アメリカ大陸の独立',719,-76,5,222],
 [1870,1914,'アフリカ分割とイギリス帝国',747,17,8,335],
 [1931,1942,'日本の勢力圏',822,122,24,120],
 [1945,1960,'植民地の独立',857,29,9,274],
 [1991,2024,'現代の世界',915,0,12,360]
];
const palette=['#d7957f','#a99bdc','#67b4ac','#d8b676','#88abda','#9ebb80','#c785ac','#88bed1','#c8a582','#8db7a0','#e28c73','#b39bcb','#6d9ee0','#d7a85c','#99ac70','#cf7781'];
const fixed={708:'#e9ab59',657:'#5ab6a2',720:'#83a8d8',739:'#d47e70',505:'#b29bd7',731:'#98b472',555:'#70a9c8',444:'#b799c8',204:'#d5796a',167:'#e2ab5b',689:'#ef9485',545:'#87aa83',358:'#e6aa64',373:'#6bb49c',405:'#deb069',651:'#ce8ab5',652:'#dfc17b',673:'#8aaade',1434:'#d77783',0:'#ffb551'};
const color=id=>fixed[id]||palette[(Math.imul(id,2654435761)>>>24)%palette.length];
const nameOf=id=>JA[id]||NAMES[id].replace(/^\(|\)$/g,'');
const fmt=y=>(y<0?'紀元前':'')+Math.abs(y)+'年';
const area=r=>r[3].toLocaleString('ja-JP')+' km²';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const bin=atob(DATA);
const map=$('map'),ctx=map.getContext('2d',{alpha:false}),img=new Image();
let W,H,dpr,k,fit,lon=73,lat=34,zoom=1,frame,active=[],picked,hover,year=1259;
const paths=new Map();
function path(r){
 let idx=r[4];if(paths.has(idx))return paths.get(idx);
 let pos=idx,p=new Path2D();
 function read(){let v=0,q=0,b;do{b=bin.charCodeAt(pos++);v|=(b&127)<<q;q+=7}while(b&128);return v}
 function delta(){let n=read();return (n>>>1)^-(n&1)}
 for(let n=read();n;n=read()){
  let x=0,y=0;
  for(let j=0;j<n;j++){x+=delta();y+=delta();if(!j)p.moveTo(x/200,-y/200);else p.lineTo(x/200,-y/200)}
  p.closePath();
 }
 if(paths.size>550)paths.delete(paths.keys().next().value);
 paths.set(idx,p);return p
}
function resize(){
 W=map.clientWidth;H=map.clientHeight;dpr=Math.min(devicePixelRatio||1,2);
 map.width=W*dpr;map.height=H*dpr;
 fit=Math.min(W/360,H/180);
 if(!k){k=Math.max(W/220,H/111);if(W<650)lon=91}
 zoom=k/fit;
 if(W<761||H<610)fold(true);
 render()
}
const sx=x=>W/2+(x-lon)*k,sy=y=>H/2+(lat-y)*k;
function render(){if(!frame)frame=requestAnimationFrame(draw)}
function draw(){
 frame=0;if(!img.naturalWidth||!W||!H)return;
 zoom=clamp(zoom,1,45);k=fit*zoom;
 const mx=Math.max(0,180-W/2/k),my=Math.max(0,90-H/2/k);
 lon=clamp(lon,-mx,mx);lat=clamp(lat,-my,my);
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#0a2230';ctx.fillRect(0,0,W,H);
 ctx.save();ctx.translate(sx(0),sy(0));ctx.scale(k,k);
 ctx.drawImage(img,-180,-90,360,180);
 if($('lines').checked){
  let inc=k>26?5:15;
  ctx.beginPath();for(let a=-180;a<=180;a+=inc){ctx.moveTo(a,-90);ctx.lineTo(a,90)}
  for(let b=-90;b<=90;b+=inc){ctx.moveTo(-180,b);ctx.lineTo(180,b)}
  ctx.strokeStyle='#cbe2db23';ctx.lineWidth=.65/k;ctx.stroke()
 }
 if($('borders').checked){
  ctx.lineJoin='round';
  for(const r of active){
   const p=path(r);
   ctx.globalAlpha=.93;ctx.fillStyle=color(r[0]);ctx.fill(p,'evenodd');
   ctx.globalAlpha=.95;ctx.strokeStyle='#f6e8c9bb';ctx.lineWidth=.85/k;ctx.stroke(p);
  }
  ctx.globalAlpha=.53;ctx.globalCompositeOperation='overlay';ctx.drawImage(img,-180,-90,360,180);
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  for(const r of new Set([picked,hover]))if(r){
   ctx.lineWidth=2.4/k;ctx.strokeStyle='#fff5c7';ctx.fillStyle='#fff9da29';ctx.fill(path(r),'evenodd');ctx.stroke(path(r))
  }
 }
 ctx.restore();
 if($('names').checked)labels();
 $('loading').hidden=true
}
function labels(){
 let boxes=[];
 const rect=map.getBoundingClientRect();
 for(let el of [$('rank'),$('year'),document.querySelector('.tools'),$('detail')]){
  if(el.hidden)continue;
  const b=el.getBoundingClientRect();boxes.push([b.left-rect.left,b.top-rect.top,b.right-rect.left,b.bottom-rect.top])
 }
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 function label(s,x,y,size,water=false){
  if(x<0||x>W||y<0||y>H)return;
  ctx.font=(water?'italic ':'600 ')+size+'px Georgia,"Yu Mincho","Hiragino Mincho ProN",serif';
  let w=ctx.measureText(s).width/2+5,h=size*.73;
  if(x-w<2||x+w>W-2||y-h<2||y+h>H-2||boxes.some(([l,t,r,b])=>x+w>l&&x-w<r&&y+h>t&&y-h<b))return;
  boxes.push([x-w,y-h,x+w,y+h]);
  if(water){ctx.fillStyle='#b2d6dd93';ctx.fillText(s,x,y);return}
  ctx.lineWidth=size*.15;ctx.shadowColor='#10191e';ctx.shadowBlur=5;ctx.shadowOffsetY=1.5;ctx.strokeStyle='#24241d9c';ctx.strokeText(s,x,y);
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.fillStyle='#fff8e8';ctx.fillText(s,x,y)
 }
 for(const r of active){
  let [id,,,a,,x,y]=r,scale=Math.sqrt(a)/100*k;
  if(scale<24&&active.length>3&&r!==picked)continue;
  if(!JA[id]&&scale<85&&r!==picked)continue;
  const major=scale>145;
  let s=nameOf(id);
  if(s.length>21&&scale<170)continue;
  if(major&&s.length<=8&&W>700)s=s.split('').join(' ');
  label(s,sx(x),sy(y),clamp(Math.round(10+scale*.058),12,W<700?18:28))
 }
 for(const [s,x,y] of [['北 太 平 洋',160,19],['太 平 洋',-135,2],['イ ン ド 洋',72,-7],['大 西 洋',-35,18],['南 太 平 洋',-135,-38],['北 大 西 洋',-36,44],['北 極 海',84,78],['ア ラ ビ ア 海',64,13],['ベ ン ガ ル 湾',88,11]]){
  if(k<7&&(x===64||x===88))continue;label(s,sx(x),sy(y),clamp(k*1.9,13,19),true)
 }
}
function focusView(x,y,width,height=0){
 lon=x;lat=y;k=Math.min(W/width,height?H/height:Infinity);zoom=k/fit;render()
}
function focusCountry(r){
 picked=r;hover=null;$('tip').hidden=true;
 focusView((r[7]+r[9])/2,(r[8]+r[10])/2,Math.max(13,(r[9]-r[7])*1.65),Math.max(12,(r[10]-r[8])*1.8));details()
}
function details(){
 const el=$('detail');el.hidden=!picked;
 if(picked){
  el.innerHTML='<strong></strong><span></span><button aria-label="選択を解除">'+icon('close')+'</button>';
  el.firstChild.textContent=nameOf(picked[0]);el.children[1].textContent=fmt(year)+'　'+area(picked);
  el.lastChild.onclick=()=>{picked=null;details()}
 }
 render()
}
function hit(x,y){
 if(!$('borders').checked)return;
 ctx.save();ctx.resetTransform();let r;
 for(let j=active.length-1;j>=0;j--){
  if(ctx.isPointInPath(path(active[j]),lon+(x-W/2)/k,(y-H/2)/k-lat,'evenodd')){r=active[j];break}
 }
 ctx.restore();return r
}
function magnify(f,x=W/2,y=H/2){
 let nz=clamp(zoom*f,1,45),diff=1/(fit*zoom)-1/(fit*nz);
 lon+=(x-W/2)*diff;lat-=(y-H/2)*diff;zoom=nz;render()
}
const pointers=new Map();
let moved=false,origin;
const point=e=>{const b=map.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
function mid(){
 let [a,b]=pointers.values();if(!b)return [...a,0];
 return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]
}
function unhover(){hover=null;$('tip').hidden=true;render()}
map.onpointerdown=e=>{
 if(e.button!==0)return;
 $('settings').hidden=true;map.setPointerCapture(e.pointerId);
 origin=point(e);pointers.set(e.pointerId,origin);moved=pointers.size>1;unhover();map.style.cursor='grabbing'
};
map.onpointermove=e=>{
 const [x,y]=point(e);
 if(pointers.has(e.pointerId)){
  const [ox,oy,od]=mid();pointers.set(e.pointerId,[x,y]);
  const [nx,ny,nd]=mid();
  if(Math.hypot(origin[0]-x,origin[1]-y)>4)moved=true;
  lon-=(nx-ox)/k;lat+=(ny-oy)/k;
  if(nd&&od)magnify(nd/od,nx,ny);render()
 }else if(!pointers.size&&e.pointerType!=='touch'){
  hover=hit(x,y);map.style.cursor=hover?'pointer':'grab';render();
  let tip=$('tip');tip.hidden=!hover;
  if(hover){tip.textContent=nameOf(hover[0])+' · '+area(hover);tip.style.left=Math.max(3,Math.min(x+15,W-tip.offsetWidth-6))+'px';tip.style.top=(y>48?y-42:y+18)+'px'}
 }
};
map.onpointerup=e=>{
 if(!pointers.delete(e.pointerId))return;
 if(!moved){picked=hit(...point(e));details()}
 map.style.cursor='grab'
};
map.onpointercancel=e=>{pointers.delete(e.pointerId);moved=true};
map.onpointerleave=unhover;
map.onwheel=e=>{e.preventDefault();unhover();magnify(Math.exp(-clamp(e.deltaY,-200,200)*.002),...point(e))};
map.ondblclick=e=>magnify(1.6,...point(e));
$('plus').onclick=()=>magnify(1.45);$('minus').onclick=()=>magnify(1/1.45);
$('globe').onclick=()=>{picked=null;details();focusView(0,0,360,180)};
$('home').onclick=()=>{focusView(73,34,Math.min(220,W/H*111));$('settings').hidden=true};
$('layer').onclick=()=>{$('settings').hidden=!$('settings').hidden};
$('settings').onchange=()=>{if(!$('borders').checked){picked=null;details()}render()};
function fold(c){$('ranking').hidden=c;$('toggle').setAttribute('aria-expanded',!c);render()}
$('toggle').onclick=()=>fold(!$('ranking').hidden);
function ranking(){
 const el=$('ranking');el.replaceChildren();
 for(const r of active.slice(0,5)){
  const btn=document.createElement('button');btn.innerHTML='<em></em><strong></strong><span></span><b></b>';
  btn.children[1].textContent=nameOf(r[0]);btn.children[2].innerHTML=r[3].toLocaleString('ja-JP')+' <small>km²</small>';
  btn.title=nameOf(r[0])+'を表示';btn.style.setProperty('--c',color(r[0]));btn.style.setProperty('--w',r[3]/active[0][3]*100+'%');
  btn.onclick=()=>{if(W<761)fold(true);focusCountry(r)};
  btn.onmouseenter=()=>{hover=r;render()};btn.onmouseleave=unhover;el.append(btn)
 }
}
// Consecutive ordinals keep the transition from 1 BCE to 1 CE free of year zero.
const ord=y=>y<0?y:y-1,yr=i=>i<0?i:i+1;
let span=5423,lo=-3400,hi=2023,timer;
const seek=$('seek');
function ticks(){
 const t=$('ticks');t.replaceChildren();let step=span===5423?500:span===1000?100:10;
 if(t.clientWidth<840)step*=2;
 if(t.clientWidth<490)step*=2;
 // Reserve room for full endpoint years, including the 紀元前 prefix.
 let gap=t.clientWidth/span,edge=t.clientWidth<500?96:112;
 function tick(i,major,txt,cls=''){
  const b=document.createElement('b');b.style.left=(i-lo)*100/span+'%';if(major)b.className='major';t.append(b);
  if(txt){let s=document.createElement('span');s.style.left=b.style.left;s.className=cls;s.textContent=txt;t.append(s)}
 }
 tick(lo,true,fmt(yr(lo)),'start');
 for(let y=Math.ceil(yr(lo)/step*10)*step/10;y<=yr(hi);y+=step/10){
  const i=ord(y||1);if(i<=lo||i>=hi)continue;
  const major=y%step===0;
  tick(i,major,major&&Math.min(i-lo,hi-i)*gap>edge?(y<0?'前'+(-y):y||'西暦1'):'')
 }
 tick(hi,true,fmt(yr(hi)),'end')
}
function windowAt(i){
 lo=clamp(i-Math.floor(span/2),-3400,2023-span);hi=lo+span;
 seek.min=lo;seek.max=hi;ticks();
 for(const btn of $('span').children)btn.setAttribute('aria-pressed',Number(btn.value)===span)
}
function show(y){
 year=clamp(y,-3400,2024)||1;
 const i=ord(year);if(i<lo||i>hi)windowAt(i);
 seek.value=i;seek.setAttribute('aria-valuetext',fmt(year));
 $('track').style.setProperty('--p',((i-lo)/span*100)+'%');
 $('number').textContent=Math.abs(year);
 $('year').setAttribute('aria-label',fmt(year)+'、年を入力');
 $('period').textContent=(year<0?'紀元前':'西暦')+'　/　'+(year<500?'古代':year<1500?'中世':year<1800?'近世':year<1945?'近代':'現代');
 const ch=chapters.filter(c=>year>=c[0]).at(-1);
 $('chapter').textContent='動画で見る · '+ch[2];
 $('video').href='https://www.youtube.com/watch?v=F8136y_gFJ4&t='+ch[3]+'s';
 active=ROWS.filter(r=>year>=r[1]&&year<=r[2]).sort((a,b)=>b[3]-a[3]);
 $('count').textContent=active.length;
 $('prev').disabled=year===-3400;$('next').disabled=year===2024;
 picked=picked&&active.find(r=>r[0]===picked[0]);unhover();ranking();details();
 if(year===2024)pause()
}
function pause(){
 clearInterval(timer);timer=null;$('play').innerHTML='<i>'+icon('play')+'</i>';$('play').setAttribute('aria-label','再生')
}
function run(){
 if(timer)return pause();
 if(year===2024)show(-3400);
 $('play').innerHTML='<i>'+icon('pause')+'</i>';$('play').setAttribute('aria-label','一時停止');
 const speed=Number($('speed').value);
 timer=setInterval(()=>show(yr(ord(year)+Math.max(1,speed/25))),1000/Math.min(speed,25))
}
function step(n){pause();show(yr(ord(year)+n))}
$('play').onclick=run;$('speed').onchange=()=>{if(timer){pause();run()}};
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
for(const b of $('span').children)b.onclick=()=>{span=+b.value;windowAt(ord(year));show(year)};
seek.oninput=()=>{pause();show(yr(+seek.value))};
seek.onpointerdown=pause;
seek.onpointermove=e=>{
 let b=$('track').getBoundingClientRect(),x=clamp(e.clientX-b.left,0,b.width),p=$('preview');
 p.hidden=false;p.style.left=clamp(x,50,b.width-50)+'px';p.textContent=fmt(yr(Math.round(lo+x/b.width*span)))
};
seek.onpointerleave=()=>{$('preview').hidden=true};
seek.onpointerup=()=>{$('preview').hidden=true};
const dialog=$('dialog'),content=$('content');
function openModal(title,html){
 pause();$('settings').hidden=true;unhover();
 dialog.querySelector('h2').textContent=title;content.innerHTML=html;dialog.showModal();content.scrollTop=0
}
$('close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
function item(label,info,fn){
 const b=document.createElement('button');b.className='item';b.textContent=label;let s=document.createElement('span');
 s.textContent=info;b.append(s);b.onclick=()=>{dialog.close();fn()};$('list').append(b)
}
$('year').onclick=()=>{
 openModal('表示する年','<form><select aria-label="紀元"><option value="1">西暦</option><option value="-1">紀元前</option></select><input type="number" min="1" step="1" required aria-label="年"><button>表示</button></form>紀元前3400年 〜 西暦2024年');
 let f=content.firstChild,[era,n]=f.elements;
 era.onchange=()=>n.max=era.value==='1'?2024:3400;era.value=Math.sign(year);era.onchange();n.value=Math.abs(year);n.focus();n.select();
 f.onsubmit=e=>{e.preventDefault();dialog.close();show(Number(n.value)*Number(era.value))}
};
$('chapters').onclick=()=>{
 openModal('時代を選ぶ','動画の流れに沿って、各時代の代表的な年へ移動します。<div id="list"></div>');
 for(let [,y,s,,x,t,w] of chapters)item(s,fmt(y),()=>{
  picked=null;show(y);focusView(x,t,w,w*.39);if(W<761)fold(true)
 })
};
$('search').onclick=()=>{
 openModal('国・王朝を検索','<input id="query" type="search" placeholder="例　モンゴル帝国、ローマ、Japan" aria-label="国名・王朝名"><div id="list"></div>');
 const q=$('query');q.focus();
 function results(){
  const query=q.value.toLowerCase().trim(),found=new Map();
  $('list').replaceChildren();
  for(const r of query?ROWS:active){
   const id=r[0];if(query&&!(nameOf(id)+' '+NAMES[id]).toLowerCase().includes(query))continue;
   let d=found.get(id);
   if(!d){d={r,start:r[1],end:r[2]};found.set(id,d)}
   d.start=Math.min(d.start,r[1]);d.end=Math.max(d.end,r[2]);
   if(r[1]<=year&&r[2]>=year||!(d.r[1]<=year&&d.r[2]>=year)&&r[3]>d.r[3])d.r=r
  }
  for(let {r,start,end} of found.values()){
   const now=r[1]<=year&&r[2]>=year;
   item(nameOf(r[0]),now?fmt(year):fmt(start)+'〜'+fmt(end),()=>{
    if(!now)show(r[1]||1);if(W<761)fold(true);$('borders').checked=true;focusCountry(r)
   })
  }
  if(!found.size)$('list').textContent='見つかりません。英語名や短い語句でも検索できます。'
 }
 q.oninput=results;results()
};
$('help').onclick=()=>openModal('使い方と出典',`
<p>下のバーを動かすか、左上の年を押して年代を選びます。「100年」「1000年」で目盛りを細かくできます。左右キーで1年、Shiftと左右キーで10年、スペースで再生・停止できます。</p>
<p>地図をドラッグして移動し、ホイールやピンチで拡大します。地図や面積順位の国を押すと詳細が開きます。検索では、表示年に存在しない国は収録面積が最大となる期間の初年に移動します。</p>
<p>参考動画　<a href="https://www.youtube.com/watch?v=F8136y_gFJ4" target="_blank" rel="noopener">ジオマニア「世界地図でたどる5400年」</a>。動画リンクは関連する章の開始時刻です。年と章の対応、時代区分は目安です。</p>
<p>国境と面積　<a href="https://github.com/Seshat-Global-History-Databank/cliopatria" target="_blank" rel="noopener">Cliopatria</a>（Bennett ほか、Seshat Global History Databank、<a href="https://doi.org/10.1038/s41597-025-04516-9" target="_blank" rel="noopener">Scientific Data, 2025</a>）。<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>。上位の政治体を抽出し、座標を丸めて圧縮、国名の一部を日本語に翻訳しました。</p>
<p>国境は推定で、収録間隔は地域・時代で異なります。同じ境界が複数年続くことがあります。灰色の陸地はその年の表示データがない地域です。国数には都市国家群なども含みます。面積は原資料に基づく概算です。特定の領有権を示すものではありません。</p>
<p>地形　<a href="https://www.naturalearthdata.com/downloads/50m-raster-data/50m-shaded-relief/" target="_blank" rel="noopener">Natural Earth, Shaded Relief Basic</a> を加工。正距円筒図法のため高緯度ほど面積が大きく見えます。</p>`);
document.addEventListener('keydown',e=>{
 if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT')return;
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step((e.key==='ArrowLeft'?-1:1)*(e.shiftKey?10:1))}
 if(e.code==='Space'&&!e.repeat&&(!e.target.closest('button,input[type=checkbox]')||e.target.closest('#play'))){e.preventDefault();run()}
 if(e.key==='Escape'){$('settings').hidden=true;picked=null;details()}
});
window.addEventListener('resize',()=>{resize();ticks()});
img.onload=render;img.onerror=()=>{$('loading').textContent='地形を読み込めません。ファイル一式を同じフォルダに展開してください。'};
img.src='./earth.webp';
resize();windowAt(ord(year));show(year);

