export const DURATION = 20;
export const ITEMS = [{type:'coin',points:5},{type:'xp',points:10},{type:'gem',points:15}];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const rewardFor=score=>score>=80?30:0;
export function newRound(){return {elapsed:0,spawn:0,objects:[],score:0,caught:0,missed:0,id:0,basket:50};}
export function advance(g,dt,random=Math.random,geometry={rim:88,halfWidth:8}){
 const step=Math.min(Math.max(dt,0),DURATION-g.elapsed); g.elapsed+=step; g.spawn+=step;
 while(g.spawn>=.55){g.spawn-=.55;g.objects.push({...ITEMS[Math.floor(random()*3)],id:g.id++,x:6+random()*88,y:-6});}
 let gained=0;
 g.objects=g.objects.filter(o=>{if(o.sink!==undefined){o.sink+=step/.24;return o.sink<1;}const before=o.y;o.y+=32*step;if(before<geometry.rim&&o.y>=geometry.rim&&Math.abs(o.x-g.basket)<=geometry.halfWidth){o.sink=0;o.offset=o.x-g.basket;g.score+=o.points;g.caught++;gained+=o.points;return true;}if(o.y>105){g.missed++;return false;}return true;});
 return gained;
}
