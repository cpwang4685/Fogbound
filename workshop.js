'use strict';

function stored(key,fallback){
  try{return JSON.parse(preference(key,'null'))??fallback}catch{return fallback}
}
function storeJSON(key,value){
  try{localStorage.setItem('fogbound-'+key,JSON.stringify(value));return true}catch{return false}
}
const clone=value=>JSON.parse(JSON.stringify(value));
const randomCode=()=>1+Math.floor(Math.random()*999999999);
let voyage=stored('voyage-v1',{number:randomCode(),tier:0,streak:0,record:0,solved:false});
let voyageMoves=[],storyMoves=[],sourceBoard=levels[0];

function showStreak(){
  $('streak').textContent='连胜 '+voyage.streak+'　纪录 '+voyage.record;
  $('skip').textContent=voyage.solved?'下一关 →':'换一关';
  storeJSON('voyage-v1',voyage)
}
function recordVoyage(){
  if(!voyage.solved){
    voyage.solved=true;
    voyage.streak++;
    voyage.record=Math.max(voyage.record,voyage.streak)
  }
  voyage.best=localBest;
  showStreak()
}
function openVoyage(){
  const {number,tier}=voyage;
  const {level,solver}=makeVoyage(number,tier);
  $('tier').selectedIndex=tier;
  $('code').value=number;
  localBest=voyage.best;
  showStreak();
  startBoard(level,solver,difficulties[tier]+' · '+number,voyageMoves)
}
function changeVoyage(number,tier,advance=false){
  if(number===voyage.number&&tier===voyage.tier)return;
  const streak=advance&&voyage.solved?voyage.streak:0;
  voyage={number,tier,streak,record:voyage.record,solved:false};
  voyageMoves=[];
  openVoyage()
}
function nextVoyage(){
  changeVoyage(voyage.number%999999999+1,voyage.tier,true)
}
$('skip').onclick=()=>voyage.solved?nextVoyage():changeVoyage(randomCode(),voyage.tier);
$('tier').onchange=()=>changeVoyage(voyage.number,$('tier').selectedIndex);
$('go').onsubmit=e=>{
  e.preventDefault();
  changeVoyage($('code').valueAsNumber,voyage.tier)
};

function switchMode(next){
  if(next===mode)return;
  if(mode==='story'||mode==='endless'){
    sourceBoard=l;
    if(mode==='story')storyMoves=moves.slice();
    else voyageMoves=moves.slice()
  }
  if(mode==='side')sideSessions[secretIndex]=moves.slice();
  const fromMap=mode==='atlas';
  mode=next;
  $('gameShell').hidden=mode==='atlas';
  $('atlas').hidden=mode!=='atlas';
  (mode==='atlas'?$('chartTools'):document.querySelector('#gameShell section')).append($('tools'));
  for(const id of ['story','endless','editor','trial','side'])$(id).hidden=mode!==id;
  for(const el of $('modes').children){
    el.setAttribute('aria-pressed',el.dataset.mode===(mode==='trial'?'editor':mode==='side'?'atlas':mode))
  }
  const editing=mode==='editor';
  $('workbench').hidden=$('cells').hidden=!editing;
  document.querySelector('footer').hidden=editing;
  if(mode==='atlas'){showAtlas();syncMotion();return}
  if(mode==='story'){
    startBoard(levels[index],report(index),chapters[chapter(index)]+' · '+formatLevel(index)+' / '+levels.length,storyMoves)
  }else if(mode==='endless')openVoyage();
  else if(editing)showDraft();
  else if(mode==='side')startSecret();
  if(fromMap)syncMotion()
}
for(const el of $('modes').children)el.onclick=()=>switchMode(el.dataset.mode);
$('back').onclick=()=>switchMode('editor');

