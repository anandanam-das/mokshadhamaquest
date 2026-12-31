(function(data){
'use strict';
const trials=data.trials, tasks=trials.flatMap(t=>t.tasks);
const ready=s=>s.ganeshaLessonStep===12&&s.varunaFinished&&s.bhriguFinished&&'aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces'.split(' ').every(k=>s[k+'Restored']);
const key=f=>f.type==='num'?f.c[0]:f.c.map(c=>f.o.indexOf(c));
function valid(f,x){
  if(f.type==='num')return typeof x==='string'&&/^\d{1,3}$/.test(x);
  return Array.isArray(x)&&x.length>0&&x.length<=f.o.length&&new Set(x).size===x.length&&
    (f.type==='multi'||x.length<=f.c.length)&&x.every(n=>Number.isInteger(n)&&n>=0&&n<f.o.length);
}
function points(f,x){
  if(!valid(f,x))return 0;
  const k=key(f);
  if(f.type==='num')return Number(+k===+x);
  const hits=x.filter(n=>k.includes(n)).length;
  return Math.max(0,(2*hits-x.length)/k.length);
}
function score(t,d){return t.fields.reduce((s,f,i)=>s+points(f,d.answers[t.id]?.[i]),0)/t.fields.length}
function result(d){
  const scores=trials.map((t,j)=>d.complete.includes(j)?t.tasks.reduce((s,x)=>s+score(x,d),0):0);
  const total=scores.reduce((s,x)=>s+x,0);
  const weak=scores.flatMap((s,i)=>s+1e-9<trials[i].tasks.length*.6?[i]:[]);
  const pass=total+1e-9>=80&&!weak.length;
  return {scores,total,weak,pass,level:!pass?'Путь продолжается':total>=95-1e-9?'Совершенное прохождение испытаний':total>=90-1e-9?'Глубокое понимание':'Испытания пройдены'};
}
function normalize(v){
 if(!v||!Number.isSafeInteger(v.version)||v.version<1||!Number.isSafeInteger(v.attempt)||v.attempt<1||!trials[v.j]?.tasks?.[v.i]||!Number.isInteger(v.j)||!Number.isInteger(v.i))return;
 const {version,attempt,j,i}=v;
 const d={version,attempt,j,i,answers:{},drafts:{},complete:[],runs:{},page:Math.max(0,Math.min(v.page|0,7)),phase:v.phase};
 for(const t of tasks){
   const row=v.answers?.[t.id];
   if(Array.isArray(row))d.answers[t.id]=t.fields.map((f,k)=>valid(f,row[k])?row[k]:null);
   if(t.story&&typeof v.drafts?.[t.id]==='string')d.drafts[t.id]=v.drafts[t.id].slice(0,2400);
 }
 const filled=t=>t.fields.every((f,k)=>valid(f,d.answers[t.id]?.[k]));
 for(const [idx,t] of trials.entries()){
   d.runs[idx]=Math.max(0,Math.min(attempt,v.runs?.[idx]|0));
   if(Array.isArray(v.complete)&&v.complete.includes(idx)&&t.tasks.every(filled))d.complete.push(idx);
 }
 if(d.complete.length<10){
   if(d.complete.includes(j))d.j=trials.findIndex((_,n)=>!d.complete.includes(n));
   const row=trials[d.j].tasks;
   const gap=row.findIndex(t=>!filled(t));
   if(d.j!==j||gap>=0&&gap<i)d.i=Math.max(0,gap);
   if(!['ganesha','welcome','intro','play','review'].includes(d.phase))d.phase='play';
   if(d.phase==='review'&&d.complete.includes(j)){d.j=j;d.i=i}
 }else{
   const r=result(d);
   if(r.pass)d.award={date:new Date().toISOString(),title:'RĀŚI-TATTVA-JÑA',blessing:data.victory[5],scores:r.scores,total:r.total,attempt};
   if(!['review','final','results',...(r.pass?['victory','next']:[])].includes(d.phase))d.phase='results';
 }
 return d;
}
const api={ready,valid,key,points,score,result,normalize};
if(typeof module!=='undefined')module.exports=api;else window.DurgaExam=api;
})(typeof module!=='undefined'?require('./durga-data.js'):window.DurgaData);
