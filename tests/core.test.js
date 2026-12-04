import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS,getLevelInfo} from '../src/data/levels.js';
import {MISSIONS} from '../src/data/missions.js';
import {newRound,advance,rewardFor,DURATION} from '../src/components/XPCatcher/engine.js';
test('every level threshold',()=>{for(const l of LEVELS)assert.equal(getLevelInfo(l.minXP).current.level,l.level)});
test('current progress',()=>{const l=getLevelInfo(6440);assert.equal(l.remainingXP,1560);assert.equal(l.progress,48)});
test('maximum level',()=>{assert.equal(getLevelInfo(30000).progress,100);assert.equal(getLevelInfo(30000).next,null)});
test('negative XP clamped',()=>assert.equal(getLevelInfo(-10).totalXP,0));
test('mission configuration',()=>{assert.equal(new Set(MISSIONS.map(m=>m.id)).size,4);assert.equal(MISSIONS.reduce((s,m)=>s+m.xp,0),65)});
test('game reward boundary',()=>{assert.equal(rewardFor(79),0);assert.equal(rewardFor(80),30)});
test('game timer cap',()=>{const g=newRound();advance(g,25,()=>.5);assert.equal(g.elapsed,DURATION)});
test('catch adds score once',()=>{const g=newRound();g.objects=[{id:1,x:50,y:87,points:10}];assert.equal(advance(g,.05),10);assert.equal(advance(g,.05),0);assert.equal(g.score,10)});
test('miss does not add score',()=>{const g=newRound();g.objects=[{id:1,x:6,y:104,points:10}];advance(g,.05);assert.equal(g.score,0);assert.equal(g.missed,1)});

test("caught object remains visible briefly then disappears without extra score",()=>{const g=newRound();g.objects=[{id:1,x:50,y:87,points:10}];advance(g,.05);assert.equal(g.objects[0].sink,0);advance(g,.12);assert.equal(g.objects[0].sink,.5);advance(g,.12);assert.equal(g.objects.length,0);assert.equal(g.score,10)});