// Editor data stays separate from the mutable play state.
const blank=()=>({name:'',m:[],s:[],b:[],rocks:[],split:[],portal:[],links:[[],[]],end:0,extra:[]});
function normalize(board){
  const out=blank();
  for(const key of Object.keys(out))if(Object.hasOwn(board,key))out[key]=clone(board[key]);
  if(typeof out.name!=='string'||out.name.length>12||!Array.isArray(out.links))throw Error('关卡格式无效');
  while(out.links.length<2)out.links.push([]);
  return out
}
let draft=stored('draft-v1',blank()),shelf=stored('shelf-v1',[]);
const historyBack=[],historyNext=[];
const toolsList=[
  ['mirror','╱','圆镜','#9ceaff'],['split','◆','分光镜','#ffb65b'],
  ['b','◎','浮标','#74e6df'],['rocks','▲','礁石','#a9bdcf'],
  ['portal','◉','星门','#ceabff'],['A','A','联动','#ff96b6'],['B','B','联动','#a5ef94'],
  ['rotate','↻','旋转','#ffda91'],['erase','×','擦除','#ffa590']
];
let tool='mirror';
function notice(text,kind=''){
  $('notice').textContent=text;
  $('notice').dataset.kind=kind
}
function guidance(){
  if(draft.portal.length===1)return '再放一座星门，连接两个位置。';
  const pending=draft.links.findIndex(p=>p.length===1);
  if(pending!==-1)return '还需放置一面联动镜 '+ 'AB'[pending]+'。';
  if(tool==='rotate')return '点击镜子调整初始方向。编辑时可分别调整联动镜。';
  if(tool==='erase')return '点击物件擦除。右侧船位可直接点击增减船只。';
  if(tool==='portal')return '放置两座星门。光从另一端出来时方向不变。';
  if(tool==='A'||tool==='B')return '放置两面同字母的镜子，试玩时它们会同时旋转。';
  return '点格子放置，再点同类镜子旋转。点最右列增减船只。'
}
function choose(id){
  tool=id;
  for(const el of $('palette').querySelectorAll('[data-tool]'))el.setAttribute('aria-pressed',el.dataset.tool===id);
  notice(guidance())
}
for(const [id,symbol,label,color] of toolsList){
  const button=document.createElement('button');
  button.dataset.tool=id;
  button.innerHTML='<b style="color:'+color+'">'+symbol+'</b>'+label;
  button.onclick=()=>choose(id);
  $('palette').append(button)
}
const shuffleButton=document.createElement('button');
shuffleButton.id='shuffle';
shuffleButton.innerHTML='<b>⤨</b>打乱起点';
shuffleButton.onclick=()=>{
  const {board,par,error}=scrambleBoard(draft);
  if(error)return notice(error,'bad');
  commit(board);notice('已打乱镜面 · 最少 '+par+' 步，点击试玩验证。','ok')
};
$('palette').append(shuffleButton);
function showDraft(){
  $('name').value=draft.name;
  $('backEdit').disabled=!historyBack.length;
  $('redo').disabled=!historyNext.length;
  startBoard(draft,null,'编辑 · '+draft.m.length+' / 13 面镜子');
  for(const el of document.querySelectorAll('.dock')){
    const occupied=boats(draft).includes(+el.dataset.row);
    el.textContent=occupied?'':'+ 船';
    el.setAttribute('aria-pressed',occupied)
  }
  if(storeJSON('draft-v1',draft))notice(result.win&&!checkBoard(draft)?'已搭通光路！点击「打乱起点」生成谜题。':guidance());
  else notice('无法保存本地草稿，请导出关卡码备份。','bad')
}
function commit(next){
  if(JSON.stringify(draft)===JSON.stringify(next))return;
  historyBack.push(draft);
  if(historyBack.length>100)historyBack.shift();
  historyNext.length=0;
  draft=next;showDraft()
}
$('backEdit').onclick=()=>{historyNext.push(draft);draft=historyBack.pop();showDraft()};
$('redo').onclick=()=>{historyBack.push(draft);draft=historyNext.pop();showDraft()};
$('newBoard').onclick=()=>{choose('mirror');commit(blank())};
$('duplicate').onclick=()=>{choose('mirror');commit(normalize(sourceBoard));notice('已载入上次游玩的初始布局，可自由修改。')};
$('name').oninput=()=>{
  draft.name=$('name').value;
  $('level').textContent=draft.name||'未命名航线';
  storeJSON('draft-v1',draft)
};

