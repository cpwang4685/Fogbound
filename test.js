const {levels,trace,turn,boats,analyze,groupOf}=require('./game');
const assert=require('node:assert/strict');
const expected=[1,3,3,4,6,7,2,4,3,5,6,7,2,5,6,7,7,8];
assert.equal(levels.length,expected.length);
levels.forEach((l,i)=>{
 const all=[...l.m,...l.b,...l.rocks,...(l.portal||[])];
 assert.equal(new Set(all).size,all.length);
 assert.ok(all.every(k=>k>=0&&k<90&&k%10<5));
 assert.ok(l.s.every(k=>l.m.includes(k)));
 const linked=(l.links||[]).flat();
 assert.equal(new Set(linked).size,linked.length);
 assert.ok(linked.every(k=>l.m.includes(k)));
 assert.ok((l.split||[]).every(k=>l.m.includes(k)&&!linked.includes(k)));
 assert.equal(new Set(boats(l)).size,boats(l).length);
 assert.ok(boats(l).every(row=>row>=0&&row<5));
 const solver=analyze(l);
 assert.equal(solver.par,expected[i]);
 const start=new Set(l.s);
 assert(!trace(l,start).win);
 for(const k of l.m){
   const s=new Set(start);
   turn(l,s,k);
   for(const j of l.m)assert.equal(s.has(j)!==start.has(j),groupOf(l,k).includes(j));
   turn(l,s,k);assert.deepEqual(s,start)
 }
 // Try hints from both the opening position and a deliberately wrong turn.
 for(const first of [null,...l.m]){
   const s=new Set(start);
   if(first!==null)turn(l,s,first);
   let {distance}=solver.nearest(s);
   assert(distance<=solver.par+1);
   while(distance>0){
     const {hint}=solver.nearest(s);
     assert(l.m.includes(hint));
     turn(l,s,hint);
     assert.equal(solver.nearest(s).distance,--distance)
   }
   const result=trace(l,s);
   assert(result.win);
   assert(boats(l).every(y=>result.reached.has(y)));
   assert.equal(result.lit.size,l.b.length)
 }
 console.log(i+1,l.name,solver.par,'步')
});
// A portal must not light cells skipped by teleportation.
const warp={m:[],b:[22,52],rocks:[],portal:[12,42],end:2};
const route=trace(warp,new Set());
assert.deepEqual([...route.lit],[52]);
assert(route.arrived&&!route.win);
assert.deepEqual(route.paths[1][0],[4,2]);
// The reflected branch returns to a splitter, but the straight ray still exits.
const loop={m:[12,10,30,32],split:[12,32],b:[20,42],rocks:[],end:2};
const result=trace(loop,new Set([10,32]));
assert(result.win&&result.paths.length<10);
console.log('All checks passed');


const {makeVoyage,validateBoard,checkBoard,scrambleBoard}=require('./voyages');
const blank={m:[],s:[],b:[],rocks:[],end:0};
for(const bad of [
  blank,{...levels[0],portal:[14]},{...levels[0],links:[[42]]},
  {...levels[0],m:[42,42]},{...levels[0],extra:[2]},
  {...levels[0],rocks:[2]},{...levels[0],end:null},
  {...levels[0],s:[40,42]}
])assert(validateBoard(bad).error);
for(const l of levels){
  const slash=new Set(l.s),a=analyze(l);
  for(let i=0;i<a.par;i++)turn(l,slash,a.nearest(slash).hint);
  const shuffled=scrambleBoard({...l,s:[...slash]});
  assert(shuffled.par>0);
  assert.equal(validateBoard(shuffled.board).solver.par,shuffled.par)
}
for(let tier=0;tier<3;tier++){
  const layouts=new Set();
  for(const number of [...Array.from({length:100},(_,i)=>i+1),312,999999999]){
    const {level,solver}=makeVoyage(number,tier);
    assert.equal(checkBoard(level),'');
    assert.deepEqual(level,makeVoyage(number,tier).level);
    assert([tier*2+2,tier*2+3].includes(solver.par));
    assert.equal(boats(level).length,tier===2?2:1);
    const s=new Set(level.s);
    for(let i=0;i<solver.par;i++)turn(level,s,solver.nearest(s).hint);
    assert(trace(level,s).win);
    layouts.add(JSON.stringify(level.m))
  }
  assert(layouts.size>95)
}
console.log('Workshop and endless mode checks passed');

const {letters,coves,hiddenLevels,canSail}=require('./letters');
assert.equal(letters.length,levels.length);
assert.equal(hiddenLevels.length,4);
const records=Array(18).fill(1),readMail=[],treasures=[];
for(const [i,c] of coves.entries()){
  assert(!canSail(i,records,readMail,treasures));
  for(const k of c.need){
    assert(letters[k]);
    readMail[k]=true
  }
  assert(canSail(i,records,readMail,treasures));
  const missing=records.slice();missing[c.need[0]]=null;
  assert(!canSail(i,missing,readMail,treasures));
  if(i===3){
    for(let j=0;j<3;j++){
      const partial=treasures.slice();partial[j]=null;
      assert(!canSail(i,records,readMail,partial))
    }
  }
  const board=hiddenLevels[i],s=new Set(board.s);
  const solver=validateBoard(board).solver;
  assert.equal(solver.par,[4,6,7,8][i]);
  for(let j=0;j<solver.par;j++){
    const {hint}=solver.nearest(s);
    assert(board.m.includes(hint));
    turn(board,s,hint)
  }
  assert(trace(board,s).win);
  treasures[i]=solver.par
}
console.log('Atlas and all four hidden routes passed');
