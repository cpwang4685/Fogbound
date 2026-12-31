'use strict';
const journal=$('journal'),chart=$('chart'),weatherNames={clear:'晴夜',fog:'海雾',rain:'夜雨',snow:'极光飞雪'};
const archive=stored('atlas-v1',{read:[],found:[],seen:[],sky:'clear',reply:''});
const {read,found,seen}=archive;
const sideSessions=[];
let secretIndex=0;
function saveLog(){
  if(!storeJSON('atlas-v1',archive))$('logbook').title='本地存储不可用，日志只在本次打开时保留'
}
const ready=i=>canSail(i,best,read,found);
const unread=i=>best[i]&&!read[i];
const unsealed=i=>ready(i)&&(archive.sky===coves[i].sky||seen[i]||found[i]);
const atlasLocation=(x,y)=>'left:'+x/10+'%;top:'+y/5+'%';
const position=(x,smooth=true)=>{
  const pane=$('mapScroll');
  pane.scrollTo({left:x*chart.clientWidth/1000-pane.clientWidth/2,behavior:running&&smooth?'smooth':'instant'})
};
function updateInbox(){
  $('inbox').hidden=mode!=='story'||!best[index];
  $('inbox').textContent=read[index]?'重读来信':'✉ 拆信';
  const count=letters.filter((_,i)=>unread(i)).length;
  $('logbook').textContent='✉ 航海日志'+(count?' · '+count:'')
}
function showAtlas(){
  sound.weather(archive.sky);
  refreshChart();
  const next=levels.findIndex((_,i)=>!best[i]);
  position(ports[moves.length&&!result.win?index:next===-1?17:next][0],false)
}
function mission(){
  const task=(text,label,fn)=>{
    $('objective').textContent=text;
    $('pursue').textContent=label;
    $('pursue').onclick=fn
  };
  const next=levels.findIndex((_,i)=>!best[i]);
  if(next===0&&!best.some(Boolean))return task('旧邮差寄出了十九封信。十八封随船归来，最后一封的信封上只画着一盏灯。','从 01 出航 →',()=>sail(0));
  const target=coves.findIndex((_,i)=>!found[i]&&ready(i));
  if(target!==-1){
    const c=coves[target];
    if(unsealed(target))return task(c.place+' 亮起了金色信号。点击海图上的菱形标记，进入隐藏航线。','查看信号',()=>inspect(target));
    return task(c.place+' 的两条线索已齐。试试改变海图天气。','查看线索',()=>inspect(target))
  }
  const waiting=letters.findIndex((_,i)=>unread(i));
  if(waiting>=0)return task('收到来自「'+levels[waiting].name+'」的信。信里也许藏着地图上没画出的航线。','拆开来信',()=>readLetter(waiting));
  if(next>=0)return task(found[3]?'旧邮局的灯已经亮起，还有船在海上。':'点击海图上的编号出航，读信寻找旧邮船、钟楼和鲸背礁。','前往 '+formatLevel(next)+' →',()=>sail(next));
  task(archive.reply?'邮筒里留着你写给下一任守灯人的回信。':'十八条航程，三件遗物，最后一封信终于送达。','第十九封信',()=>readDiscovery(3))
}
function refreshChart(){
  chart.dataset.sky=archive.sky;
  chart.classList.toggle('homecoming',!!found[3]);
  for(const el of $('conditions').children)el.setAttribute('aria-pressed',el.dataset.sky===archive.sky);
  const first=levels.findIndex((_,i)=>!best[i]);
  chart.querySelectorAll('.port').forEach((el,i)=>{
    el.classList.toggle('passed',!!best[i]);
    el.classList.toggle('selected',i===first);
    el.toggleAttribute('data-mail',!!unread(i));
    el.toggleAttribute('data-star',!!best[i]&&perfect(i));
    el.title=formatLevel(i)+' · '+levels[i].name+(best[i]?' · 最佳 '+best[i]+' 步':'')+(unread(i)?' · 未读来信':'');
    el.setAttribute('aria-label',el.title)
  });
  chart.querySelectorAll('.lane').forEach((el,i)=>el.classList.toggle('lit',!!best[i]&&!!best[i+1]));
  coves.forEach((c,i)=>{
    const el=$('signal'+i);
    el.hidden=!found[i]&&!ready(i)&&!(i<3&&c.need.some(k=>read[k]));
    el.className='signal'+(found[i]?' found':unsealed(i)?' ready':'');
    el.textContent=found[i]?'✓':unsealed(i)?'◆':'?';
    el.title=found[i]?c.item:unsealed(i)?c.name:'尚未确认的信号';
    el.setAttribute('aria-label',el.title);
    $('site'+i).classList.toggle('awake',!!found[i]||!!unsealed(i));
    $('site'+i).style.opacity=i===3&&!ready(i)?0:''
  });
  $('progress').textContent='航程 '+levels.filter((_,i)=>best[i]).length+'/18　 已读 '+read.filter(Boolean).length+'/18　 遗物 '+found.slice(0,3).filter(Boolean).length+'/3'+(found[3]?'　✦ 终章':'');
  updateInbox();mission()
}
function sail(i){
  journal.close();
  if(mode==='story'){
    if(index!==i)load(i);
    return
  }
  if(index!==i){storyMoves=[];index=i}
  switchMode('story')
}
function startSecret(){
  const c=coves[secretIndex];
  localBest=found[secretIndex];
  $('sideName').textContent='隐藏航线 · '+c.place;
  startBoard(hiddenLevels[secretIndex],analyze(hiddenLevels[secretIndex]),'夜邮支线 · '+weatherNames[c.sky],sideSessions[secretIndex]||[])
}
function enterSecret(i){
  journal.close();
  if(mode!=='atlas')switchMode('atlas');
  if(!unsealed(i))return;
  secretIndex=i;seen[i]=true;saveLog();
  switchMode('side')
}
function recordDiscovery(){
  found[secretIndex]=Math.min(found[secretIndex]??Infinity,moves.length);saveLog()
}
function locate(i){
  journal.close();
  switchMode('atlas');
  position(coves[i].x);
  for(const el of chart.querySelectorAll('.signal'))el.classList.remove('focused');
  $('signal'+i).classList.add('focused');
  $('signal'+i).focus({preventScroll:true})
}
function page(title,body,actions=[]){
  $('journalTitle').textContent=title;
  $('pages').innerHTML=body;
  const row=document.createElement('div');
  row.className='pageActions';
  actions.forEach(([label,fn],i)=>{
    const button=document.createElement('button');
    button.textContent=label;
    if(i===actions.length-1)button.className='primary';
    button.onclick=fn;row.append(button)
  });
  $('pages').append(row);
  if(!journal.open)journal.showModal();
  journal.scrollTop=0;
  $('journalClose').focus({preventScroll:true})
}
function readLetter(i){
  if(!best[i])return;
  const [name,author,body,clue]=letters[i],site=coves.findIndex(c=>c.need.includes(i));
  if(!read[i])sound.signal(1,false);
  read[i]=true;saveLog();refreshChart();
  const actions=[['所有来信',openBook]];
  if(site>=0&&(site<3||ready(3)))actions.push(['海图定位',()=>locate(site)]);
  if(i<17)actions.push(['出航 '+formatLevel(i+1),()=>sail(i+1)]);
  page('来信 '+formatLevel(i)+'  /  '+levels[i].name,`<article class="letter"><span class="stamp">白沙夜邮</span><small>${author}</small><h3>${name}</h3><p>${body}</p></article>`+(clue?'<p class="clue">线索 · '+clue+'</p>':''),actions)
}
function inspect(i){
  const c=coves[i];
  if(found[i])return readDiscovery(i);
  const actions=[['航海日志',openBook]];
  let info='';
  if(i===3&&!ready(3)){
    info='<p>三件遗物要一起用。找回它们，再读完第 18 封来信。</p>'
  }else{
    info=c.need.map(k=>'<p class="clue">'+formatLevel(k)+'　'+(read[k]?letters[k][3]||'三件遗物指向白沙旧邮局。':'尚缺来自「'+levels[k].name+'」的信')+'</p>').join('')
  }
  const k=c.need.find(id=>!read[id]);
  if(k!==undefined)actions.push([best[k]?'拆开 '+formatLevel(k):'出航 '+formatLevel(k),()=>best[k]?readLetter(k):sail(k)]);
  else if(unsealed(i))actions.push(['驶入隐藏航线 →',()=>enterSecret(i)]);
  else if(ready(i))actions.push(['返回海图调天气',()=>locate(i)]);
  const help=unsealed(i)?'已捕捉信号 · '+hiddenLevels[i].m.length+' 面镜子':ready(i)?'请在海图切换到「'+weatherNames[c.sky]+'」。':'顺着来信寻找剩下的线索。';
  page('海图调查',`<h3>${i===3&&!ready(i)?'未标记的水域':c.place}</h3>${info}<p>${help}</p>`,actions)
}
function readDiscovery(i){
  if(!found[i])return;
  const c=coves[i],final=i===3;
  const actions=[['航海日志',openBook],['重航',()=>{
    sideSessions[i]=[];
    if(mode==='side'&&secretIndex===i){journal.close();startSecret()}
    else enterSecret(i)
  }]];
  if(!final)actions.push(['回到海图',()=>{journal.close();switchMode('atlas')}]);
  else actions.push(['封存回信',()=>{
    archive.reply=$('reply').value.trim();saveLog();journal.close();switchMode('atlas');refreshChart();
    if(archive.reply)$('objective').textContent='「'+archive.reply+'」　—— 留给下一任守灯人'
  }]);
  page(final?'终章 · 白沙旧邮局':'遗物 · '+c.name,`<article class="letter"><small>夜航日志　/　最佳 ${found[i]} 步</small><h3>${c.item}</h3><p>${c.note}</p></article>`+
    (final?'<p>天快亮了。给下一任守灯人留句话吧。</p><textarea id="reply" maxlength="80" class="reply" placeholder="只保存在本机，可留空" aria-label="回信"></textarea>':''),actions);
  if(final)$('reply').value=archive.reply
}
function openBook(){
  const groups=chapters.map((title,j)=>`<small>${title}　/　${['风帆湾','星门海峡','鲸落群岛'][j]}</small><div class="bookGrid">`+
    letters.slice(j*6,j*6+6).map((letter,n)=>{
      const i=j*6+n;
      return `<button data-letter="${i}" class="${unread(i)?'fresh':best[i]?'':'quiet'}">${formatLevel(i)} ${unread(i)?'✉ 未读':read[i]?letter[0]:levels[i].name}</button>`
    }).join('')+'</div>').join('');
  const relics=coves.map((c,i)=>`<button data-cove="${i}" class="${found[i]||ready(i)?'fresh':''}">${found[i]?c.item:ready(i)?'◆ 待探索':i===3?'终章 · 未开启':'线索 '+c.need.filter(k=>read[k]).length+'/2'}</button>`).join('');
  page('航海日志 · 第十九封信','<p>点击来信重读，或选择尚未收到的信，前往对应航线。</p>'+groups+'<small>遗物与终章　/　点击查看缺少的线索</small><div class="bookGrid">'+relics+'</div>',[['世界海图',()=>{journal.close();switchMode('atlas')}]]);
  for(const el of $('pages').querySelectorAll('[data-letter]')){
    const k=+el.dataset.letter;
    el.onclick=()=>best[k]?readLetter(k):sail(k)
  }
  for(const el of $('pages').querySelectorAll('[data-cove]'))el.onclick=()=>inspect(+el.dataset.cove)
}
chart.innerHTML=chartArtwork();
ports.forEach(([x,y],i)=>{
  const el=document.createElement('button');
  el.className='port';el.style.cssText=atlasLocation(x,y);el.textContent=formatLevel(i);
  el.onclick=()=>sail(i);
  chart.append(el)
});
coves.forEach((c,i)=>{
  const el=document.createElement('button');
  el.style.cssText=atlasLocation(c.x,c.y+42);el.id='signal'+i;
  el.onclick=()=>inspect(i);chart.append(el)
});
Object.entries(weatherNames).forEach(([sky,name])=>{
  const el=document.createElement('button');el.textContent=name;el.dataset.sky=sky;
  el.onclick=()=>{
    archive.sky=sky;saveLog();sound.weather(sky);refreshChart();
    const i=coves.findIndex((c,j)=>c.sky===sky&&ready(j)&&!found[j]);
    if(i>=0){position(coves[i].x);sound.signal(1,false)}
  };
  $('conditions').append(el)
});
[...$('regions').children].forEach((el,i)=>el.onclick=()=>position(165+335*i));
$('logbook').onclick=openBook;
$('inbox').onclick=()=>readLetter(index);
$('journalClose').onclick=()=>journal.close();
$('returnMap').onclick=()=>switchMode('atlas');
load(0);switchMode('atlas');
