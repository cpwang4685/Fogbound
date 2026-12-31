'use strict';
const $=id=>document.getElementById(id), canvas=document.querySelector('canvas');
let ctx=canvas.getContext('2d');
ctx.scale(2,2);
const X=x=>200+82*x,Y=y=>210+72*y, pos=k=>[X(Math.floor(k/10)),Y(k%10)];
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function dot(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function shape(points,c,w=0){
 ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);
 if(w){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}
}
function glow(x,y,r,c){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)
}
function gradient(y,h,...colors){
 const g=ctx.createLinearGradient(0,y,0,y+h);
 colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));rect(0,y,1000,h,g)
}
function local(x,y,fn){ctx.save();ctx.translate(x,y);fn();ctx.restore()}
let seed=319;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function lighthouse(){
 shape([[0,379],[32,401],[68,485],[126,474],[168,529],[195,549],[0,570]],'#091628');
 shape([[0,447],[70,472],[130,474],[163,518],[101,503],[44,541],[0,534]],'#264359');
 shape([[0,472],[43,491],[75,484],[47,548],[0,564]],'#10273a');
 local(98,354,()=>{
   shape([[-18,18],[18,18],[31,126],[-32,126]],'#8da8ab');
   shape([[-18,18],[4,18],[8,126],[-32,126]],'#efd6ae');
   for(const y of [38,89]){
     const a=16+y*.12;
     shape([[-a,y],[a,y],[a+3,y+21],[-a-3,y+21]],'#b54743');
     shape([[-a,y],[4,y],[6,y+21],[-a-3,y+21]],'#ed7956')
   }
   rect(-7,66,9,15,'#253047');rect(-6,67,6,11,'#ffc86d');
   rect(-31,15,62,7,'#101f34');rect(-21,-18,42,32,'#ffc675');
   rect(-17,-15,34,27,'#fff7c3');
   for(let x of [-22,-11,10,20])rect(x,-18,3,33,'#493345');
   rect(-2,-50,3,19,'#102239');dot(0,-50,3,'#f9a56b');
   shape([[-30,-17],[0,-39],[30,-17]],'#ad4145');shape([[-30,-17],[0,-39],[7,-17]],'#fc8960');
   rect(-29,-20,58,5,'#11233c');
   glow(0,0,83,'#ffbc4eaa');dot(0,0,9,'#fffce3')
 });
}
function boat(win){
 glow(0,0,62,win?'#ffcc62ba':'#69e4e744');
 rect(-3,-48,3,51,'#122338');
 shape([[1,-45],[26,-38+Math.sin(seconds*5)*2],[1,-32]],'#ff7956');
 shape([[-6,-37],[-6,-4],[-31,-4]],'#ffe6b2');
 shape([[2,-29],[23,-4],[2,-4]],'#ec986a');
 shape([[-38,0],[37,0],[23,17],[-23,17]],'#983f38');
 shape([[-38,0],[37,0],[30,8],[-32,8]],'#ff9957');
 rect(-38,-2,76,4,'#fff0bc');rect(-35,17,74,2,'#94d6de');rect(-21,22,53,2,'#6e9fab');
 for(let x of [-15,0,15])dot(x,8,3,'#293348')
}
function buoy(on){
 glow(0,0,42,on?'#ffcf55ce':'#54efef66');
 shape([[-14,8],[14,8],[9,16],[-9,16]],'#f27e4d');rect(-17,6,34,4,'#fff3c9');
 dot(0,-2,12,'#102a43');dot(0,-2,9,on?'#ffbd50':'#7ff0ed');dot(0,-2,6,on?'#fffcd8':'#1f5166');
 rect(-19,17,38,2,'#97d4da')
}
function rock(){
 shape([[-30,16],[-17,-10],[-9,-8],[4,-24],[17,-17],[28,16]],'#0a1b31');
 shape([[-24,6],[-17,-10],[-9,-8],[4,-24],[17,-17],[5,-17],[-6,7],[-15,-4]],'#7191a6');
 shape([[6,-15],[16,-12],[25,11],[12,6]],'#28445d');rect(-31,15,61,2,'#74acbc')
}
const linkedColors=['#ff96b6','#a5ef94'];
function linkIndex(k){return l.links?.findIndex(pair=>pair.includes(k))??-1}
function ring(r,color,w=2){
 ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()
}
function portal(k){
 const active=result.paths.some(p=>p.some(([x,y])=>x*10+y===k&&y>=0&&y<5));
 glow(0,0,44,active?'#c695ffba':'#9172ff55');
 dot(0,0,25,'#1b1942');ring(24,'#d4a6ff',3);
 ctx.rotate(seconds*(active?1.7:.65));
 for(let i=0;i<3;i++){
   ctx.rotate(Math.PI*2/3);
   ctx.beginPath();ctx.arc(4,0,13,0,Math.PI*1.35);
   ctx.strokeStyle=active?'#f4d6ff':'#a383ec';ctx.lineWidth=3;ctx.stroke();
   dot(24,0,3.4,'#fff5ff')
 }
 dot(0,0,5,active?'#ffe698':'#a898ff')
}
function mirror(k){
 const split=l.split?.includes(k),link=linkIndex(k);
 const color=split?'#ffb65b':linkedColors[link]||'#7096a6';
 dot(0,3,30,'#03132499');
 dot(0,0,28,color);dot(0,0,split||link>=0?25:26,'#0b2036');dot(0,0,22,split?'#553324':'#22425b');
 if(split){
   for(let j=0;j<4;j++){
     shape([[-4,-17],[0,-22],[4,-17]],'#ffe2a6',2.4);
     ctx.rotate(Math.PI/2)
   }
 }
 ctx.save();
 const angle=slash.has(k)?-Math.PI/4:Math.PI/4;
 let a=angle;
 if(rotation?.keys.includes(k)){
   const f=Math.min(1,(seconds-rotation.at)/.21);
   a=angle*(1-2*(1-f)**3)
 }
 ctx.rotate(a);
 rect(-24,-5,48,10,'#0b1f36');rect(-23,-4,46,8,split?'#ec9042':'#60cfe7');rect(-23,-4,46,4,split?'#fff0ba':'#e4ffff');
 for(let x of [-24,24])rect(x-2,-6,5,12,'#ffd080');
 if(split)shape([[-9,0],[0,-8],[9,0],[0,8]],'#fff4cd');
 ctx.restore();
 if(link>=0){
   dot(-19,-19,11,'#0a1e32');dot(-19,-19,9.8,color);
   ctx.fillStyle='#0b1f36';ctx.font='bold 14px Arial';ctx.textAlign='center';
   ctx.fillText('AB'[link],-19,-14)
 }
}
let mode="story", activeSolver, localBest;
let index,l,slash,moves,result,highlight,best=[];
try{best=JSON.parse(localStorage.getItem('fogbound-best-v1'))||[]}catch{}
const sound=setupSound($('sound'));
const atmosphere=createAtmosphere(),headland=layer(lighthouse);
let running=preference('motion',matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'on')==='on';
let seconds=0,lastTime=0,frameId,rotation,winAt,points,weather;
const picker=$('weather');
picker.value=preference('weather','auto');
if(!picker.value)picker.value='auto';
function setWeather(){
 const auto=picker.value==='auto';
 const home=mode==='story'&&index%6===5&&result.win;
 const sky=mode==='side'?coves[secretIndex].sky:mode==='story'?itinerary[index]:mode==='endless'?['clear','fog','rain','snow'][voyage.number%4]:'clear';
 weather=auto?(home?'clear':sky):picker.value;
 $('forecast').textContent=(auto?'自动 · ':'')+palettes[weather].name;
 atmosphere.change(weather,seconds,running);sound.weather(weather);
}
picker.onchange=()=>{remember('weather',picker.value);setWeather();draw()};
function syncMotion(){
 $('motion').setAttribute('aria-pressed',running);
 $('motion').title=running?'暂停动态效果':'开启动画';
 cancelAnimationFrame(frameId);lastTime=0;
 if(mode==='atlas'){$('chart').classList.toggle('still',!running);return}
 if(!running){rotation=null;winAt=null;atmosphere.finish()}
 draw();
 if(running&&!document.hidden)frameId=requestAnimationFrame(tick)
}
$('motion').onclick=()=>{
 running=!running;remember('motion',running?'on':'off');syncMotion()
};
document.addEventListener('visibilitychange',syncMotion);
function tick(ms){
 if(ms-lastTime>=1000/30-1){
   if(lastTime)seconds+=Math.min((ms-lastTime)/1000,.1);
   lastTime=ms;draw()
 }
 frameId=requestAnimationFrame(tick)
}
function wake(x,y,width,color){
 for(let i=0;i<7;i++){
   const f=(seconds*.57+i/7)%1;
   ctx.globalAlpha=.46*(1-f);
   rect(x+Math.sin(i*3+seconds*2)*width*.32-width*.36,y+f*28,width*.72,1.7,color)
 }
 ctx.globalAlpha=1
}
function beam(points){
 ctx.lineJoin='round';ctx.lineCap='round';
 shape(points,'#ff9e1e1f',24);shape(points,'#ffb32644',14);shape(points,'#ffbb40',6);shape(points,'#fffadd',2.7);
 let offset=seconds*138;
 for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[u,v]=points[i];
   const size=Math.hypot(u-x,v-y);
   const d=((offset%212)+212)%212;
   if(d<size){
     const px=x+(u-x)*d/size,py=y+(v-y)*d/size;
     glow(px,py,18,'#fff4a7ad');dot(px,py,3.4,'#fffdeb')
   }
   offset-=size
 }
 glow(...points.at(-1),24,'#ffbf42ca');
 glow(98,354,65+Math.sin(seconds*2.35)*13,'#ffbc4ec7');
 dot(98,354,8,'#fffde4');
}
function celebration(row){
 const age=seconds-winAt;
 if(winAt===null||age>3)return;
 for(let i=0;i<54;i++){
   const t=age-i%12*.06;
   if(t<0||t>2)continue;
   const x=X(9)-10+Math.sin(i*13)*t*(i%3?42:97);
   const y=Y(row)-17-(50+i%9*15)*t+50*t*t;
   ctx.globalAlpha=Math.sin(Math.PI*t/2);
   glow(x,y,9,'#ffbf4aaf');dot(x,y,1.7,'#fffac8')
 }
 ctx.globalAlpha=1;
}
function draw(){
 const {lit,reached}=result;
 const swell=atmosphere.paint(seconds);
 if(mode==="side")drawStoryHorizon(secretIndex,seconds,result.win);
 ctx.drawImage(headland,0,0,1000,570);
 for(const k of l.rocks)wake(X(Math.floor(k/10)),Y(k%10)+14,52,'#92cee9');
 for(const k of l.b){
   const [x,y]=pos(k);
   wake(x,y+15,34,lit.has(k)?'#ffc24e':'#79ebfa')
 }
 for(const y of boats(l))wake(X(9),Y(y)+18,75,reached.has(y)?'#ffd989':'#abddea');
 for(const path of points)beam(path);
 for(const k of l.portal||[])local(...pos(k),()=>portal(k));
 for(const k of l.rocks)local(...pos(k),rock);
 for(const k of l.b)local(...pos(k),()=>{
   ctx.translate(0,Math.sin(seconds*2.2+k)*2.3*swell);
   ctx.rotate(Math.sin(seconds*2+k)*.05*swell);buoy(lit.has(k))
 });
 for(const k of l.m)local(...pos(k),()=>mirror(k));
 for(const row of boats(l))local(X(9),Y(row),()=>{
   ctx.translate(0,(Math.sin(seconds*1.68+row)*2.9+Math.sin(seconds*2.4))*swell);
   ctx.rotate(Math.sin(seconds*1.68+.9+row)*.043*swell);boat(reached.has(row))
 });
 if(highlight!=null){
   ctx.beginPath();ctx.arc(...pos(highlight),34+Math.sin(seconds*4),0,2*Math.PI);ctx.strokeStyle='#ffdc75';ctx.lineWidth=3;ctx.stroke()
 }
 for(const row of boats(l))celebration(row)
}
const chapters=['初航','星门','分光'];
const reports=[], chapterSize=6;
const formatLevel=i=>String(i+1).padStart(2,'0');
function chapter(i){return Math.floor(i/chapterSize)}
function report(i){return reports[i]??=analyze(levels[i])}
function perfect(i){return best[i]===report(i).par}
function status(){
 let count=0;
 for(let i=0;i<levels.length;i++)if(best[i]&&perfect(i))count++;
 $('medals').textContent='★ '+count+' / '+levels.length;
 document.querySelectorAll('#chapters button').forEach((el,i)=>{
   el.setAttribute('aria-pressed',chapter(index)===i)
 });
 document.querySelectorAll('nav button').forEach((el,j)=>{
   const i=chapter(index)*chapterSize+j;
   const star=best[i]&&perfect(i);
   el.textContent=formatLevel(i);
   el.className=(index===i?'active':best[i]?'done':'')+(star?' star':'');
   el.title=levels[i].name+(best[i]?' · 最佳 '+best[i]+' 步':'')+(star?' · 金星':'');
   el.setAttribute('aria-label','第 '+(i+1)+' 关 '+el.title);
   el.setAttribute('aria-current',i===index?'step':'false')
 })
}
function tip(){
 if(result.win){
   const award=moves.length===activeSolver.par?'★ 最短航线！':'引航成功！';
   if(mode==='side')return award+(secretIndex===3?'铁柜打开了，快拆开最后一封信。':'已寻回「'+coves[secretIndex].item+'」。');
   if(mode==='trial')return award+'试玩完成，可以返回编辑。';
   if(mode==='endless')return award+'向下一片海域出发吧。';
   if(levels.every((_,i)=>best[i]))return award+'全部船只已平安归港。';
   return award+(index%6===5?'本章完成，准备驶入下一片海域。':'所有浮标与船只都已收到灯光。')
 }
 if(highlight!=null)return '试着转动金圈里的镜子，还需 '+activeSolver.nearest(slash).distance+' 步。';
 if(mode==='story'&&(index===6||index===7))return '光从另一座紫色星门穿出，前进方向不变。';
 if(mode==='story'&&(index===8||index===9))return '点击带字母的镜子，同字母的两面镜子会一起转动。';
 if(mode==='story'&&index===12)return '橙色分光镜让光同时直行和转弯。把两艘船都照亮吧。';
 if(result.arrived)return '船只已收到光，还需让所有浮标同时亮起。';
 if(l.extra?.length)return '用分光镜同时照亮全部浮标和 '+boats(l).length+' 艘船。';
 if(l.portal?.length)return '光线穿过星门后，方向不变。';
 if(l.links?.length)return '同字母的两面镜子会同时转动。';
 return result.lit.size===l.b.length?'浮标已全部点亮，把光引向小船吧。':'点击圆镜转向，让光穿过所有浮标，照到小船。'
}
function render(action){
 const previous=result;
 result=trace(l,slash);
 if(!previous||previous.win!==result.win||!action)setWeather();
 const {paths,lit,win,reached}=result;
 points=paths.map(path=>path.map(([x,y])=>[x<0?98:X(x),Math.max(170,Math.min(557,Y(y)))]));
 if(action){
   const added=[...lit].filter(k=>!previous.lit.has(k));
   sound.turn(action==='undo');sound.signal(added.length,win);
   if(win&&running)winAt=seconds
 }
 if(!win)winAt=null;
 draw();
 if(mode==='editor')return;
 if(win&&mode!=='story'){
   localBest=Math.min(localBest??Infinity,moves.length);
   if(mode==='endless')recordVoyage();
   if(mode==='side')recordDiscovery()
 }
 if(win&&mode==='story'){
   best[index]=Math.min(best[index]??Infinity,moves.length);
   try{localStorage.setItem('fogbound-best-v1',JSON.stringify(best))}catch{}
 }
 status();
 updateInbox();
 [...$('mirrors').children].forEach((el,i)=>{
   const k=l.m[i],link=linkIndex(k);
   const type=l.split?.includes(k)?'分光镜':link>=0?'联动镜 '+ 'AB'[link]:'圆镜';
   el.setAttribute('aria-label',type+' '+(i+1)+(slash.has(k)?' 右上倾斜':' 右下倾斜'));
   el.disabled=win
 });
 const targets=boats(l);
 const stats=[
   ['浮标',lit.size+'/'+l.b.length],
   ...(l.extra?.length?[['船只',targets.filter(y=>reached.has(y)).length+'/'+targets.length]]:[]),
   ['步数',moves.length],['最佳',(mode==='story'?best[index]:localBest)||'—'],['★ 目标',activeSolver.par]
 ];
 $('stats').innerHTML=stats.map(([label,v])=>'<span>'+label+' <strong>'+v+'</strong></span>').join('');
 $('tip').textContent=tip();
 $('undo').disabled=$('reset').disabled=!moves.length;
 $('hint').hidden=win;$('next').hidden=!win;
 $('next').textContent=mode==='side'?(secretIndex===3?'拆开信封':'查看遗物'):mode==='trial'?'返回编辑':mode==='endless'?'下一关 →':index===levels.length-1?'海图 →':index%6===5?'下一章 →':'下一关 →'
}
function rotate(k,undo=false){
 highlight=null;
 turn(l,slash,k);
 if(!undo)moves.push(k);
 rotation=running?{keys:groupOf(l,k),at:seconds}:null;
 render(undo?'undo':'turn')
}
function load(i){
 index=i;
 startBoard(levels[i],report(i),chapters[chapter(i)]+' · '+formatLevel(i)+' / '+levels.length);
}
function startBoard(board,solver,subtitle,resume=[]){
 l=board;activeSolver=solver;slash=new Set(l.s);moves=resume.slice();highlight=null;rotation=null;winAt=null;
 for(const k of moves)turn(l,slash,k);
 $('level').textContent=l.name||'未命名航线';
 $('num').textContent=subtitle;
 $('mirrors').replaceChildren();
 if(mode!=='editor')for(const k of l.m){
   const el=document.createElement('button'),[x,y]=pos(k);
   el.className='mirror';el.style.left=x/10+'%';el.style.top=y/5.7+'%';
   el.onclick=()=>rotate(k);
   $('mirrors').append(el)
 }
 render()
}
chapters.forEach((name,i)=>{
 const btn=document.createElement('button');btn.textContent=['Ⅰ','Ⅱ','Ⅲ'][i]+' '+name;
 btn.onclick=()=>{if(chapter(index)!==i)load(i*chapterSize)};
 $('chapters').append(btn)
});
for(let j=0;j<chapterSize;j++){
 const btn=document.createElement('button');
 btn.onclick=()=>{const i=chapter(index)*chapterSize+j;if(index!==i)load(i)};
 document.querySelector('nav').append(btn)
}
$('reset').onclick=()=>startBoard(l,activeSolver,$('num').textContent);
$('undo').onclick=()=>{if(moves.length)rotate(moves.pop(),true)};
$('next').onclick=()=>{
 if(mode==='side')readDiscovery(secretIndex);
 else if(mode==='trial')switchMode('editor');
 else if(mode==='endless')nextVoyage();
 else if(index===levels.length-1)switchMode('atlas');
 else load(index+1)
};
$('hint').onclick=()=>{highlight=activeSolver.nearest(slash).hint;render()};
$('manual').onclick=()=>$('guide').showModal();
$('guide').onclick=e=>{if(e.target===$('guide'))$('guide').close()};

