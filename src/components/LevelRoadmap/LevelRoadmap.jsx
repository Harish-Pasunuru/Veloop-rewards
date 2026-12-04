import { useState, useEffect, useRef } from 'react';
import { Check, LockKeyhole, ArrowRight, Trophy, ChevronLeft, ChevronRight } from 'lucide-react';
import LevelBadge from '../LevelBadge/LevelBadge';
import { LEVELS } from '../../data/levels';
import styles from './LevelRoadmap.module.css';
const fmt = n => n.toLocaleString();
export default function LevelRoadmap({currentLevel,totalXP}) {
 const [selected,setSelected]=useState(null);
 const rail=useRef(null);
 useEffect(()=>{const el=rail.current;const card=el?.querySelector('[data-current="true"]');if(card)el.scrollLeft=card.offsetLeft-(el.clientWidth-card.offsetWidth)/2;},[currentLevel]);
 const move=direction=>rail.current?.scrollBy({left:direction*rail.current.clientWidth*.75,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 const active=LEVELS.find(l=>l.level===(selected??currentLevel)) || LEVELS[0];
 const status=l=>l.level<currentLevel?'Completed':l.level===currentLevel?'Current level':l.level===currentLevel+1?'Next goal':'Locked';
 const state=l=>l.level<currentLevel?'completed':l.level===currentLevel?'current':l.level===currentLevel+1?'next':'locked';
 return <section className={styles.section}>
 <div className={styles.heading}><div><span className={styles.eyebrow}>YOUR ACHIEVEMENT COLLECTION</span><h2>Level journey</h2><p>Explore every milestone and its demo reward.</p></div><span className={styles.count}><Trophy size={16}/> {currentLevel} / {LEVELS.length} reached</span></div>
 <div className={styles.journeySummary}><span>Milestones reached</span><strong>{currentLevel} of {LEVELS.length}</strong><div className={styles.track} role="progressbar" aria-label="Milestones reached" aria-valuenow={currentLevel} aria-valuemin={0} aria-valuemax={LEVELS.length}><span style={{width:`${currentLevel/LEVELS.length*100}%`}}/></div></div><div className={styles.railHeader}><span>Swipe or use arrows to explore</span><div className={styles.controls}><button type="button" aria-label="Previous levels" onClick={()=>move(-1)}><ChevronLeft size={18}/></button><button type="button" aria-label="Next levels" onClick={()=>move(1)}><ChevronRight size={18}/></button></div></div><div ref={rail} className={styles.roadmap}>{LEVELS.map(l=><button type="button" key={l.level} data-current={l.level===currentLevel} onClick={()=>setSelected(l.level)} aria-pressed={active.level===l.level} className={`${styles.levelCard} ${styles[state(l)]} ${active.level===l.level?styles.selected:''}`}><span className={styles.node} aria-hidden="true"/><span className={styles.status}>{l.level<currentLevel?<Check size={12}/>:l.level>currentLevel+1?<LockKeyhole size={12}/>:null}{status(l)}</span><LevelBadge level={l} size={104} state={state(l)}/><strong>{l.name}</strong><small>{fmt(l.minXP)} XP</small><span className={styles.cardReward}>{l.reward}</span></button>)}</div>
 <div className={styles.detail}><LevelBadge level={active} size={84} state={state(active)}/><div className={styles.copy}><span className={styles.eyebrow}>{status(active)}</span><h3>Level {String(active.level).padStart(2,'0')} · {active.name}</h3><p>{Number.isFinite(totalXP)?totalXP>=active.minXP?'XP milestone reached':`${fmt(active.minXP-totalXP)} XP remaining to this milestone`:`${fmt(active.minXP)} total XP required`}</p></div><div className={styles.reward}><span>DEMO REWARD</span><strong>{active.reward}</strong><small>{active.level<=currentLevel?'Milestone reached':'Unlock at this level'} <ArrowRight size={12}/></small></div></div>
 </section>;
}
