'use strict';
const palettes={
 clear:{name:'晴夜',sky:['#081332','#203972','#875e94','#ffc083'],sea:['#537d9b','#20496b','#11344f','#071a2f'],moon:'#fff2c2',wave:1},
 fog:{name:'海雾',sky:['#0e2440','#355977','#98afbb','#e4c1b2'],sea:['#7799a4','#345871','#14384c','#0a1e31'],moon:'#ffedd5',wave:.63},
 rain:{name:'夜雨',sky:['#060f26','#182e52','#41516d','#7892a4'],sea:['#3d6179','#183950','#0d293e','#061324'],moon:'#c4dced',wave:1.65},
 snow:{name:'极光飞雪',sky:['#070e30','#153e64','#5277a0','#ab8acf'],sea:['#428399','#21516a','#103650','#091732'],moon:'#ddfff8',wave:.82}
};
const itinerary=['clear','fog','rain','clear','snow','fog','snow','fog','clear','rain','snow','fog','clear','rain','snow','fog','snow','fog'];
function layer(draw){
 const image=document.createElement('canvas');
 image.width=canvas.width;image.height=canvas.height;
 const original=ctx;
 ctx=image.getContext('2d');ctx.scale(2,2);
 try{draw()}finally{ctx=original}
 return image
}
function drawLandscape(mode){
 const p=palettes[mode];
 seed=319;
 gradient(0,166,...p.sky);
 glow(455,125,230,'#e36b9a28');
 for(let i=0;i<580;i++){
   const x=rand()*1000,y=rand()*149;
   const r=.2+rand()**4*1.03;
   ctx.globalAlpha=(mode==='rain' ? .06:mode==='fog' ? .28:1)*(1-y/175);
   dot(x,y,r,'#e4f5ff');
 }
 ctx.globalAlpha=mode==='rain' ? .27:mode==='fog' ? .67:1;
 glow(707,78,137,p.moon+'59');glow(707,78,67,p.moon+'42');
 dot(707,78,33,p.moon);
 ctx.globalAlpha=1;
 for(let i=0;i<40;i++){
   const x=rand()*1000,y=87+rand()*58;
   for(let j=0;j<6;j++)rect(x+rand()*75,y+rand()*9,rand()*98,rand()*3,mode==='clear'?'#ffcfb328':'#cae2fe13')
 }
 for(let j=0;j<3;j++){
   const pts=[[0,166]];
   for(let x=0;x<=1020;x+=9){
     const height=(.57+.25*Math.sin(x/46+j*3)+.17*Math.sin(x/17)+rand()*.19)*((Math.abs(x-695)/710)*61+15);
     pts.push([x,161-height*(1-j*.26)+j*2])
   }
   shape([...pts,[1020,166]],['#3439628c','#1e3552bb','#132b47'][j]);
   for(let a=2;a<pts.length-1;a+=3){
     const [x,y]=pts[a];
     if(y<142)shape([[x,y],[x+9,pts[a+1][1]],[x+20,y+15]],'#adbde620')
   }
 }
 for(let x=0;x<1000;x+=2)if(x<178||x>849){
   const h=rand()*18+Math.abs(x<178?178-x:x-849)*.26;
   shape([[x-5,166],[x,164-h],[x+5,166]],'#0d233b')
 }
 gradient(165,405,...p.sea);
 for(let i=0;i<1550;i++){
   const y=165+rand()*405,x=rand()*1000;
   rect(x,y,rand()*30+3,rand()*1.4+.4,rand()<.5?'#93ecee0f':'#071c3319')
 }
 // Shore lights and windows on the far side of the bay.
 for(let i=0;i<66;i++){
   const x=(i%2?173:790)+rand()**2*116;
   const h=rand()*7+3;
   rect(x,165-h,7,h,'#0f2139');
   shape([[x-1,165-h],[x+3,161-h],[x+8,165-h]],'#101e34');
   rect(x+2,167-h,1.7,1.5,'#ffcc7a');glow(x+3,168-h,6,'#ffb45865');
   for(let j=0;j<7;j++)rect(x+rand()*6,165+rand()*23,rand()*5,1,'#ffd68b37')
 }
 for(let x=0;x<9;x++)for(let y=0;y<5;y++)dot(X(x),Y(y),1.7,'#c1f1f44a')
}
function createAtmosphere(){
 seed=890;
 const series=(n,fn)=>Array.from({length:n},fn);
 const waves=series(445,()=>[rand()*1060-30,rand()**1.35,rand()*6.28,rand()]);
 const glints=series(305,()=>[rand()**2,(rand()-.5),rand()*6.28,rand()]);
 const stars=series(47,()=>[rand()*1000,rand()*123,rand()*6.28]);
 const dust=series(235,()=>[rand()*1100,rand()*640,rand(),rand()*6.28]);
 const mist=layer(()=>{
   for(let i=0;i<120;i++)local(50+rand()*900,85+rand()*80,()=>{
      ctx.scale(1,.18);glow(0,0,50+rand()*108,'#c6e6f818')
   })
 });
 let mode,land,previous,oldMode,changedAt;
 function change(next,t,animate){
   if(mode===next)return;
   previous=animate?land:null;oldMode=mode;mode=next;changedAt=t;
   land=layer(()=>drawLandscape(mode))
 }
 function aurora(t){
   ctx.save();ctx.globalCompositeOperation='lighter';
   for(let j=0;j<2;j++){
     const gradient=ctx.createLinearGradient(0,-115,0,0);
     gradient.addColorStop(0,'#557fff00');gradient.addColorStop(.8,j?'#28f9c070':'#968bff70');gradient.addColorStop(1,'#4dffa300');
     for(let x=0;x<1000;x+=2){
       const y=80+j*28+Math.sin(x*.012+t*.28+j)*19+Math.sin(x*.027-t*.12)*7;
       const strength=.5+.27*Math.sin(x*.015+t*.43)+.15*Math.cos(x*.06+t*.36)+.08*Math.sin(x*2);
       ctx.globalAlpha=.62*strength;
       ctx.setTransform(2,0,-.65,2,x*2,2*y);rect(0,-115,2.3,115,gradient);
     }
   }
   ctx.restore()
 }
 function sky(t){
   if(mode==='snow')aurora(t);
   if(mode==='clear'||mode==='snow'){
     for(const [x,y,a] of stars){
       const s=(Math.sin(a+t*1.4)+1)*.5;
       ctx.globalAlpha=.2+.7*s;rect(x-2*s,y,4*s,.9,'#fffce7');rect(x,y-3*s,.8,6*s,'#fffce7')
     }
     const phase=(t+11)%17;
     if(phase<1.3){
       const x=640-phase*248,y=12+phase*73;
       ctx.globalAlpha=Math.sin(phase/1.3*Math.PI);
       const g=ctx.createLinearGradient(x,y,x+99,y-29);
       g.addColorStop(0,'#ffffff');g.addColorStop(1,'#b7ecff00');
       shape([[x,y],[x+99,y-29]],g,1.6);dot(x,y,1.8,'white')
     }
     ctx.globalAlpha=1
   }
 }
 function water(t,strength){
   // Short crests become wider and slower towards the viewer.
   for(const [x,d,a,r] of waves){
     const phase=a+t*(1.65-d*.64);
     const scale=.21+d;
     const y=166+d*402+Math.sin(phase)*scale*3.3*strength;
     const left=x+Math.sin(phase*.72)*scale*14;
     const w=(13+r*50)*scale;
     const h=(1.1+r*2.2)*strength*scale;
     ctx.globalAlpha=(.07+.12*(1+Math.sin(phase)))*(1-.35*d);
     ctx.fillStyle=r<.35?'#021329':'#79c6d8';
     ctx.beginPath();ctx.moveTo(left,y);
     ctx.quadraticCurveTo(left+w*.44,y-h*1.6,left+w,y+.6);
     ctx.quadraticCurveTo(left+w*.35,y+h*.45,left,y);ctx.fill()
   }
   const p=palettes[mode];
   for(const [d,dx,a,r] of glints){
     const phase=t*(2.05+r)+a;
     const x=707+dx*(60+d*205)+Math.sin(phase)*13*(.4+d);
     const y=166+d*352+Math.cos(phase)*d*5;
     const w=(6+r*37)*(.77+Math.sin(phase)*.35);
     ctx.globalAlpha=(mode==='rain' ? .18:mode==='fog' ? .37:.8)*(1-d)**2*(.7+.3*Math.cos(phase));
     rect(x-w/2,y,w,.6+r*1.7,mode==='snow'&&r<.55?'#73ffd2':p.moon)
   }
   ctx.globalAlpha=1
 }
 function clouds(t){
   const fog=mode==='fog',rain=mode==='rain';
   for(let i=0;i<6;i++){
     const x=((t*(8+i)+i*370)%1880)-840;
     ctx.globalAlpha=fog ? .76:rain ? .45:.12;
     ctx.drawImage(mist,x,(fog?35:0)+i*13-52,850,475)
   }
   if(fog){
     for(let i=0;i<5;i++){
       const x=((t*(15+i)+i*648)%2140)-1140;
       ctx.globalAlpha=.38;
       ctx.drawImage(mist,x,97+i*68,1150,360)
     }
   }
   ctx.globalAlpha=1
 }
 function weather(t){
   if(mode==='rain'){
     ctx.beginPath();
     for(const [x,y,r] of dust){
       const yy=(y+t*(305+220*r))%640-28;
       const xx=(x+1100-((305+220*r)*t*.28)%1100)%1100-50;
       ctx.moveTo(xx,yy);ctx.lineTo(xx-2-r*3,yy+7+r*11)
     }
     ctx.strokeStyle='#badefa4d';ctx.lineWidth=1;ctx.stroke();
     for(const [x,y,r,a] of dust.slice(0,68)){
       const f=(t*(1+r)+a)%1;
       ctx.globalAlpha=.34*(1-f);
       ctx.beginPath();ctx.ellipse(x,173+y*.61,2+f*10,1+f*2,0,0,Math.PI*2);ctx.strokeStyle='#d5edff';ctx.stroke()
     }
   }else if(mode==='snow'){
     for(const [x,y,r,a] of dust){
       ctx.globalAlpha=.28+r*.58;
       dot((x+t*11+Math.sin(a+t)*13)%1100-30,(y+t*(15+29*r))%640-20,r*1.65+.46,'#f4fcff')
     }
   }
   ctx.globalAlpha=1
 }
 function paint(t){
   const fade=previous?Math.min((t-changedAt)/1.15,1):1;
   if(fade<1)ctx.drawImage(previous,0,0,1000,570);
   else previous=null;
   ctx.globalAlpha=fade;ctx.drawImage(land,0,0,1000,570);ctx.globalAlpha=1;
   const strength=palettes[mode].wave*fade+(palettes[oldMode]?.wave||1)*(1-fade);
   sky(t);water(t,strength);clouds(t);weather(t);
   return strength
 }
 return {change,paint,finish(){previous=null}}
}


