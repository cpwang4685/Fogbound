'use strict';
// Shared by the browser and the offline tests.
const engine = typeof module==='undefined' ? {trace,turn,analyze,groupOf,boats} : require('./game');
const seaCells=Array.from({length:45},(_,i)=>Math.floor(i/5)*10+i%5);
const difficulties=['近岸','远洋','深海'];

function makeVoyage(number,tier){
  if(!Number.isInteger(number)||number<1||number>999999999||![0,1,2].includes(tier))throw Error('航线编号或难度无效');
  let state=(number+1)^Math.imul(tier+1,0x9e3779b9);
  function random(){
    state=(state+0x6d2b79f5)|0;
    let z=Math.imul(state^(state>>>15),state|1);
    z^=z+Math.imul(z^(z>>>7),z|61);
    return ((z^(z>>>14))>>>0)/4294967296
  }
  function shuffle(values){
    const a=values.slice();
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]]
    }
    return a
  }
  const target=[2,4,6][tier]+Math.floor(random()*2);
  const warp=tier>0&&random()<.5;
  const name=shuffle(['月影','白帆','风铃','浮冰','潮声','流萤','星屿','云鲸'])[0]+shuffle(['海峡','浅湾','航道','群岛','暗流','港'])[0];
  const onBoard=([x,y])=>x>=0&&x<=8&&y>=0&&y<=4;
  const cellsOf=result=>new Set(result.paths.flat().filter(onBoard).map(([x,y])=>10*x+y));
  // Find a real trajectory first. Keep mirrors that actually bend its light.
  for(let attempt=0;attempt<4000;attempt++){
    const bag=shuffle(seaCells);
    const level={name,m:bag.splice(0,10+tier*4),s:[],b:[],rocks:[]};
    if(warp&&attempt<1800)level.portal=bag.splice(0,2);
    const slash=new Set(level.m.filter(()=>random()<.5));
    let ray=engine.trace(level,slash);
    if(!ray.reached.size||(level.portal&&ray.paths.length===1))continue;
    const visited=cellsOf(ray);
    const bends=level.m.filter(k=>visited.has(k));
    if(bends.length<target||bends.length>10)continue;
    level.end=[...ray.reached][0];
    level.m=bends;
    // A deep-sea puzzle needs a second exit from a straight-through branch.
    if(tier===2){
      for(const k of shuffle(bends)){
        level.split=[k];
        ray=engine.trace(level,slash);
        if(ray.reached.size===2)break
      }
      if(ray.reached.size!==2)continue;
      level.extra=[...ray.reached].filter(y=>y!==level.end)
    }
    const used=cellsOf(ray);
    const free=shuffle(seaCells.filter(k=>!used.has(k)&&k!==2));
    const empty=shuffle([...used].filter(k=>!bends.includes(k)&&!level.portal?.includes(k)&&k!==2));
    if(empty.length<2+tier)continue;
    level.b=empty.slice(0,2+tier+Math.floor(random()*2));
    level.rocks=free.splice(0,2+tier);
    level.m=bends.concat(free.splice(0,Math.min(11-bends.length,1+tier)));
    if(tier&&bends.length>target&&random()<.8){
      level.links=[shuffle(bends.filter(k=>!level.split?.includes(k))).slice(0,2)]
    }
    const keys=shuffle(bends.filter(k=>engine.groupOf(level,k)[0]===k));
    for(const k of keys.slice(0,target))engine.turn(level,slash,k);
    level.s=level.m.filter(k=>slash.has(k));
    const solver=engine.analyze(level);
    if(solver.par===target)return {level,solver}
  }
  // Bounded fallback: rise and fall along distinct columns, with optional fork.
  const level={name,m:[],s:[],b:[],rocks:[],end:2};
  const cols=shuffle([0,1,2,3,4,5,6,7]).slice(0,tier+2).sort((a,b)=>a-b);
  const rows=shuffle([0,1,3,4]),slash=new Set();
  for(let i=0;i<cols.length;i++){
    const row=rows[i%4],a=cols[i]*10+level.end,b=cols[i]*10+row;
    level.m.push(a,b);
    if(row<level.end){slash.add(a);slash.add(b)}
    level.end=row
  }
  level.b=[80+level.end,cols[0]*10+(rows[0]<2?1:3)].filter(k=>!level.m.includes(k));
  if(tier===2){level.split=[cols[0]*10+2];level.extra=[2];level.b.push(82)}
  for(const k of shuffle(level.m).slice(0,target))engine.turn(level,slash,k);
  level.s=[...slash];
  return {level,solver:engine.analyze(level)}
}

function checkBoard(board){
  const {m,s,b,rocks,portal=[],split=[],links=[],extra=[]}=board;
  if(![m,s,b,rocks,portal,split,links,extra].every(Array.isArray))return '关卡格式不完整';
  const all=[...m,...b,...rocks,...portal];
  if(!all.every(k=>seaCells.includes(k))||new Set(all).size!==all.length)return '棋盘上有重叠或越界的物件';
  if(m.length>13)return '最多放置 13 面镜子';
  if(!m.length)return '请至少放一面镜子';
  if(!b.length)return '请至少放一个浮标';
  if(portal.length!==0&&portal.length!==2)return '请放置第二座星门';
  if(links.length>2||links.some(p=>!Array.isArray(p)||![0,2].includes(p.length)))return '同字母的联动镜需要成对放置';
  const kinds=[...split,...links.flat()];
  if(![...s,...kinds].every(k=>m.includes(k))||new Set(kinds).size!==kinds.length||new Set(s).size!==s.length)return '镜子类型或方向有误';
  const targets=engine.boats(board);
  if(!targets.length||targets.length>3||new Set(targets).size!==targets.length||!targets.every(y=>Number.isInteger(y)&&y>=0&&y<5))return '请在右侧安排 1 至 3 艘船';
  if(split.length<extra.length)return '每增加一艘船，至少要多一面分光镜';
  return ''
}
function validateBoard(board){
  const error=checkBoard(board);
  if(error)return {error};
  const solver=engine.analyze(board);
  if(!solver.count)return {error:'无解，请调整镜子、浮标或船的位置'};
  if(!solver.par)return {error:'开局已经通关，请先改变镜面朝向'};
  return {solver}
}
// The solver's winning layouts remain valid when the start is changed by legal moves.
function scrambleBoard(board){
  const error=checkBoard(board);
  if(error)return {error};
  const solver=engine.analyze(board);
  if(!solver.count)return {error:'当前布局无解，请先搭通一条光路。'};
  const keys=board.m.filter(k=>engine.groupOf(board,k)[0]===k);
  let best=0,chosen;
  for(let i=0;i<32+keys.length;i++){
    const candidate=new Set(board.s);
    for(let j=0;j<keys.length;j++){
      if(i<keys.length?i===j:i===keys.length||Math.random()<.65)engine.turn(board,candidate,keys[j])
    }
    if(keys.every(k=>candidate.has(k)===board.s.includes(k)))continue;
    const {distance}=solver.nearest(candidate);
    if(distance>best){best=distance;chosen=[...candidate]}
  }
  if(!chosen)return {error:'没有找到其他可玩的朝向。请添加镜子或调整布局。'};
  return {board:{...board,s:chosen},par:best}
}
if(typeof module!=='undefined')module.exports={makeVoyage,validateBoard,checkBoard,scrambleBoard};