function editCell(x,y,id){
  const next=clone(draft),k=x*10+y;
  if(x===9){
    const rows=boats(next);
    if(rows.includes(y))rows.splice(rows.indexOf(y),1);
    else if(id!=='erase')rows.push(y);
    if(rows.length>3)return notice('最多 3 艘船，请先移走一艘。','bad');
    next.end=rows.shift()??null;
    next.extra=rows
  }else{
    const link=next.links.findIndex(pair=>pair.includes(k));
    const type=link>=0?'AB'[link]:next.split.includes(k)?'split':next.m.includes(k)?'mirror':null;
    if(id==='rotate'||type===id){
      if(!type)return notice('请点击一面镜子。','bad');
      if(next.s.includes(k))next.s=next.s.filter(v=>v!==k);
      else next.s.push(k)
    }else{
      for(const field of ['m','s','b','rocks','split','portal'])next[field]=next[field].filter(v=>v!==k);
      next.links=next.links.map(pair=>pair.filter(v=>v!==k));
      if(['mirror','split','A','B'].includes(id)){
        if(next.m.length>=13)return notice('镜子已达 13 面，先擦除一面再放置。','bad');
        next.m.push(k);next.s.push(k);
        if(id==='split')next.split.push(k);
        if(id==='A'||id==='B'){
          const pair=next.links['AB'.indexOf(id)];
          if(pair.length===2)return notice('这组镜子已配对，请先擦除其中一面。','bad');
          pair.push(k)
        }
      }else if(id!=='erase'){
        if(id==='portal'&&next.portal.length>=2)return notice('只能有一对星门，请先擦除其中一座。','bad');
        next[id].push(k)
      }
    }
  }
  commit(next)
}
for(let y=0;y<5;y++)for(let x=0;x<10;x++){
  const cell=document.createElement('button');
  cell.dataset.row=y;
  cell.setAttribute('aria-label',x===9?'船位 '+(y+1):'第 '+(x+1)+' 列第 '+(y+1)+' 行');
  if(x===9)cell.className='dock';
  cell.onclick=()=>editCell(x,y,tool);
  cell.oncontextmenu=e=>{e.preventDefault();editCell(x,y,'erase')};
  $('cells').append(cell)
}

function checkDraft(){
  const {error,solver}=validateBoard(draft);
  if(error)notice(error,'bad');
  else notice('航线可解 · 最少 '+solver.par+' 步 · '+boats(draft).length+' 艘船','ok');
  return solver
}
$('check').onclick=checkDraft;
$('play').onclick=()=>{
  const solver=checkDraft();
  if(!solver)return;
  switchMode('trial');localBest=null;
  startBoard(clone(draft),solver,'试玩 · 自制航线')
};
$('save').onclick=()=>{
  const solver=checkDraft();
  if(!solver)return;
  const board=clone(draft);
  if(!board.name.trim())board.name='自制航线 '+(shelf.length+1);
  const i=shelf.findIndex(v=>v.name===board.name);
  if(i>=0&&!confirm('覆盖已保存的「'+board.name+'」？修改名称可以另存。'))return;
  const updated=shelf.slice();
  updated[i<0?shelf.length:i]=board;
  if(!storeJSON('shelf-v1',updated))return notice('保存失败，请导出关卡码。','bad');
  shelf=updated;draft.name=board.name;showDraft();
  notice('已保存「'+board.name+'」 · 最少 '+solver.par+' 步','ok')
};
function showShelf(){
  $('list').replaceChildren();
  if(!shelf.length)$('list').textContent='还没有作品。设计好航线后，点击保存。';
  shelf.forEach((board,i)=>{
    const row=document.createElement('div'),open=document.createElement('button'),remove=document.createElement('button');
    open.type=remove.type='button';
    open.textContent=board.name+' · '+board.m.length+' 面镜子';
    open.onclick=()=>{commit(clone(board));$('shelf').close()};
    remove.textContent='删除';
    remove.onclick=()=>{
      if(!confirm('删除已保存的「'+board.name+'」？'))return;
      const updated=shelf.filter((_,j)=>i!==j);
      if(storeJSON('shelf-v1',updated)){shelf=updated;showShelf()}
    };
    row.append(open,remove);$('list').append(row)
  })
}
$('library').onclick=()=>{showShelf();$('shelf').showModal()};
function encodeBoard(board){
  return 'FOG1:'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(board))))
}
$('share').onclick=()=>{
  const {error}=validateBoard(draft);
  $('data').value=error?'':encodeBoard(draft);
  $('message').textContent=error?'当前草稿暂不可导出 · '+error:'';
  $('exchange').showModal();$('data').select()
};
$('copy').onclick=async()=>{
  $('data').select();
  if(!$('data').value)return;
  try{
    await navigator.clipboard.writeText($('data').value);
    $('message').textContent='关卡码已复制。'
  }catch{$('message').textContent='已选中关卡码，请手动复制。'}
};
$('import').onclick=()=>{
  try{
    const code=$('data').value.trim();
    if(!code.startsWith('FOG1:'))throw Error();
    const bytes=Uint8Array.from(atob(code.slice(5)),c=>c.charCodeAt(0));
    const board=normalize(JSON.parse(new TextDecoder().decode(bytes)));
    const {error}=validateBoard(board);
    if(error){$('message').textContent=error;return}
    commit(board);$('exchange').close();notice('已导入航线，可以试玩或保存。','ok')
  }catch{$('message').textContent='无法识别，请粘贴完整的 FOG1: 关卡码。'}
};

choose('mirror');

