import { useEffect, useRef, useState } from 'react';
const KEY='veloop-demo-checkin-v1';
export const dayKey=(date=new Date())=>`${date.getFullYear()}-${date.getMonth()+1}-${date.getDate()}`;
function read(){try{return localStorage.getItem(KEY)}catch{return null}}
export default function useDailyCheckIn(){
 const [last,setLast]=useState(read); const ref=useRef(last); const [today,setToday]=useState(()=>dayKey());
 useEffect(()=>{const refresh=()=>{setToday(dayKey());const saved=read();if(saved){ref.current=saved;setLast(saved)}};const timer=setInterval(refresh,1000);window.addEventListener('focus',refresh);window.addEventListener('storage',refresh);return()=>{clearInterval(timer);window.removeEventListener('focus',refresh);window.removeEventListener('storage',refresh)}},[]);
 function claim(){const day=dayKey();if(ref.current===day||read()===day)return false;try{localStorage.setItem(KEY,day)}catch{return false}ref.current=day;setLast(day);setToday(day);return true}
 function reset(){try{localStorage.removeItem(KEY)}catch{}ref.current=null;setLast(null)}
 return {claimed:last===today,claim,reset};
}
