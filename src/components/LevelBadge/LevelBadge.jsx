import { useId } from 'react';
import styles from './LevelBadge.module.css';
const palettes = [
 ['#ffe0b1','#a65c32','#60321f'], ['#f5f8ff','#a7b5cc','#46546b'],
 ['#d5ffe4','#42b989','#135b47'], ['#d9ecff','#649ee9','#233f80'],
 ['#fff0ad','#dca43c','#795019'], ['#f2ddff','#ad80e8','#59348a'],
 ['#ffffff','#b8c7d9','#58677d'], ['#fff8d1','#f2cb68','#81724a']
];
export default function LevelBadge({ level, state = 'current', size = 120 }) {
 const id = useId().replace(/:/g,'');
 const [light, mid, dark] = palettes[level.level - 1] || palettes[0];
 const g = name => `${id}-${name}`;
 const url = name => `url(#${g(name)})`;
 const shield = 'M80 12 136 43 136 101 Q136 125 80 151 Q24 125 24 101 L24 43Z';
 return <span className={`${styles.badge} ${styles[state] || ''}`} data-rank={level.level} style={{width:size, '--badge-color':mid}}>
 <span className={styles.energy} aria-hidden="true"><i/><i/><i/><i/></span>
 <svg viewBox="0 0 160 166" role="img" aria-label={`Level ${level.level}, ${level.name}, ${state}`}>
 <defs>
 <linearGradient id={g('metal')} x1="0" y1="0" x2="1" y2="1"><stop stopColor={light}/><stop offset=".28" stopColor={mid}/><stop offset=".48" stopColor={dark}/><stop offset=".65" stopColor={light}/><stop offset="1" stopColor={mid}/></linearGradient>
 <radialGradient id={g('halo')}><stop stopColor={mid} stopOpacity='.25'/><stop offset='1' stopColor={mid} stopOpacity='0'/></radialGradient><linearGradient id={g('face')} x2=".8" y2="1"><stop stopColor="#303645"/><stop offset=".55" stopColor="#141722"/><stop offset="1" stopColor="#090c14"/></linearGradient>
 </defs>
 <clipPath id={g('shieldClip')}><path d={shield}/></clipPath>
 <circle cx="80" cy="80" r="77" fill={url('halo')}/><path d={shield} fill="#080a10" stroke="#080a10" strokeWidth="8" transform="translate(0 4)"/>
 <path d={shield} fill={url('metal')} stroke={light} strokeWidth="1.2"/><path d="M80 15 133 45 133 83" fill="none" stroke={light} strokeWidth="2" strokeOpacity=".8"/>
 <path d="M80 22 127 49 127 101 Q127 119 80 140 Q33 119 33 101 L33 49Z" fill={url('face')} stroke={dark} strokeWidth="2"/>
 <path d="M80 29 120 52 120 100 Q120 114 80 132 Q40 114 40 100 L40 52Z" fill="none" stroke={mid} strokeOpacity=".48"/>
 {[0,1].map(side=><g key={side} transform={side?'translate(160 0) scale(-1 1)':undefined} fill={url('metal')} stroke={dark} strokeWidth=".5">
 <path d="M55 143 Q12 125 12 80" fill="none" stroke={mid} strokeWidth="2"/>
 {[0,1,2,3,4].map(i=><g key={i} transform={`translate(${13+i*i*1.6} ${87+i*12}) rotate(${-18-i*9})`}><ellipse rx="4" ry="11" transform="rotate(-36) translate(-4 -3)"/><ellipse rx="4" ry="10" transform="rotate(38) translate(5 -3)"/></g>)}
 </g>)}
 <path d="M80 25 123 50 123 98" fill="none" stroke={light} strokeOpacity=".4" strokeWidth="1"/><path d="M80 34 83 40 90 41 85 46 86 53 80 50 74 53 75 46 70 41 77 40Z" fill={url('metal')}/>
 <text x="80" y="66" textAnchor="middle" fill={light} fontSize="10" fontWeight="700" letterSpacing="2">LEVEL</text>
 <text x="80" y="103" textAnchor="middle" fill={light} fontSize="40" fontWeight="800" fontFamily="system-ui, sans-serif">{String(level.level).padStart(2,'0')}</text>
 <path d="M59 113 H101" stroke={mid} strokeOpacity=".8"/>
 <text x="80" y="125" textAnchor="middle" fill={light} fontSize="9" fontWeight="700" letterSpacing=".7">{level.name.toUpperCase()}</text>
 <g clipPath={url('shieldClip')} aria-hidden="true"><path className={styles.sweep} d="M-70 -20 H-48 L-110 180 H-132Z" fill={light} opacity=".32"/></g>
 </svg></span>;
}
