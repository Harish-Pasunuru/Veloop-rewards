const KEY="veloop-sound-muted";
export function isRewardMuted(){try{return localStorage.getItem(KEY)==="true";}catch{return false;}}
export function setRewardMuted(value){try{localStorage.setItem(KEY,String(value));}catch{}}
 // Separate context survives game unmount during the dashboard transfer.
export function rewardChime({ startDelay = 0.92 } = {}){
   if(isRewardMuted())return;
   let ctx;
   try{
     const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
     ctx=new Audio();
     const close=()=>{if(ctx.state!=='closed')ctx.close().catch(()=>{});};
     const timeout=setTimeout(close,3000);
     ctx.resume().then(()=>{
       if(ctx.state!=='running')return;
       // Short, noisy metal impacts with irregular bouncing contacts.
       // No musical notes, pitch sweeps or oscillator melody.
       const rate=ctx.sampleRate, duration=2.15;
       const buffer=ctx.createBuffer(1,Math.ceil(rate*duration),rate);
       const data=buffer.getChannelData(0);
       const impact=(at,strength)=>{
         const offset=Math.floor(at*rate), pitch=.8+Math.random()*.45;
         const modes=[1730,2891,4379,6383,8917].map(f=>f*pitch*(.94+Math.random()*.12));
         let previous=0;
         for(let j=0;j<Math.floor(rate*.095)&&offset+j<data.length;j++){
           const t=j/rate, noise=Math.random()*2-1;
           const click=(noise-previous*.8)*Math.exp(-t*370)*.65;
           previous=noise;
           let ring=0;
           for(let k=0;k<modes.length;k++)ring+=Math.sin(2*Math.PI*modes[k]*t)*Math.exp(-t*(70+k*25))*.12;
           data[offset+j]+=strength*(click+ring);
         }
       };
       let at=startDelay;
       for(let i=0;i<12;i++){
         const strength=.48+Math.random()*.4;
         impact(at,strength);
         impact(at+.013+Math.random()*.023,strength*.47);
         impact(at+.045+Math.random()*.028,strength*.22);
         at+=.055+Math.random()*.02;
       }
       for(let i=0;i<7;i++)impact(at+i*.034,.35*Math.exp(-i*.28));
       let peak=0;for(const sample of data)peak=Math.max(peak,Math.abs(sample));
       if(peak>0)for(let i=0;i<data.length;i++)data[i]*=.55/peak;
       const source=ctx.createBufferSource(),gain=ctx.createGain();
       source.buffer=buffer;gain.gain.value=.48;
       source.connect(gain);gain.connect(ctx.destination);
       source.onended=()=>{clearTimeout(timeout);close();};
       source.start();
     }).catch(()=>{clearTimeout(timeout);close();});
   }catch{ctx?.close().catch(()=>{});}
 }
