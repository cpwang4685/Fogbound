'use strict';
function preference(key, fallback){
 try{return localStorage.getItem('fogbound-'+key)??fallback}catch{return fallback}
}
function remember(key,value){
 try{localStorage.setItem('fogbound-'+key,value)}catch{}
}
function setupSound(button){
 let enabled=preference('audio','on')==='on', weather='clear', context, master;
 const buffers={},layers={};
 function mix(){
   button.setAttribute('aria-pressed',!!context && enabled);
   button.title=enabled&&context?'静音':'开启声音';
   if(!context)return;
   const t=context.currentTime;
   master.gain.setTargetAtTime(enabled && !document.hidden ? .85 : 0,t,.025);
   const sea={clear:.24,fog:.12,rain:.29,snow:.16};
   layers.sea.gain.setTargetAtTime(sea[weather],t,.48);
   layers.rain.gain.setTargetAtTime(weather==='rain' ? .32:0,t,.45)
 }
 function play(name,volume=1,speed=1,delay=0,loop=false){
   if(!context||(!loop&&(!enabled||document.hidden)))return;
   const source=context.createBufferSource(),gain=context.createGain();
   source.buffer=buffers[name];source.loop=loop;
   source.playbackRate.value=speed;
   gain.gain.value=volume;
   source.connect(gain).connect(master);
   source.start(context.currentTime+delay);
   return gain
 }
 function unlock(){
   if(!enabled)return;
   try{
     if(!context){
       if(typeof soundBank==='undefined')throw Error('missing sound bank');
       context=new AudioContext();
       master=context.createGain();master.gain.value=0;master.connect(context.destination);
       for(const [name,encoded] of Object.entries(soundBank)){
         const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
         const pcm=new Int16Array(bytes.buffer);
         const buffer=context.createBuffer(1,pcm.length,24000);
         const channel=buffer.getChannelData(0);
         for(let i=0;i<pcm.length;i++)channel[i]=pcm[i]/32768;
         buffers[name]=buffer
       }
       for(const key of ['sea','rain'])layers[key]=play(key,0,1,0,true);
       mix()
     }
     if(context.state==='suspended')context.resume().catch(()=>{});
   }catch{
     enabled=false;context=null;mix();button.title='声音不可用，请检查浏览器或音频文件';
   }
 }
 button.onclick=()=>{
   enabled=!context||!enabled;
   remember('audio',enabled?'on':'off');
   unlock();mix();play('turn',.22)
 };
 for(const event of ['click','pointerdown']){
   document.addEventListener(event,e=>{
     if(!button.contains(e.target))unlock()
   },true)
 }
 document.addEventListener('visibilitychange',mix);
 mix();
 return {
   weather(value){weather=value;mix()},
   turn(undo){play('turn',.33,undo ? .78:1)},
   signal(count,win){
     if(count)play('bell',.17,.84,.09);
     if(win)play('bell',.25,.55,count ? .42:.12)
   }
 }
}
