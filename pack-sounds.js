'use strict';
// Build a small, directly loadable sound bank for file:// pages.
const fs=require('node:fs');
const tracks={sea:'16s',rain:'12s',turn:'0.6s',bell:'2.4s'};
const bank={};
for(const [name,time] of Object.entries(tracks)){
 const file=fs.readdirSync('audio').find(f=>f.startsWith('music-'+time+'-')&&f.endsWith('.wav'));
 const wav=fs.readFileSync('audio/'+file);
 if(wav.readUInt32LE(24)!==48000||wav.readUInt16LE(22)!==2||wav.readUInt16LE(34)!==16||wav.toString('ascii',36,40)!=='data')throw Error(file);
 const samples=new Int16Array(wav.buffer,wav.byteOffset+44,(wav.length-44)/2);
 const data=new Float32Array(samples.length/4);
 for(let i=0;i<data.length;i++){
   const k=4*i;
   data[i]=(samples[k]+samples[k+1]+samples[k+2]+samples[k+3])/4;
 }
 const loop=name==='sea'||name==='rain';
 const offset=loop?24000:name==='turn'?1500:400;
 const out=data.subarray(offset);
 if(loop){
   for(let i=0;i<offset;i++){
     const phase=i/offset*Math.PI/2;
     const j=out.length-offset+i;
     out[j]=out[j]*Math.cos(phase)+data[i]*Math.sin(phase);
   }
 }
 const peak=out.reduce((max,x)=>Math.max(max,Math.abs(x)),0);
 const pcm=Int16Array.from(out,x=>x*31000/peak);
 bank[name]=Buffer.from(pcm.buffer).toString('base64');
}
fs.writeFileSync('audio/bank.js','const soundBank='+JSON.stringify(bank)+';\n');
