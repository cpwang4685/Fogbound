const levels = [
  // 坐标从左上角 00 开始，十位为列、个位为行。s 表示初始为 / 的镜子。
  {name:'初见灯火', m:[42,40], s:[40], b:[41], rocks:[72], end:0},
  {name:'南风', m:[12,14,64,61], s:[12], b:[34,62,81], rocks:[52,30], end:1},
  {name:'碎石湾', m:[22,20,50,53,73,71], s:[20,50,73], b:[21,40,52,63], rocks:[32,60,83,24], end:1},
  {name:'两条航道', m:[12,13,43,40,70,72,10,30,31,52,74], s:[12,70,30,52,74], b:[23,41,60,82], rocks:[20,63,51], end:2},
  {name:'回头潮', m:[62,64,24,23,73,70,60,20,10,14], s:[62,24,60,14], b:[52,44,33,71], rocks:[11,31,84], end:0},
  {name:'雾散时分', m:[72,74,34,30,60,63,13,11,81,84,0,4], s:[72,34,60,13,11,81,0,63], b:[42,64,31,61,43,21,83], rocks:[10,24,20,80], end:4},
  // 第二章 · 星门，第三章 · 分光
  {name:"月潮之门",m:[12,14,10,52],s:[12,14,10],portal:[34,60],b:[24,70],rocks:[32,54],end:0},
  {name:"逆流而上",m:[73,70,30,31,13,52,54,80],s:[70,31,13,52],portal:[22,53],b:[63,50,61],rocks:[42,74,10],end:1},
  {name:"同心双镜",m:[22,20,60,64,24,72],s:[60,64,24],links:[[22,20]],b:[40,62,74],rocks:[32,83],end:4},
  {name:"交错潮汐",m:[62,74,53,13,10,50,52,64,11,70],b:[31,72,73,63,41],rocks:[80,14,54],end:1,links:[[62,13],[74,11]],s:[10,50,62,13,64]},
  {name:"星门彼端",m:[1,80,61,24,4,22,51,13,0,52,42],b:[72,41,62,50,60],rocks:[73,83,64],portal:[81,3],end:2,links:[[4,24]],s:[42,4,80,52,51,1]},
  {name:"潮汐钟摆",m:[40,70,52,0,14,73,53,84,30,33,82,41,12],b:[44,13,72,31,21,54],rocks:[32,81,42],portal:[74,1],end:4,links:[[40,12],[14,84]],s:[0,30,12,14,84,70,82]},
  {name:"一灯双帆",m:[32,30,34,73],s:[34,73],split:[32],b:[31,60,52,82],rocks:[54,21],end:0,extra:[2]},
  {name:"南北航线",m:[70,32,41,73,33,22,40,42,21],b:[60,50,80,83],rocks:[53,11,20],split:[70],end:3,extra:[0],s:[32,40,42,73,70]},
  {name:"平行海峡",m:[32,51,64,33,14,24,13,43,20,62,81],b:[40,23,60,21,84],rocks:[44,61,1],split:[32],end:0,extra:[4],links:[[62,13]],s:[51,62,14,64]},
  {name:"穿雾来信",m:[11,43,62,70,23,20,10,21,14,12,44],b:[31,24,41,81,61],rocks:[54,82,72],portal:[84,42],split:[11],end:4,extra:[1],s:[70,10,20,21,43,14]},
  {name:"三帆会合",m:[42,71,74,10,44,53,51,0,52,70,34,30],b:[81,72,31,63,50,84],rocks:[20,41,1],split:[42,71],end:1,extra:[3,4],links:[[70,30]],s:[10,51,0,70,34,71,52,53,74]},
  {name:"万家灯火",m:[42,12,21,34,40,63,32,33,0,60,31,44,70],b:[22,43,62,61,84,71],rocks:[13,14,1],portal:[72,10],split:[42,12],end:0,extra:[1,4],links:[[60,40]],s:[0,31,60,33,32,44]}
];
function boats(level){return level.end===null?[]:[level.end,...(level.extra||[])]}
function groupOf(level,k){return level.links?.find(pair=>pair.includes(k))||[k]}
function turn(level,slash,k){
  for(const mirror of groupOf(level,k)){
    if(!slash.delete(mirror))slash.add(mirror)
  }
}

// All rays share a visited set. Once a cell has been entered from the same
// direction, the rest of that ray (including all its branches) is known.
function trace(level,slash){
  const lit=new Set(),reached=new Set(),seen=new Set(),paths=[];
  const queue=[[-1,2,1,0]];
  for(let i=0;i<queue.length;i++){
    let [x,y,dx,dy]=queue[i];
    let path=[[x,y]];
    paths.push(path);
    while(true){
      x+=dx;y+=dy;
      path.push([x,y]);
      if(x===9)reached.add(y);
      if(x<0||x>8||y<0||y>4)break;
      const k=x*10+y,state=k*8+dx+dy*2;
      if(level.rocks.includes(k)||seen.has(state))break;
      seen.add(state);
      if(level.b.includes(k))lit.add(k);
      if(level.portal?.length===2&&level.portal.includes(k)){
        const exit=level.portal[0]===k?level.portal[1]:level.portal[0];
        x=Math.floor(exit/10);y=exit%10;
        path=[[x,y]];
        paths.push(path);
      }else if(level.m.includes(k)){
        if(level.split?.includes(k))queue.push([x,y,dx,dy]);
        const sign=slash.has(k)?-1:1;
        [dx,dy]=[dy*sign,dx*sign];
      }
    }
  }
  const arrived=boats(level).every(y=>reached.has(y));
  return {paths,lit,reached,arrived,win:arrived&&lit.size===level.b.length}
}

// A linked pair is a single binary choice. Cache all winning choices once,
// then use their distance from the current board for hints and medals.
function analyze(level){
  const keys=level.m.filter(k=>groupOf(level,k)[0]===k);
  const wins=[];
  const slash=new Set(level.s);
  let last=0;
  for(let i=0;i<2**keys.length;i++){
    const mask=i^(i>>1);
    if(i)turn(level,slash,keys[Math.log2(last^mask)]);
    if(trace(level,slash).win)wins.push(mask);
    last=mask
  }
  function nearest(current){
    let best=Infinity,diff=0,mask=0;
    keys.forEach((k,i)=>{if(current.has(k)!==level.s.includes(k))mask|=1<<i});
    for(const win of wins){
      let n=0;
      for(let v=win^mask;v;v&=v-1)n++;
      if(n<best){best=n;diff=win^mask}
    }
    const changes=keys.filter((_,i)=>diff&(1<<i));
    const active=trace(level,current).paths.flat().filter(([x,y])=>x>=0&&x<9&&y>=0&&y<5);
    const first=active.map(([x,y])=>10*x+y).find(k=>changes.includes(groupOf(level,k)[0]));
    return {distance:best,hint:first??changes[0]}
  }
  return {par:nearest(new Set(level.s)).distance,nearest,count:wins.length}
}
if(typeof module!=='undefined')module.exports={levels,trace,turn,boats,groupOf,analyze};


