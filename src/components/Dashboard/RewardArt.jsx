import { useId } from "react";
const art = {
 video: ["#b98aff", "#50239a", "M23 16 47 32 23 48Z"],
 tasks: ["#c6f69c", "#32724a", "M19 13H45V53H19Z M24 25H40 M24 33H40 M24 41H36"],
 users: ["#ffe39a", "#a86b20", "M12 49Q12 32 25 32Q38 32 38 49Z M34 49Q34 35 46 35Q57 35 57 49Z M25 29A9 9 0 1 0 25 11A9 9 0 1 0 25 29 M46 32A8 8 0 1 0 46 16A8 8 0 1 0 46 32"],
 game: ["#92caff", "#284baf", "M14 12H25V35Q32 45 39 35V12H50V35Q50 55 32 55Q14 55 14 35Z"],
 controller: ["#bbaaff", "#4632a4", "M20 20H44Q53 20 57 43Q58 53 49 50L39 41H25L15 50Q6 53 7 43Q11 20 20 20Z"],
 flame: ["#ffdc70", "#e04b19", "M32 5Q46 20 43 30Q51 27 53 41Q53 59 32 59Q10 59 12 41Q13 28 24 20Q22 34 30 31Q36 22 32 5Z"],
 xp: ["#e2c0ff", "#6632b5", "M32 12 38 25 53 27 42 38 45 53 32 46 19 53 22 38 11 27 26 25Z"],
 trophy: ["#fff0ae", "#a96b1c", "M20 12H44V30Q44 43 35 45V51H45V56H19V51H29V45Q20 43 20 30Z M20 17H10V24Q10 36 22 36 M44 17H54V24Q54 36 42 36"]
};
export default function RewardArt({kind}) {
 const id=useId(); const [light,dark,path]=art[kind] || art.xp;
 return <svg viewBox="0 0 64 64" aria-hidden="true" width="64" height="64"><defs><linearGradient id={id} x2=".8" y2="1"><stop stopColor={light}/><stop offset=".48" stopColor={dark}/><stop offset=".72" stopColor={light}/><stop offset="1" stopColor={dark}/></linearGradient></defs><ellipse cx="32" cy="57" rx="22" ry="4" fill={dark} opacity=".4"/><path d={path} transform="translate(0 3)" fill={dark} stroke={dark} strokeWidth="3" strokeLinejoin="round"/><path d={path} fill={`url(#${id})`} stroke={light} strokeWidth="1.3" strokeLinejoin="round"/>{kind==='controller'&&<path d="M19 27V39M13 33H25M43 29h3M49 35h3" stroke="#fff" strokeWidth="3" strokeLinecap="round"/>}{kind==='tasks'&&<path d="M24 25H40M24 33H40M24 41H36" stroke="#163b26" strokeWidth="2"/>}</svg>;
}
