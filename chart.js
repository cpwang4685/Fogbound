'use strict';
// All map coordinates use a 1000 by 500 chart. Routes and HTML hit targets
// share the same positions so the islands scale with the surrounding UI.
const ports=[[105,355],[195,395],[288,345],[223,256],[105,222],[185,129],
  [333,116],[440,78],[547,141],[455,217],[414,322],[535,392],
  [664,354],[770,405],[890,339],[832,233],[713,183],[790,82]];
function chartArtwork(){
  let state=9217;
  const rand=()=> (state=state*16807%2147483647)/2147483647;
  const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const tag=(x,y,body,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const use=(name,x,y,s)=>tag(x,y,'<use href="#'+name+'"/>',s);
  const paint=(d,fill,stroke='none',width=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const circle=(r,fill,line='none')=>`<circle r="${r}" fill="${fill}" stroke="${line}"/>`;
  function island(x,y,w,h,type,scale=1){
    const colors=[
      ['#1d4d55','#327867','#68a177','#c6c890'],
      ['#233855','#405a79','#758dad','#c0c9d9'],
      ['#244767','#477598','#91c9d2','#d1f7ec']
    ][type];
    const coast=Array.from({length:44},(_,i)=>{
      const a=i/22*Math.PI,r=.8+.17*rand()+.09*Math.sin(5*a);
      return [w*r*Math.cos(a),h*r*Math.sin(a)]
    });
    const outline=(size,dy)=>'M'+coast.map(([a,b])=>[(a*size).toFixed(1),(b*size+dy).toFixed(1)].join(',')).join('L')+'Z';
    let body=paint(outline(1.52,5),'#6dd9c612','#7acbb837')+
      paint(outline(1.32,4),'#4bcabf24','#99f5e249')+
      paint(outline(1.13,5),'#69cebd34','#b3ffea78')+
      paint(outline(1,5),colors[0],colors[3],1.4)+paint(outline(.99,0),colors[1])+
      paint(outline(.82,-2),colors[2]);
    if(w>34){
      body+=times(4,()=>{
        const dx=(rand()-.5)*w,dy=-rand()*h*.55;
        return use(type===2?'ice':'peak',dx,dy,(.35+rand()*.7)*w/82)
      });
      body+=times(Math.round(w*.29),()=>{
        const dx=(rand()-.5)*1.35*w;
        return use('fir',dx,h*(rand()*.65-.26),.43+rand()*.69)
      });
      const village=x%3!==0;
      body+=times(4,i=>use(village?'cottage':'fir',w*(i-1.5)*.18,h*(.32+rand()*.19),.84+rand()*.4));
    }
    return tag(x,y,body,scale)
  }
  function rose(){
    const face=circle(46,'none','#dabf876e')+circle(39,'none','#caa86d87')+circle(31,'none','#caa86d87')+
      times(32,i=>`<path transform="rotate(${i*11.25})" d="M0 -40v${i%4?3:6}" stroke="#efd499aa"/>`)+
      times(8,i=>`<g transform="rotate(${45*i}) scale(${i%2?.58:1})"><path d="M-6 0L0 -48 6 0Z" fill="#ddbf82"/><path d="M0 0V-48L6 0Z" fill="#917654"/></g>`)+circle(6,'#122d42','#ffde91')+
      '<text x="0" y="-54" fill="#f0d8aa" text-anchor="middle" font-size="13">北</text>';
    return tag(921,423,face,.89)
  }
  function lanes(){
    return ports.slice(1).map(([x,y],i)=>{
      const [a,b]=ports[i],d=`M${a} ${b} Q${(x+a)/2+(y-b)*.17} ${(y+b)/2-(x-a)*.17} ${x} ${y}`;
      return `<path class="lane" d="${d}"/>`
    }).join('')
  }
  const corners=times(4,i=>`<path d="M46 14H14V46M19 19h7v7h-7Z" transform="translate(${i%2*1000} ${i>1?500:0}) scale(${i%2?-1:1} ${i>1?-1:1})" stroke="#f7d18ba6" fill="none"/>`);
  const defs=`<defs>
    <radialGradient id="seaInk" cx=".45" cy=".4" r=".78"><stop stop-color="#1c6072"/><stop offset=".56" stop-color="#104059"/><stop offset="1" stop-color="#06172e"/></radialGradient>
    <radialGradient id="lamp"><stop stop-color="#fff9a4"/><stop offset=".2" stop-color="#ffc156" stop-opacity=".85"/><stop offset="1" stop-color="#ffaf45" stop-opacity="0"/></radialGradient>
    <radialGradient id="haze"><stop stop-color="#c1edf8" stop-opacity=".37"/><stop offset="1" stop-color="#9edeee" stop-opacity="0"/></radialGradient>
    <pattern id="ruler" width="62.5" height="62.5" patternUnits="userSpaceOnUse"><path d="M62.5 0H0V62.5" fill="none" stroke="#cce3c51a"/><path d="M0 4V0H4" fill="none" stroke="#cce3c541"/></pattern>
    <g id="fir"><path d="M-1 1v-9h2v9z" fill="#2f4540"/><path d="M0 -19L-5 -9H-3L-7 -3H7L3 -9H5Z" fill="#10474a"/><path d="M0 -19L-5 -9H-3L-7 -3H0Z" fill="#29806d"/></g>
    <g id="peak"><path d="M-34 0L-17 -29 -11 -27 0 -49 12 -25 15 -28 32 1Z" fill="#285261"/><path d="M-34 0L-17 -29 -11 -27 0 -49 -2 -18 -18 -5Z" fill="#689593"/><path d="M-10 -29L0 -49 9 -31 1 -35 -4 -30 -4 -36Z" fill="#d5eadb"/></g>
    <g id="ice"><path d="M-34 0L-12 -29 -8 -24 0 -55 10 -33 15 -37 31 1Z" fill="#5282a6"/><path d="M-34 0L-12 -29 -8 -24 0 -55 3 -21 -15 -6Z" fill="#cbe8ed"/><path d="M-4 -39L0 -55 9 -34 3 -39 1 -31Z" fill="#fff"/></g>
    <g id="cottage"><path d="M-5 0V-8H5V0Z" fill="#eac598"/><path d="M-8 -7L0 -14 8 -7Z" fill="#ce6549"/><path d="M-2 0V-5H2V0Z" fill="#693e35"/><circle cy="-4" r="7" fill="url(#lamp)"/></g>
    <g id="tower"><path d="M-9 2L-5 -27H5L9 2Z" fill="#fff3ce"/><path d="M-7 -14H7L8 -7H-8Z" fill="#db6245"/><path d="M-9 -25H9M-6 -26V-37H6V-26" fill="#ffdf90" stroke="#193344" stroke-width="2"/><path d="M-10 -37L0 -46 10 -37Z" fill="#eb6951"/><circle class="twinkle" cy="-31" r="23" fill="url(#lamp)"/></g>
    <g id="sail"><path d="M0 -28L-13 -4H0Z" fill="#fff2bc"/><path d="M3 -22V-4H13Z" fill="#faaf6c"/><path d="M-17 -2H17L11 5H-10Z" fill="#cc7049"/><path d="M-16 6h33m-26 3H6" stroke="#d1f5f4"/></g>
  </defs>`;
  const shore=[
   [-15,375,91,104,0],[49,459,54,32,0],[109,427,17,8,0],[170,316,55,27,0],
   [237,295,12,9,0],[142,171,26,15,0],[35,204,49,31,0],[245,62,78,34,0],
   [293,151,19,10,0],[216,185,24,12,0],[319,439,68,32,0],[383,415,15,9,0],
   [514,12,117,51,1],[605,64,31,19,1],[363,251,27,13,1],[503,284,57,27,1],
   [473,328,18,12,1],[595,455,54,35,1],[532,463,21,12,1],
   [667,102,52,27,2],[748,36,26,16,2],[896,45,104,47,2],[969,202,41,26,2],
   [785,298,64,34,2],[724,265,19,10,2],[967,295,24,12,2],[696,480,40,22,2],[832,464,29,13,2]
  ].map(a=>island(...a)).join('');
  const scenes=[
    island(84,100,28,11,0)+tag(84,93,'<g transform="rotate(-18)"><path d="M-24 -5H23L14 5H-16Z" fill="#c18b5e" stroke="#624436"/><path d="M0 -5V-34M-12 -21H13" stroke="#ebc88e" stroke-width="3"/><path d="M0 -33l19 4-19 3Z" fill="#ff725c"/></g>'),
    island(595,259,25,12,1)+tag(595,253,'<path d="M-11 0V-31H11V0" fill="#daa577"/><path d="M-16 -30L0 -50 16 -30Z" fill="#315266"/><circle cy="-19" r="8" fill="#ffefbd"/><path d="M0 -25v6l5 2" fill="none" stroke="#704c41" stroke-width="2"/>'),
    tag(924,143,'<path d="M-4 9Q-6 -6 -17 -7T-33 -24Q-8 -25 0 -13Q8 -27 32 -24Q30 -12 17 -8T4 9" stroke="#abdada" fill="#5488a6"/><path d="M-23 9h46m-37 4h26" stroke="#9ed8ed" stroke-width="2"/>'),
    island(328,229,34,17,0)+use('tower',328,225,1.05)
  ].map((body,i)=>`<g class="landmark" id="site${i}">${body}</g>`).join('');
  const ripples=times(660,()=>tag(rand()*1000,rand()*500,paint('M-8 0Q-4 -3 0 0T8 0','none','#99e7e82b',1.3),.22+rand()*.87));
  const fog=times(18,i=>`<ellipse cx="${rand()*1000}" cy="${rand()*500}" rx="${80+rand()*140}" ry="${20+rand()*45}" fill="url(#haze)"/>`);
  const flakes=times(145,()=>tag(rand()*1080-40,rand()*600-70,circle(rand()*1.6+.7,'#e4fcff')));
  const rain=times(230,()=>tag(rand()*1050,rand()*580-65,paint('M0 0l-4 12','none','#b9ecff85')));
  return `<svg viewBox="0 0 1000 500" aria-hidden="true">${defs}
  <rect width="1000" height="500" fill="url(#seaInk)"/><rect width="1000" height="500" fill="url(#ruler)"/>
  ${ripples}${shore}${use('tower',47,347,1.45)}${use('tower',249,56,.92)}${use('tower',777,294,.87)}
  ${use('sail',368,367,.8)}${use('sail',642,167,.72)}${use('sail',851,142,.6)}
  ${rose()}${scenes}${lanes()}
  <g class="mapNames"><text x="184" y="472">风 帆 湾</text><text x="457" y="160">星 门 海 峡</text><text x="717" y="235">鲸 落 群 岛</text></g>
  <g class="veil">${fog}</g><g class="flakes">${flakes}</g><g class="drizzle">${rain}</g>
  <g class="lanterns">${times(19,i=>tag(65+i*48,30+(i*179%423),'<g class="twinkle"><circle r="14" fill="url(#lamp)"/><rect x="-3" y="-4" width="6" height="9" rx="2" fill="#ffe9ac"/></g>'))}</g>
  <rect x="8" y="8" width="984" height="484" fill="none" stroke="#ecc78666"/>${corners}</svg>`
}

// Painted just behind the play field, leaving the first row and beam unobstructed.
function drawStoryHorizon(i,t,lit){
  local(480,161,()=>{
    const dark='#14283b',edge='#456578',lamp=lit?'#fff5b4':'#e4ae67';
    function light(x,y,r){
      glow(x,y,r,lit?'#ffd882b6':'#ffad505b');dot(x,y,2.5,lamp)
    }
    function pennant(x,y){
      shape([[x,y],[x+26,y+6+Math.sin(t*3)*2],[x,y+11]],'#ef7254')
    }
    function shore(){
      shape([[-121,4],[-92,-4],[-60,-6],[-54,-14],[-13,-18],[24,-13],[37,-17],[92,-6],[118,4]],dark);
      for(let a=0;a<18;a++)rect(Math.cos(a*14)*93,5+a*.65,14+7*Math.sin(a+t),1,'#b3e0e56e')
    }
    if(i===0){
      shore();ctx.rotate(-.125);
      shape([[-79,-37],[-28,-29],[48,-30],[80,-42],[67,-21],[35,-5],[-52,-9]],'#562f34');
      shape([[-79,-37],[-28,-29],[48,-30],[80,-42]],'#c68556',3);
      rect(-42,-51,30,19,dark);rect(-46,-54,38,4,'#a86a44');
      rect(12,-97,4,67,dark);pennant(16,-97);
      shape([[14,-84],[-48,-33],[14,-67],[67,-36]],dark,1.2);
      shape([[10,-77],[-12,-52],[-6,-50],[0,-53],[2,-49],[11,-47]],'#deb58b');
      for(let x=-36;x<46;x+=15)light(x,-22,9);
      light(-29,-43,21)
    }else if(i===1){
      shore();rect(-25,-78,50,72,'#20394d');rect(-25,-78,12,69,'#465d69');
      rect(-30,-82,60,7,'#1b2a40');rect(-19,-101,38,20,dark);
      shape([[-35,-99],[0,-138],[35,-99]],'#1e3448');shape([[-35,-99],[0,-138],[-9,-99]],'#486575');
      rect(-1,-148,2,15,dark);dot(0,-147,3,lamp);
      for(const x of [-11,0,11])rect(x-2,-96,4,12,lamp);
      dot(0,-53,20,dark);dot(0,-53,17,lamp);glow(0,-53,39,'#ffe9955e');
      for(let j=0;j<12;j++)dot(14*Math.cos(j*Math.PI/6),-53+14*Math.sin(j*Math.PI/6),1,dark);
      shape([[0,-65],[0,-53],[8,-49]],dark,2.5);
      for(const x of [-12,0,12])light(x,-21,10)
    }else if(i===2){
      ctx.translate(0,Math.sin(t)*2);
      shape([[-137,4],[-113,-8],[-62,-17],[-27,-11],[6,3]],dark);
      shape([[-112,-7],[-60,-18],[-29,-11],[-58,-12]],'#bbe5e8');
      ctx.beginPath();ctx.moveTo(43,4);
      ctx.bezierCurveTo(45,-40,-6,-16,-19,-66);
      ctx.quadraticCurveTo(25,-68,53,-41);
      ctx.quadraticCurveTo(78,-67,124,-62);
      ctx.bezierCurveTo(106,-16,62,-38,62,4);
      ctx.fillStyle='#245370';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#9de0de';ctx.stroke();
      shape([[-10,-61],[36,-38],[51,-16],[40,-35]],'#56869d');
      for(let j=0;j<21;j++)dot(53+Math.sin(j*2.8)*j*2.5,-24-j,1.25,'#b2dedf');
      light(-64,-23,18);
      for(let j=0;j<9;j++)rect(12+Math.cos(t+j*3)*31,4+j*1.6,35+j,1,'#cbfffcbf')
    }else{
      shore();
      for(const [x,y] of [[-66,-37],[67,-45],[0,-64]]){
        rect(x-25,y,50,-y-5,edge);
        shape([[x-33,y],[x,y-26],[x+33,y]],'#9e5049');
        rect(x-6,y+11,12,-y-17,dark);
        for(const dx of [-16,16]){rect(x+dx-3,y+10,6,10,lamp);light(x+dx,y+14,18)}
      }
      rect(-1,-114,2,26,dark);pennant(1,-114);
      light(0,-75,42);
      if(lit)for(let j=0;j<19;j++){
        const x=195*Math.cos(j*2.4),y=-((j*37+t*9)%138)-4;
        rect(x-3,y-5,6,10,'#ffa04f');light(x,y,12)
      }
    }
  })
}
